"use client";

// Liste d'appel projetée, à côté du QR code (EF-58).
// Nom de l'élève et interrupteur, rien d'autre : l'écran est vu par toute la classe.
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { LigneAppel } from "@/lib/services/presences";
import { InterrupteurAppel } from "./InterrupteurAppel";

export function ListeAppel({
  liste,
  modifiable,
  onMarquer,
  onTousPresents,
}: {
  liste: LigneAppel[];
  modifiable: boolean;
  onMarquer: (studentId: string, present: boolean) => void;
  onTousPresents: () => void;
}) {
  const presents = liste.filter((l) => l.present === true).length;
  const tousPresents = liste.length > 0 && presents === liste.length;

  return (
    <section
      aria-labelledby="titre-appel"
      className="flex w-full flex-col gap-4 rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="titre-appel" className="text-2xl font-bold">
            Appel
          </h2>
          <p className="font-mono text-lg text-muted-foreground tabular-nums">
            {presents} / {liste.length} présents
          </p>
        </div>
        <Button
          variant="outline"
          size="lg"
          className="h-11 border-2 border-foreground px-4 text-base"
          disabled={!modifiable || tousPresents}
          onClick={onTousPresents}
        >
          Tous présents
        </Button>
      </header>

      {liste.length === 0 ? (
        <p className="text-lg text-muted-foreground">Aucun élève inscrit dans cette classe.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {liste.map((l) => (
            <li
              key={l.studentId}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors sm:gap-4 sm:px-4",
                l.present === true ? "bg-muted" : "bg-transparent",
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-xl font-semibold">{l.name}</p>
                <p className="text-sm text-muted-foreground">
                  {l.aSigne ? "A signé" : l.present === true ? "Présent" : l.present === false ? "Absent" : "Pas encore marqué"}
                </p>
              </div>
              <InterrupteurAppel
                checked={l.present === true}
                disabled={!modifiable}
                onChange={(present) => onMarquer(l.studentId, present)}
                label={`${l.name} présent`}
              />
            </li>
          ))}
        </ul>
      )}

      {!modifiable && (
        <p className="text-base text-muted-foreground">Les signatures sont terminées : l&apos;appel ne peut plus changer.</p>
      )}
    </section>
  );
}
