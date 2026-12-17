import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/access";
import { safeReturnPath } from "@/lib/auth/retour";
import { PASSWORD_MIN_LENGTH } from "@/lib/password";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Mot de passe | Emargeo" };

export default async function PasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ retour?: string | string[] }>;
}) {
  const retour = safeReturnPath((await searchParams).retour);
  const user = await currentUser();
  if (!user) redirect("/connexion");
  if (!user.mustChangePassword) redirect(retour);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-8 p-6">
      <header>
        <h1 className="text-3xl font-bold">Choisis ton mot de passe</h1>
        <p className="text-muted-foreground">
          Bonjour {user.name}. Remplace ton mot de passe temporaire pour continuer.
        </p>
      </header>
      <PasswordForm retour={retour} minLength={PASSWORD_MIN_LENGTH} />
    </main>
  );
}
