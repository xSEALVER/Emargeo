// Affichage des heures en Europe/Paris ; elles sont stockées en UTC (EQ-10).

const heure = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  hour: "2-digit",
  minute: "2-digit",
});

const jour = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** « 09:00 » */
export function heureParis(d: Date): string {
  return heure.format(d);
}

/** « jeudi 17 décembre » */
export function jourParis(d: Date): string {
  return jour.format(d);
}
