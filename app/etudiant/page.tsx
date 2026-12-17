// Accueil de l'étudiant : emploi du temps de la semaine (EF-72). La séance où il peut
// signer est entourée d'un liseré lumineux ; la page se met à jour toute seule.
import type { Metadata } from "next";
import { Eclaboussures } from "@/components/etudiant/eclaboussures";
import { EmploiDuTemps } from "@/components/etudiant/emploi-du-temps";
import { Rafraichir } from "@/components/etudiant/rafraichir";
import { SeanceDuMoment, seanceDuMoment } from "@/components/etudiant/seance-du-moment";
import { TouchePeinture } from "@/components/etudiant/touche-peinture";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/logout-button";
import { requireRole } from "@/lib/auth/access";
import { dateParis, semaineDe } from "@/lib/emploi-du-temps";
import { emploiDuTemps } from "@/lib/services/emploi-du-temps";

export const metadata: Metadata = { title: "Accueil | Emargeo" };

export default async function StudentPage({
  searchParams,
}: {
  searchParams: Promise<{ semaine?: string | string[] }>;
}) {
  const user = await requireRole("ETUDIANT");
  const demande = (await searchParams).semaine;
  const now = new Date();
  const semaine = semaineDe(
    typeof demande === "string" ? demande : undefined,
    now,
  );
  const seances = await emploiDuTemps(user.id, semaine, now);
  const aujourdhui = dateParis(now);

  return (
    <main className="fond-toile curseur-pinceau relative isolate min-h-dvh">
      <Eclaboussures graine={`${user.id}-${semaine.lundi}`} />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 p-5 sm:p-6">
        <header className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <Logo className="text-2xl" />
            <h1 className="text-3xl font-bold">
              Bonjour {user.name.split(" ")[0]}
            </h1>
          </div>
          <LogoutButton />
        </header>

        {/* La séance du moment n'a de sens que pour la semaine en cours. */}
        {semaine.jours.includes(aujourdhui) && <SeanceDuMoment seance={seanceDuMoment(seances, now)} />}

        <EmploiDuTemps
          semaine={semaine}
          seances={seances}
          aujourdhui={aujourdhui}
        />

        {semaine.jours.includes(aujourdhui) && <Rafraichir secondes={30} />}
        <TouchePeinture />
      </div>
    </main>
  );
}
