import { crc32, deflateSync } from "node:zlib";

type Pixel = [number, number, number, number];

function bloc(type: string, donnees: Buffer): Buffer {
  const longueur = Buffer.alloc(4);
  longueur.writeUInt32BE(donnees.length);
  const corps = Buffer.concat([Buffer.from(type, "latin1"), donnees]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(corps));
  return Buffer.concat([longueur, corps, crc]);
}

/**
 * PNG RGBA 8 bits, en data URL, comme celui d'un canvas.
 * `filtre` 1 (Sub) applique un vrai filtre PNG, pour vérifier que le serveur sait le retirer.
 */
export function pngDataUrl(largeur: number, hauteur: number, pixel: (x: number, y: number) => Pixel, filtre: 0 | 1 = 0) {
  const entete = Buffer.alloc(13);
  entete.writeUInt32BE(largeur, 0);
  entete.writeUInt32BE(hauteur, 4);
  entete[8] = 8; // profondeur
  entete[9] = 6; // RGBA

  const lignes: number[] = [];
  for (let y = 0; y < hauteur; y++) {
    lignes.push(filtre);
    const brut: number[] = [];
    for (let x = 0; x < largeur; x++) brut.push(...pixel(x, y));
    brut.forEach((v, i) => lignes.push(filtre === 1 ? (v - (i >= 4 ? brut[i - 4] : 0)) & 0xff : v));
  }

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloc("IHDR", entete),
    bloc("IDAT", deflateSync(Buffer.from(lignes))),
    bloc("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

const TRANSPARENT: Pixel = [0, 0, 0, 0];

/** Une signature : un trait de couleur en travers d'une zone transparente. */
export function signaturePng(filtre: 0 | 1 = 0) {
  return pngDataUrl(40, 24, (x, y) => (y === 12 && x > 5 && x < 35 ? [214, 40, 40, 255] : TRANSPARENT), filtre);
}

/** Une zone sans aucun trait. */
export function signatureVidePng() {
  return pngDataUrl(40, 24, () => TRANSPARENT);
}
