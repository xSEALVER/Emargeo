import { cache } from "react";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { db } from "@/lib/db";
import { auth } from "./auth";

/** L'utilisateur connecté, relu en base. Null si personne n'est connecté. Ne contient jamais passwordHash. */
export const currentUser = cache(async () => {
  const connexion = await auth();
  const id = connexion?.user?.id;
  if (!id) return null;
  return db.user.findUnique({
    where: { id },
    select: { id: true, username: true, name: true, role: true, ecoleId: true, mustChangePassword: true },
  });
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

/** Pages et Server Actions ouvertes à tous les rôles. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  if (user.mustChangePassword) redirect("/mot-de-passe"); // EF-60
  return user;
}

/** Pages et Server Actions réservées à un rôle (EF-03). À appeler dans chacune d'elles. */
export async function requireRole(role: Role): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== role) redirect("/");
  return user;
}

function refusal(status: number, erreur: string, message: string) {
  return { user: null, response: Response.json({ erreur, message }, { status }) };
}

/**
 * Routes API réservées à un rôle. Erreurs au format de docs/CONTRAT.md.
 *   const { user, response } = await requireApiRole("FORMATEUR");
 *   if (!user) return response;
 */
export async function requireApiRole(
  role: Role,
): Promise<{ user: CurrentUser; response: null } | { user: null; response: Response }> {
  const user = await currentUser();
  if (!user) return refusal(401, "NON_CONNECTE", "Connecte-toi pour continuer.");
  if (user.mustChangePassword) {
    return refusal(403, "ACCES_REFUSE", "Change d'abord ton mot de passe temporaire.");
  }
  if (user.role !== role) return refusal(403, "ACCES_REFUSE", "Tu n'as pas accès à cette fonction.");
  return { user, response: null };
}
