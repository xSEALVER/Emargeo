// Emploi du temps de l'étudiant (EF-72) : semaines à l'heure de Paris et état d'une séance.
// Fonctions pures : l'heure est un paramètre, pour tester sans attendre.
import { signaturesTerminees } from "@/lib/rules/appel";

const FUSEAU = "Europe/Paris";
const JOUR_MS = 86_400_000;
const DATE_ISO = /^\d{4}-\d{2}-\d{2}$/;

const partiesParis = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSEAU,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Décalage de Paris par rapport à UTC à cet instant (1 h en hiver, 2 h en été). */
function decalageParisMs(d: Date): number {
  const p = partiesParis.formatToParts(d);
  const n = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) - d.getTime();
}

/** « 2026-12-17 » : la date de cet instant à Paris. */
export function dateParis(d: Date): string {
  return new Date(d.getTime() + decalageParisMs(d)).toISOString().slice(0, 10);
}

/** Heure de Paris (0 à 23) de cet instant. */
export function heureDuJourParis(d: Date): number {
  return new Date(d.getTime() + decalageParisMs(d)).getUTCHours();
}

/** Ajoute des jours à une date « AAAA-MM-JJ ». */
export function ajouterJours(iso: string, jours: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + jours * JOUR_MS).toISOString().slice(0, 10);
}

/** Minuit, heure de Paris, du jour « AAAA-MM-JJ ». */
export function minuitParis(iso: string): Date {
  const approx = new Date(`${iso}T00:00:00Z`);
  const essai = new Date(approx.getTime() - decalageParisMs(approx));
  return new Date(approx.getTime() - decalageParisMs(essai));
}

export type Semaine = {
  /** Lundi de la semaine, « AAAA-MM-JJ ». */
  lundi: string;
  /** Les 7 jours, du lundi au dimanche. */
  jours: string[];
  /** Lundi 0 h et lundi suivant 0 h, à Paris. */
  debut: Date;
  fin: Date;
};

/**
 * Semaine qui contient la date demandée (paramètre « ?semaine=AAAA-MM-JJ »),
 * ou la semaine en cours si le paramètre est absent ou invalide.
 */
export function semaineDe(demande: string | undefined, now: Date): Semaine {
  const valide = demande && DATE_ISO.test(demande) && !Number.isNaN(Date.parse(`${demande}T00:00:00Z`));
  const jour = valide ? demande : dateParis(now);
  const jourSemaine = new Date(`${jour}T00:00:00Z`).getUTCDay(); // 0 = dimanche
  const lundi = ajouterJours(jour, -((jourSemaine + 6) % 7));
  const jours = Array.from({ length: 7 }, (_, i) => ajouterJours(lundi, i));
  return { lundi, jours, debut: minuitParis(lundi), fin: minuitParis(ajouterJours(lundi, 7)) };
}

export type EtatSeance = "present" | "absent" | "en-cours" | "a-venir";

type SeancePourEtat = {
  startsAt: Date;
  signaturesClosedAt: Date | null;
  /** Présence non retirée de l'étudiant. */
  aSigne: boolean;
  /** Appel de l'étudiant : null s'il n'est pas encore marqué. */
  presentAppel: boolean | null;
};

/**
 * État d'une séance pour l'étudiant (EF-72), selon les règles de lib/rules :
 * présent s'il a signé ; absent s'il est marqué absent ou si les signatures sont terminées
 * sans présence (EF-55, EF-58, EF-59) ; à venir avant le début ; en cours sinon.
 */
export function etatSeance(s: SeancePourEtat, now: Date): EtatSeance {
  if (s.aSigne) return "present";
  if (now < s.startsAt) return "a-venir";
  if (s.presentAppel === false || signaturesTerminees(s, now)) return "absent";
  return "en-cours";
}

/**
 * La signature est possible pour cet étudiant : séance en cours et élève marqué présent
 * à l'appel (EF-58). C'est ce qui allume le liseré de la carte.
 */
export function peutSigner(s: SeancePourEtat, now: Date): boolean {
  return etatSeance(s, now) === "en-cours" && s.presentAppel === true;
}
