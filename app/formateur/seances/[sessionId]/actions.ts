"use server";

// Server Actions de l'écran d'une séance : appel (EF-58, EF-63).
// L'heure est toujours celle du serveur.
//
// TODO (EF-44) : vérifier que le formateur connecté est le propriétaire de la séance
// quand lib/auth (Eric) sera livré.
import { ErreurMetier } from "@/lib/services/erreurs";
import { listeAppel, marquer, marquerTousPresents, terminerAppel, type LigneAppel } from "@/lib/services/presences";

export type Resultat = { ok: true; liste: LigneAppel[] } | { ok: false; message: string };

async function executer(action: () => Promise<void>, sessionId: string): Promise<Resultat> {
  try {
    await action();
    return { ok: true, liste: await listeAppel(sessionId) };
  } catch (e) {
    if (e instanceof ErreurMetier) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: "Une erreur est survenue. Réessaie." };
  }
}

export async function marquerEleve(sessionId: string, studentId: string, present: boolean) {
  if (typeof sessionId !== "string" || typeof studentId !== "string" || typeof present !== "boolean") {
    return { ok: false, message: "Données invalides." } satisfies Resultat;
  }
  return executer(() => marquer(sessionId, studentId, present, new Date()), sessionId);
}

export async function tousPresents(sessionId: string) {
  if (typeof sessionId !== "string") return { ok: false, message: "Données invalides." } satisfies Resultat;
  return executer(() => marquerTousPresents(sessionId, new Date()), sessionId);
}

export async function finirAppel(sessionId: string) {
  if (typeof sessionId !== "string") return { ok: false, message: "Données invalides." } satisfies Resultat;
  return executer(() => terminerAppel(sessionId, new Date()), sessionId);
}
