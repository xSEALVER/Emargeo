// Accueil du formateur : ses séances (EF-44). Un clic ouvre l'écran projeté de la séance.
import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/logout-button";
import { requireRole } from "@/lib/auth/access";
import { heureParis, jourParis } from "@/lib/dates";
import type { EtatSeanceFormateur } from "@/lib/rules/signature";
import { seancesDuFormateur, type SeanceFormateur } from "@/lib/services/sessions";

export const metadata: Metadata = { title: "Mes séances | Emargeo" };

const LIBELLE: Record<EtatSeanceFormateur, string> = {
  "a-venir": "À venir",
  "signatures-ouvertes": "Signatures ouvertes",
  "en-cours": "En cours",
  terminee: "Terminée",
};

function Etat({ etat }: { etat: EtatSeanceFormateur }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold",
        etat === "signatures-ouvertes" && "bg-foreground text-background",
        etat === "en-cours" && "border-2 border-foreground",
        etat === "a-venir" && "bg-muted text-muted-foreground",
        etat === "terminee" && "border-2 border-dashed border-input text-muted-foreground",
      )}
    >
      {etat === "signatures-ouvertes" && (
        <span aria-hidden className="size-2 animate-pulse rounded-full bg-background motion-reduce:animate-none" />
      )}
      {LIBELLE[etat]}
    </span>
  );
}

function Carte({ seance, avecJour }: { seance: SeanceFormateur; avecJour: boolean }) {
  return (
    <li>
      <Link
        href={`/formateur/seances/${seance.id}`}
        className={cn(
          "flex flex-col gap-2 rounded-2xl border-2 border-foreground bg-card p-5 transition-transform",
          "hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
          seance.etat === "terminee" && "border-border",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl leading-tight font-bold">{seance.titre}</h3>
          <Etat etat={seance.etat} />
        </div>
        <p className="font-mono tabular-nums">
          {avecJour && <span className="font-sans capitalize">{jourParis(seance.debut)} · </span>}
          {heureParis(seance.debut)} – {heureParis(seance.fin)}
        </p>
        <p className="text-muted-foreground">
          {seance.matiere} · {seance.classe}
        </p>
        <p className="font-mono text-sm tabular-nums">
          {seance.signees}/{seance.inscrits} ont signé
        </p>
      </Link>
    </li>
  );
}

function Groupe({
  id,
  titre,
  seances,
  vide,
  avecJour = true,
}: {
  id: string;
  titre: string;
  seances: SeanceFormateur[];
  vide: string;
  avecJour?: boolean;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="text-2xl font-bold">
        {titre}
      </h2>
      {seances.length === 0 ? (
        <p className="text-muted-foreground">{vide}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {seances.map((s) => (
            <Carte key={s.id} seance={s} avecJour={avecJour} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function FormateurPage() {
  const user = await requireRole("FORMATEUR");
  const { aujourdhui, aVenir, passees } = await seancesDuFormateur(user.id, new Date());

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-10 p-6">
      <header className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Logo className="text-2xl" />
          <h1 className="text-3xl font-bold">Mes séances</h1>
          <p className="text-muted-foreground">Bonjour {user.name}</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link
            href="/formateur/seances/nouvelle"
            className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-base font-semibold text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            + Nouvelle séance
          </Link>
          <LogoutButton />
        </div>
      </header>

      <Groupe
        id="titre-aujourdhui"
        titre="Aujourd'hui"
        seances={aujourdhui}
        vide="Aucune séance aujourd'hui. Crée-la avec « Nouvelle séance »."
        avecJour={false}
      />
      <Groupe id="titre-a-venir" titre="À venir" seances={aVenir} vide="Aucune séance à venir." />
      <Groupe id="titre-passees" titre="Passées" seances={passees} vide="Aucune séance passée." />
    </main>
  );
}
