// Emploi du temps de la semaine (EF-72) : un jour par colonne sur ordinateur, les uns
// sous les autres sur téléphone (EQ-01), avec le matin et l'après-midi (EF-64).
import Link from "next/link";
import { cn } from "cn";
import type { Semaine } from "@/lib/emploi-du-temps";
import { ajouterJours } from "@/lib/emploi-du-temps";
import type { SeanceEdt } from "@/lib/services/emploi-du-temps";
import { CarteSeance } from "./carte-seance";

const jourCourt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const jourMois = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

function date(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

const MOMENTS = [
  { valeur: "matin", libelle: "Matin" },
  { valeur: "apres-midi", libelle: "Après-midi" },
] as const;

export function EmploiDuTemps({
  semaine,
  seances,
  aujourdhui,
}: {
  semaine: Semaine;
  seances: SeanceEdt[];
  aujourdhui: string;
}) {
  // Du lundi au vendredi, plus le samedi et le dimanche seulement s'ils ont des cours.
  const jours = semaine.jours.filter((j, i) => i < 5 || seances.some((s) => s.jour === j));
  const vendredi = semaine.jours[4];
  const estCetteSemaine = semaine.jours.includes(aujourdhui);

  const lien = "h-11 rounded-xl border-2 border-foreground px-3 text-base font-semibold inline-flex items-center justify-center hover:bg-muted";

  return (
    <section
      aria-labelledby="titre-edt"
      className="flex flex-col gap-5 rounded-2xl border-2 border-foreground bg-card p-4 sm:p-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="titre-edt" className="text-2xl font-bold">
            Emploi du temps
          </h2>
          <p className="text-muted-foreground">
            Semaine du {jourMois.format(date(semaine.lundi))} au {jourMois.format(date(vendredi))}
          </p>
        </div>
        <nav aria-label="Changer de semaine" className="flex w-full justify-between gap-2 sm:w-auto sm:justify-end">
          <Link href={`/etudiant?semaine=${ajouterJours(semaine.lundi, -7)}`} className={lien} aria-label="Semaine précédente">
            ←
          </Link>
          {!estCetteSemaine && (
            <Link href="/etudiant" className={lien}>
              Cette semaine
            </Link>
          )}
          <Link href={`/etudiant?semaine=${ajouterJours(semaine.lundi, 7)}`} className={lien} aria-label="Semaine suivante">
            →
          </Link>
        </nav>
      </header>

      <div className={cn("grid gap-4", jours.length > 5 ? "lg:grid-cols-7" : "lg:grid-cols-5")}>
        {jours.map((jour) => {
          const duJour = seances.filter((s) => s.jour === jour);
          const estAujourdhui = jour === aujourdhui;
          return (
            <div key={jour} className="flex flex-col gap-3">
              <h3
                className={cn(
                  "rounded-xl px-3 py-1.5 text-base font-semibold first-letter:uppercase",
                  estAujourdhui ? "bg-foreground text-background" : "text-muted-foreground",
                )}
              >
                {jourCourt.format(date(jour))}
                {estAujourdhui && <span className="sr-only"> (aujourd&apos;hui)</span>}
              </h3>
              {MOMENTS.map((m) => {
                const liste = duJour.filter((s) => s.moment === m.valeur);
                return (
                  <div key={m.valeur} className="flex flex-col gap-2">
                    <p className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{m.libelle}</p>
                    {liste.length === 0 ? (
                      <p className="rounded-2xl border-2 border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
                        Pas de cours
                      </p>
                    ) : (
                      liste.map((s) => <CarteSeance key={s.id} seance={s} />)
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
