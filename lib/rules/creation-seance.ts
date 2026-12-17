// Création d'une séance par le formateur (EF-10, EF-64). Règles pures : l'heure est un paramètre.
// Saisie en heure de Paris, stockage en UTC (EQ-10).

/** Les deux demi-journées (EF-64), en heure de Paris. */
export const DEMI_JOURNEES = {
  matin: { debut: "09:00", fin: "13:00" },
  "apres-midi": { debut: "14:00", fin: "17:45" },
} as const;

export const TITRE_MAX = 80;

const HEURE = /^([01]\d|2[0-3]):([0-5]\d)$/;

const partiesParis = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function parties(d: Date) {
  return Object.fromEntries(partiesParis.formatToParts(d).map((x) => [x.type, x.value]));
}

/** Décalage de Paris par rapport à UTC à cet instant (1 h en hiver, 2 h en été). */
function decalageMs(d: Date): number {
  const p = parties(d);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(d.getTime() / 60_000) * 60_000;
}

/** L'instant « jour » à « HH:MM », heure de Paris. Null si l'heure est mal écrite. */
export function instantParis(jour: string, heure: string): Date | null {
  if (!HEURE.test(heure) || !/^\d{4}-\d{2}-\d{2}$/.test(jour)) return null;
  const approx = new Date(`${jour}T${heure}:00Z`);
  if (Number.isNaN(approx.getTime())) return null;
  // Deux passes : le décalage peut changer entre l'heure UTC et l'heure de Paris (changement d'heure).
  const essai = new Date(approx.getTime() - decalageMs(approx));
  return new Date(approx.getTime() - decalageMs(essai));
}

/** Horaires proposés dans le formulaire : la demi-journée en cours ou la prochaine (EF-64). */
export function horairesProposes(now: Date): { debut: string; fin: string } {
  return Number(parties(now).hour) < 13 ? DEMI_JOURNEES.matin : DEMI_JOURNEES["apres-midi"];
}

/** Le problème des horaires saisis, ou null s'ils conviennent. La séance est celle du jour. */
export function problemeHoraires(debut: Date | null, fin: Date | null): string | null {
  if (!debut || !fin) return "Indique l'heure de début et l'heure de fin.";
  if (fin <= debut) return "La fin doit être après le début.";
  return null;
}
