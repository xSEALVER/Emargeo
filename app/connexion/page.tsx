import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/access";
import { safeReturnPath } from "@/lib/auth/retour";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion | Emargeo" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ retour?: string | string[] }>;
}) {
  const retour = safeReturnPath((await searchParams).retour);
  if (await currentUser()) redirect(retour);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-8 p-6">
      <header>
        <h1 className="text-3xl font-bold">Emargeo</h1>
        <p className="text-muted-foreground">Connecte-toi avec ton identifiant.</p>
      </header>
      <LoginForm retour={retour} />
    </main>
  );
}
