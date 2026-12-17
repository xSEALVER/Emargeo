// Création d'une séance du jour par le formateur (EF-10). Ensuite, l'écran projeté s'ouvre.
import type { Metadata } from "next";
import Link from "next/link";
import { CreerSeanceForm } from "@/components/formateur/CreerSeanceForm";
import { Logo } from "@/components/Logo";
import { requireRole } from "@/lib/auth/access";
import { jourParis } from "@/lib/dates";
import { horairesProposes, TITRE_MAX } from "@/lib/rules/creation-seance";
import { choixCreation } from "@/lib/services/sessions";

export const metadata: Metadata = { title: "Nouvelle séance | Emargeo" };

export default async function NouvelleSeancePage() {
  const user = await requireRole("FORMATEUR");
  const { classes, matieres } = await choixCreation(user.ecoleId);
  const now = new Date();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-8 p-6">
      <header className="flex flex-col gap-3">
        <Logo className="text-2xl" />
        <Link href="/formateur" className="self-start text-muted-foreground underline-offset-4 hover:underline">
          ← Mes séances
        </Link>
        <h1 className="text-3xl font-bold">Nouvelle séance</h1>
      </header>

      <CreerSeanceForm
        classes={classes}
        matieres={matieres}
        jour={jourParis(now)}
        horaires={horairesProposes(now)}
        titreMax={TITRE_MAX}
      />
    </main>
  );
}
