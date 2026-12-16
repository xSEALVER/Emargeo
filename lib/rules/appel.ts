// Règles de l'appel (EF-58, EF-63). Pures : l'heure est un paramètre.
import { FENETRE_SIGNATURE_MS } from "./durees";

type SeanceHoraire = { startsAt: Date; signaturesClosedAt: Date | null };

/** Les signatures sont terminées : fermées par le formateur, ou 15 minutes passées (EF-14, EF-55). */
export function signaturesTerminees(s: SeanceHoraire, now: Date): boolean {
  if (s.signaturesClosedAt && s.signaturesClosedAt <= now) return true;
  return now.getTime() >= s.startsAt.getTime() + FENETRE_SIGNATURE_MS;
}

/**
 * L'appel se fait et se corrige tant que les signatures ne sont pas terminées (EF-63),
 * y compris quelques minutes avant le début, pendant que les élèves entrent.
 */
export function appelModifiable(s: SeanceHoraire, now: Date): boolean {
  return !signaturesTerminees(s, now);
}

/** État d'un élève à l'appel : pas encore marqué (null), présent ou absent. */
export type EtatAppel = boolean | null;

/**
 * Passer à « absent » un élève qui a déjà signé est refusé : il faut d'abord retirer
 * sa signature avec un motif (EF-45, contrat section 8).
 */
export function peutMarquer(present: boolean, aSigne: boolean): boolean {
  return present || !aSigne;
}
