// Cadre commun des écrans de l'étudiant, pensés pour le téléphone (EQ-01) :
// logo en haut, contenu centré, et un message clair quand quelque chose bloque (EF-29).
import Link from "next/link";
import type { ReactNode } from "react";
import { ScanQrCode } from "lucide-react";
import { Logo } from "@/components/Logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export function CadreEtudiant({ children, titre }: { children: ReactNode; titre?: string }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-5 py-6">
      <Link href="/etudiant" aria-label="Accueil">
        <Logo className="text-xl" />
      </Link>
      {titre && <h1 className="text-2xl font-bold">{titre}</h1>}
      {children}
    </main>
  );
}

/** Gros bouton, au doigt (EQ-01). */
export const grosBouton = cn(buttonVariants({ size: "lg" }), "h-14 w-full gap-2 rounded-xl text-lg [&_svg:not([class*='size-'])]:size-6");
export const grosBoutonSecondaire = cn(
  buttonVariants({ size: "lg", variant: "outline" }),
  "h-14 w-full gap-2 rounded-xl text-lg [&_svg:not([class*='size-'])]:size-6",
);

/** Écran bloquant : explique le refus et propose de rescanner ou de revenir à l'accueil. */
export function MessageBloquant({ message, rescanner = true }: { message: string; rescanner?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-4 py-4 text-lg text-destructive">
        {message}
      </p>
      {rescanner && (
        <Link href="/etudiant/scan" className={grosBouton}>
          <ScanQrCode /> Scanner à nouveau
        </Link>
      )}
      <Link href="/etudiant" className={grosBoutonSecondaire}>
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
