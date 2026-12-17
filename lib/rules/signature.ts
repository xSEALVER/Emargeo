// Règles de la signature d'un étudiant (EF-23, EF-24, EF-55, EF-58). Pures : l'heure est un paramètre.
import type { EtatAppel } from "./appel";
import { DELAI_SIGNATURE_MS, ESSAIS_MAX, FENETRE_ESSAIS_MS, FENETRE_SIGNATURE_MS } from "./durees";

type SeanceHoraire = { startsAt: Date; signaturesClosedAt: Date | null };

export type EtatSignatures = "OUVERTES" | "PAS_COMMENCEE" | "SIGNATURES_FERMEES" | "TROP_TARD";

/**
 * Peut-on signer maintenant ? Du début jusqu'à 15 minutes après,
 * ou jusqu'à la fermeture par le formateur si elle arrive avant (EF-14, EF-55).
 */
export function etatSignatures(s: SeanceHoraire, now: Date): EtatSignatures {
  if (s.signaturesClosedAt && s.signaturesClosedAt <= now) return "SIGNATURES_FERMEES";
  if (now < s.startsAt) return "PAS_COMMENCEE";
  if (now.getTime() >= s.startsAt.getTime() + FENETRE_SIGNATURE_MS) return "TROP_TARD";
  return "OUVERTES";
}

export type EtatSeanceFormateur = "a-venir" | "signatures-ouvertes" | "en-cours" | "terminee";

/** État d'une séance sur l'accueil du formateur : avant, signatures ouvertes, cours sans signature, fini. */
export function etatPourFormateur(s: SeanceHoraire & { endsAt: Date }, now: Date): EtatSeanceFormateur {
  if (now < s.startsAt) return "a-venir";
  if (etatSignatures(s, now) === "OUVERTES") return "signatures-ouvertes";
  return now < s.endsAt ? "en-cours" : "terminee";
}

/** Seul un élève marqué présent à l'appel peut signer (EF-58). */
export function etatAppelPourSigner(present: EtatAppel): "OK" | "APPEL_NON_FAIT" | "ELEVE_ABSENT" {
  if (present === null) return "APPEL_NON_FAIT";
  return present ? "OK" : "ELEVE_ABSENT";
}

/** Début de la fenêtre où l'on compte les essais (EF-23). */
export function debutFenetreEssais(now: Date): Date {
  return new Date(now.getTime() - FENETRE_ESSAIS_MS);
}

/** Vrai si un nouvel essai doit être refusé : 5 essais déjà faits dans la dernière minute (EF-23). */
export function tropDEssais(essaisDerniereMinute: number): boolean {
  return essaisDerniereMinute >= ESSAIS_MAX;
}

/** Heure limite pour signer après un code accepté (EF-24). */
export function signerAvant(codeAccepteLe: Date): Date {
  return new Date(codeAccepteLe.getTime() + DELAI_SIGNATURE_MS);
}

/** Début de la fenêtre où un code accepté permet encore de signer (EF-24). */
export function debutFenetreCode(now: Date): Date {
  return new Date(now.getTime() - DELAI_SIGNATURE_MS);
}
