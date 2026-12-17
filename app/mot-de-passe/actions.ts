"use server";

import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/access";
import { safeReturnPath } from "@/lib/auth/retour";
import { db } from "@/lib/db";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/password";

export type PasswordState = { error: string } | null;

export async function changePassword(_previous: PasswordState, form: FormData): Promise<PasswordState> {
  const user = await currentUser();
  if (!user) redirect("/connexion");
  const retour = safeReturnPath(form.get("retour"));
  if (!user.mustChangePassword) redirect(retour);

  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (password !== form.get("confirmation")) {
    return { error: "Les deux mots de passe sont différents." };
  }
  const { passwordHash } = await db.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (await verifyPassword(password, passwordHash)) {
    return { error: "Choisis un mot de passe différent du mot de passe temporaire." };
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(password), mustChangePassword: false },
  });
  redirect(retour);
}
