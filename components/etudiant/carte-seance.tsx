// Une séance de l'emploi du temps (EF-72). Quand l'étudiant peut signer, un liseré
// aux couleurs d'une aurore boréale fait le tour de la carte (classe .lisere-aurore).
// La carte est une petite toile sur châssis (classe .toile, dans app/globals.css).
import { cn } from "cn";
import { heureParis } from "@/lib/dates";
import type { EtatSeance } from "@/lib/emploi-du-temps";
import type { SeanceEdt } from "@/lib/services/emploi-du-temps";

const LIBELLE: Record<EtatSeance, string> = {
  present: "Présent",
  absent: "Absent",
  "en-cours": "En cours",
  "a-venir": "À venir",
};

function Etat({ etat }: { etat: EtatSeance }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold",
        etat === "present" && "bg-foreground text-background",
        etat === "absent" && "border-2 border-dashed border-input text-muted-foreground",
        etat === "en-cours" && "border-2 border-foreground",
        etat === "a-venir" && "bg-muted text-muted-foreground",
      )}
    >
      {etat === "en-cours" && (
        <span aria-hidden className="size-2 animate-pulse rounded-full bg-foreground motion-reduce:animate-none" />
      )}
      {LIBELLE[etat]}
    </span>
  );
}

export function CarteSeance({ seance }: { seance: SeanceEdt }) {
  return (
    <article
      aria-label={`${seance.matiere}, ${LIBELLE[seance.etat]}`}
      className={cn(
        "toile flex flex-col gap-2 p-4",
        seance.etat === "absent" && "toile-effacee",
        seance.signatureOuverte && "lisere-aurore",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg leading-tight font-bold">{seance.matiere}</h3>
        <Etat etat={seance.etat} />
      </div>
      <p className="font-mono text-sm tabular-nums">
        {heureParis(seance.debut)} – {heureParis(seance.fin)}
      </p>
      <p className="text-sm text-muted-foreground">
        {seance.formateur} · {seance.classe}
      </p>
      {seance.signatureOuverte && (
        <p className="text-sm font-semibold">Tu peux signer : scanne le QR code au tableau.</p>
      )}
    </article>
  );
}
