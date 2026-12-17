// Contrôle de l'image de signature envoyée par le navigateur (EF-27, EQ-11).
// Le serveur ne croit pas l'écran : il décode lui-même le PNG pour savoir s'il est vide.
// Serveur seulement (node:zlib).
import { inflateSync } from "node:zlib";
import { SIGNATURE_TAILLE_MAX } from "./rules/durees";

const PREFIXE = "data:image/png;base64,";
const SIGNATURE_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
// Garde-fou contre une image minuscule à l'envoi mais énorme une fois décompressée.
const PIXELS_MAX = 4_000_000;
// Nombre de canaux par type de couleur PNG (la palette, type 3, n'est pas acceptée).
const CANAUX: Record<number, number> = { 0: 1, 2: 3, 4: 2, 6: 4 };

export type ProblemeImage = "SIGNATURE_TROP_LOURDE" | "IMAGE_INVALIDE" | "SIGNATURE_VIDE";

type Png = { largeur: number; hauteur: number; typeCouleur: number; pixels: Buffer };

function lirePng(octets: Buffer): Png | null {
  if (octets.length < 8 || !octets.subarray(0, 8).equals(SIGNATURE_PNG)) return null;

  let pos = 8;
  let entete: { largeur: number; hauteur: number; profondeur: number; typeCouleur: number; entrelace: number } | null =
    null;
  const donnees: Buffer[] = [];
  while (pos + 8 <= octets.length) {
    const longueur = octets.readUInt32BE(pos);
    const type = octets.toString("latin1", pos + 4, pos + 8);
    const debut = pos + 8;
    const fin = debut + longueur;
    if (fin + 4 > octets.length) return null;
    if (type === "IHDR") {
      if (longueur < 13) return null;
      entete = {
        largeur: octets.readUInt32BE(debut),
        hauteur: octets.readUInt32BE(debut + 4),
        profondeur: octets[debut + 8],
        typeCouleur: octets[debut + 9],
        entrelace: octets[debut + 12],
      };
    } else if (type === "IDAT") {
      donnees.push(octets.subarray(debut, fin));
    } else if (type === "IEND") {
      break;
    }
    pos = fin + 4; // saute le CRC
  }

  if (!entete || donnees.length === 0) return null;
  const { largeur, hauteur, profondeur, typeCouleur, entrelace } = entete;
  const canaux = CANAUX[typeCouleur];
  // Les navigateurs produisent des PNG 8 bits non entrelacés : on n'accepte que ceux-là.
  if (!canaux || profondeur !== 8 || entrelace !== 0) return null;
  if (largeur === 0 || hauteur === 0 || largeur * hauteur > PIXELS_MAX) return null;

  const parLigne = largeur * canaux;
  const attendu = hauteur * (parLigne + 1);
  let brut: Buffer;
  try {
    brut = inflateSync(Buffer.concat(donnees), { maxOutputLength: attendu });
  } catch {
    return null;
  }
  if (brut.length !== attendu) return null;

  // Retire les filtres PNG ligne par ligne pour retrouver les vrais pixels.
  const pixels = Buffer.alloc(hauteur * parLigne);
  for (let y = 0; y < hauteur; y++) {
    const filtre = brut[y * (parLigne + 1)];
    const ligne = brut.subarray(y * (parLigne + 1) + 1, (y + 1) * (parLigne + 1));
    const sortie = y * parLigne;
    for (let x = 0; x < parLigne; x++) {
      const a = x >= canaux ? pixels[sortie + x - canaux] : 0;
      const b = y > 0 ? pixels[sortie - parLigne + x] : 0;
      const c = x >= canaux && y > 0 ? pixels[sortie - parLigne + x - canaux] : 0;
      let prediction: number;
      switch (filtre) {
        case 0:
          prediction = 0;
          break;
        case 1:
          prediction = a;
          break;
        case 2:
          prediction = b;
          break;
        case 3:
          prediction = (a + b) >> 1;
          break;
        case 4: {
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          prediction = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
          break;
        }
        default:
          return null;
      }
      pixels[sortie + x] = (ligne[x] + prediction) & 0xff;
    }
  }
  return { largeur, hauteur, typeCouleur, pixels };
}

/** Vide : entièrement transparente, ou (sans transparence) d'une seule couleur. */
function estVide({ typeCouleur, pixels }: Png): boolean {
  const canaux = CANAUX[typeCouleur];
  if (typeCouleur === 4 || typeCouleur === 6) {
    for (let i = canaux - 1; i < pixels.length; i += canaux) if (pixels[i] !== 0) return false;
    return true;
  }
  for (let i = canaux; i < pixels.length; i++) if (pixels[i] !== pixels[i % canaux]) return false;
  return true;
}

/** Le problème de l'image envoyée, ou null si elle est acceptable. */
export function problemeImage(dataUrl: string): ProblemeImage | null {
  if (dataUrl.length > SIGNATURE_TAILLE_MAX) return "SIGNATURE_TROP_LOURDE";
  if (!dataUrl.startsWith(PREFIXE)) return "IMAGE_INVALIDE";
  const base64 = dataUrl.slice(PREFIXE.length);
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) return "IMAGE_INVALIDE";
  const png = lirePng(Buffer.from(base64, "base64"));
  if (!png) return "IMAGE_INVALIDE";
  return estVide(png) ? "SIGNATURE_VIDE" : null;
}
