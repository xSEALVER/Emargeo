// Attribution des camarades (EF-71). Règle pure.
// - Le même élève garde le même personnage pendant toute la séance (tirage fixé par l'identifiant de la séance).
// - Le tirage change d'une séance à l'autre.
// - Deux élèves d'une même séance n'ont jamais le même personnage, tant qu'il y a assez d'images
//   (10 élèves au plus par classe, EF-70 ; objectif : au moins 15 images).

/** Hachage FNV-1a 32 bits : rapide et stable. Rien de secret ici. */
function hache(texte: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
function aleatoire(graine: number): () => number {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Associe à chaque élève l'une des `images`.
 * Les élèves sont rangés dans un ordre propre à la séance, puis reçoivent les images
 * d'un mélange propre à la séance. S'il y a plus d'élèves que d'images, on recommence la liste.
 */
export function attribuerCamarades<T extends string>(
  sessionId: string,
  studentIds: readonly string[],
  images: readonly T[],
): Map<string, T> {
  const resultat = new Map<string, T>();
  if (images.length === 0) return resultat;

  const melange = [...images];
  const hasard = aleatoire(hache(sessionId));
  for (let i = melange.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [melange[i], melange[j]] = [melange[j], melange[i]];
  }

  const ordre = [...new Set(studentIds)].sort(
    (a, b) => hache(`${sessionId}:${a}`) - hache(`${sessionId}:${b}`) || a.localeCompare(b),
  );
  ordre.forEach((id, i) => resultat.set(id, melange[i % melange.length]));
  return resultat;
}

/** Prénom affiché au-dessus du camarade : le premier mot du nom. */
export function prenom(nom: string): string {
  return nom.trim().split(/\s+/)[0] ?? "";
}
