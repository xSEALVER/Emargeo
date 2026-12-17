"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth/auth";
import { CODE_COMPTE_BLOQUE } from "@/lib/auth/credentials";
import { safeReturnPath } from "@/lib/auth/retour";

export type LoginState = { error: string; username: string } | null;

export async function login(_previous: LoginState, form: FormData): Promise<LoginState> {
  const username = String(form.get("username") ?? "");
  try {
    await signIn("credentials", { username, password: form.get("password"), redirect: false });
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === CODE_COMPTE_BLOQUE) {
      return {
        error: "Ton compte est bloqué après 5 essais ratés. Contacte un administrateur pour le débloquer.",
        username,
      };
    }
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return { error: "Identifiant ou mot de passe incorrect.", username };
    }
    throw error;
  }
  // /mot-de-passe renvoie aussitôt vers « retour » si rien n'est à changer (EF-60).
  redirect(`/mot-de-passe?retour=${encodeURIComponent(safeReturnPath(form.get("retour")))}`);
}
