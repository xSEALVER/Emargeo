"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/access";
import {
  creerCompte,
  debloquerCompte,
  modifierCompte,
  type CompteCree,
  type ModificationCompte,
  type RoleCompte,
} from "@/lib/services/comptes";
import { creerEcole } from "@/lib/services/ecoles";
import { ErreurMetier } from "@/lib/services/erreurs";

export type EtatCreation =
  | { ok: true; compte: CompteCree; role: RoleCompte }
  | { ok: false; erreur: string; valeurs: Valeurs }
  | null;

/** Saisie renvoyée en cas d'erreur, pour ne pas tout retaper. */
export type Valeurs = { role: string; prenom: string; nom: string; email: string; ecoleId: string };

/** Création d'un compte formateur ou étudiant par le super admin (EF-51, EF-61). */
export async function creerCompteAction(_precedent: EtatCreation, form: FormData): Promise<EtatCreation> {
  await requireRole("SUPER_ADMIN");

  const valeurs: Valeurs = {
    role: String(form.get("role") ?? ""),
    prenom: String(form.get("prenom") ?? ""),
    nom: String(form.get("nom") ?? ""),
    email: String(form.get("email") ?? ""),
    ecoleId: String(form.get("ecoleId") ?? ""),
  };
  const role = valeurs.role as RoleCompte;
  try {
    const compte = await creerCompte({ ...valeurs, role });
    revalidatePath("/admin");
    return { ok: true, compte, role };
  } catch (e) {
    if (e instanceof ErreurMetier) return { ok: false, erreur: e.message, valeurs };
    throw e;
  }
}

/** Déblocage d'un compte bloqué après 5 mots de passe faux, par le super admin (proposé). */
export async function debloquerCompteAction(form: FormData): Promise<void> {
  await requireRole("SUPER_ADMIN");
  const id = form.get("id");
  if (typeof id !== "string" || id === "") return;
  try {
    await debloquerCompte(id);
  } catch (e) {
    if (!(e instanceof ErreurMetier)) throw e; // compte supprimé entre-temps : rien à faire
  }
  revalidatePath("/admin");
}

export type EtatEcole = { ok: true; nom: string } | { ok: false; erreur: string; nom: string } | null;

/** Création d'une école du centre par le super admin (EF-30). */
export async function creerEcoleAction(_precedent: EtatEcole, form: FormData): Promise<EtatEcole> {
  await requireRole("SUPER_ADMIN");

  const nom = String(form.get("nom") ?? "");
  try {
    const ecole = await creerEcole(nom);
    revalidatePath("/admin");
    return { ok: true, nom: ecole.name };
  } catch (e) {
    if (e instanceof ErreurMetier) return { ok: false, erreur: e.message, nom };
    throw e;
  }
}

export type ResultatModification = { ok: true } | { ok: false; erreur: string };

/** Modification d'un compte formateur ou étudiant par le super admin (EF-51). */
export async function modifierCompteAction(m: ModificationCompte): Promise<ResultatModification> {
  await requireRole("SUPER_ADMIN");
  try {
    await modifierCompte(m);
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    if (e instanceof ErreurMetier) return { ok: false, erreur: e.message };
    throw e;
  }
}
