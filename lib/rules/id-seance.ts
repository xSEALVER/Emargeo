// Identifiant lisible d'une séance, utilisé dans les liens et le QR code.
// Forme : formateur-classe-matiere-date-demijournee, par exemple
// « sophie-bernard-illustration-1-dessin-2026-12-17-matin ».
// Règle pure : l'unicité est vérifiée par le service, qui ajoute « -2 », « -3 »... si besoin.

/** « Illustration 1 » -> « illustration-1 », « Modélisation 3D » -> « modelisation-3d » */
export function slug(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const partiesParis = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

/** Date (AAAA-MM-JJ) et demi-journée à Paris : matin avant 13 h, apres-midi ensuite (EF-64). */
function dateEtDemiJournee(startsAt: Date): string {
  const p = Object.fromEntries(partiesParis.formatToParts(startsAt).map((x) => [x.type, x.value]));
  const demiJournee = Number(p.hour) < 13 ? "matin" : "apres-midi";
  return `${p.year}-${p.month}-${p.day}-${demiJournee}`;
}

export function idSeance(s: {
  formateur: string; // identifiant prenom.nom
  classe: string;
  matiere: string;
  startsAt: Date;
}): string {
  return [slug(s.formateur), slug(s.classe), slug(s.matiere), dateEtDemiJournee(s.startsAt)].join("-");
}
