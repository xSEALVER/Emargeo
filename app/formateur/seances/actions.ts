"use server";

// Création d'une séance du jour par le formateur (EF-10). L'école vient du compte (EF-32).
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/access";
import { ErreurMetier } from "@/lib/services/erreurs";
import { creerSeance } from "@/lib/services/sessions";

/** Saisie renvoyée en cas d'erreur, pour ne pas tout retaper. */
export type ValeursSeance = { titre: string; matiereId: string; classeId: string; debut: string; fin: string };
export type EtatCreationSeance = { erreur: string; valeurs: ValeursSeance } | null;

export async function creerSeanceAction(_precedent: EtatCreationSeance, form: FormData): Promise<EtatCreationSeance> {
  const user = await requireRole("FORMATEUR");
  const valeurs: ValeursSeance = {
    titre: String(form.get("titre") ?? ""),
    matiereId: String(form.get("matiereId") ?? ""),
    classeId: String(form.get("classeId") ?? ""),
    debut: String(form.get("debut") ?? ""),
    fin: String(form.get("fin") ?? ""),
  };

  let id: string;
  try {
    ({ id } = await creerSeance({ ...valeurs, formateurId: user.id, now: new Date() }));
  } catch (e) {
    if (e instanceof ErreurMetier) return { erreur: e.message, valeurs };
    throw e;
  }
  // Hors du try : redirect() fonctionne en levant une exception.
  redirect(`/formateur/seances/${id}`);
}
