"use client";

// Formulaire du super admin : ajoute une école du centre (EF-30). Elle apparaît
// aussitôt dans le choix de l'école du formulaire des comptes.
import { useActionState } from "react";
import { creerEcoleAction, type EtatEcole } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreerEcoleForm({ ecoles }: { ecoles: { id: string; name: string }[] }) {
  const [etat, action, enCours] = useActionState<EtatEcole, FormData>(creerEcoleAction, null);
  const saisie = etat && !etat.ok ? etat.nom : "";

  return (
    <section
      aria-labelledby="titre-ecoles"
      className="flex flex-col gap-4 rounded-2xl border-2 border-foreground bg-card p-4 sm:p-6"
    >
      <header>
        <h2 id="titre-ecoles" className="text-2xl font-bold">
          Écoles
        </h2>
        <p className="font-mono text-muted-foreground tabular-nums">{ecoles.length} écoles</p>
      </header>

      {ecoles.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {ecoles.map((e) => (
            <li key={e.id} className="rounded-full bg-muted px-3 py-1 text-base font-semibold">
              {e.name}
            </li>
          ))}
        </ul>
      )}

      <form action={action} key={saisie || "vide"} className="flex flex-col gap-2">
        <Label htmlFor="nom-ecole">Nouvelle école</Label>
        <div className="flex gap-2">
          <Input
            id="nom-ecole"
            name="nom"
            defaultValue={saisie}
            placeholder="Ex: Ville"
            required
            maxLength={60}
            autoComplete="off"
            className="h-11"
          />
          <Button type="submit" disabled={enCours} className="h-11 px-4 text-base">
            {enCours ? "Ajout..." : "Ajouter"}
          </Button>
        </div>
      </form>

      {etat && (
        <p
          role={etat.ok ? "status" : "alert"}
          className={etat.ok ? "text-base text-muted-foreground" : "text-base text-destructive"}
        >
          {etat.ok ? `L'école « ${etat.nom} » est ajoutée.` : etat.erreur}
        </p>
      )}
    </section>
  );
}
