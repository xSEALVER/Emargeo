"use client";

// Formulaire du super admin : un compte formateur ou étudiant, rattaché à une école (EF-51, EF-61).
// Le mot de passe temporaire est affiché une seule fois, juste après la création (EF-48).
import { useActionState, useState } from "react";
import { cn } from "cn";
import { creerCompteAction, type EtatCreation } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Ecole = { id: string; name: string };

const ROLES = [
  { valeur: "FORMATEUR", libelle: "Formateur" },
  { valeur: "ETUDIANT", libelle: "Étudiant" },
] as const;

export function CreerCompteForm({ ecoles }: { ecoles: Ecole[] }) {
  const [etat, action, enCours] = useActionState<EtatCreation, FormData>(creerCompteAction, null);
  // Après une création réussie, la fiche reste affichée jusqu'au clic sur « Créer un autre compte ».
  const [ficheFermee, setFicheFermee] = useState<EtatCreation>(null);

  if (etat?.ok && ficheFermee !== etat) {
    return (
      <section
        aria-live="polite"
        className="flex flex-col gap-5 rounded-2xl border-2 border-foreground bg-card p-4 sm:p-6"
      >
        <div>
          <h2 className="text-2xl font-bold">Compte créé</h2>
          <p className="text-muted-foreground">
            {etat.role === "FORMATEUR" ? "Formateur" : "Étudiant"} : {etat.compte.name}
          </p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-muted px-4 py-3">
            <dt className="text-sm text-muted-foreground">Identifiant</dt>
            <dd className="font-mono text-xl font-semibold">{etat.compte.username}</dd>
          </div>
          <div className="rounded-xl bg-muted px-4 py-3">
            <dt className="text-sm text-muted-foreground">Mot de passe temporaire</dt>
            <dd className="font-mono text-xl font-semibold tracking-wider">{etat.compte.motDePasse}</dd>
          </div>
        </dl>
        <p className="text-sm text-muted-foreground">
          Note-le maintenant : il ne sera plus affiché. Il devra être changé à la première connexion.
        </p>
        <Button
          variant="outline"
          className="h-11 self-start border-2 border-foreground px-4 text-base"
          onClick={() => setFicheFermee(etat)}
        >
          Créer un autre compte
        </Button>
      </section>
    );
  }

  const valeurs = etat && !etat.ok ? etat.valeurs : null;

  return (
    <form
      action={action}
      // Nouvelle clé après chaque réponse : les champs reprennent la saisie renvoyée.
      key={valeurs ? JSON.stringify(valeurs) : "vide"}
      className="flex flex-col gap-5 rounded-2xl border-2 border-foreground bg-card p-4 sm:p-6"
    >
      <h2 className="text-2xl font-bold">Créer un compte</h2>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Type de compte</legend>
        <div className="grid grid-cols-2 gap-2">
          {ROLES.map((r) => (
            <label
              key={r.valeur}
              className={cn(
                "flex h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-foreground text-base font-semibold transition-colors",
                "has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              )}
            >
              <input
                type="radio"
                name="role"
                value={r.valeur}
                defaultChecked={(valeurs?.role ?? "FORMATEUR") === r.valeur}
                className="sr-only"
              />
              {r.libelle}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="prenom">Prénom</Label>
          <Input id="prenom" name="prenom" placeholder="Ex: Prénom" defaultValue={valeurs?.prenom} required autoComplete="off" className="h-11" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="nom">Nom</Label>
          <Input id="nom" name="nom" placeholder="Ex: Nom" defaultValue={valeurs?.nom} required autoComplete="off" className="h-11" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="Ex: E-Mail"
          defaultValue={valeurs?.email}
          required
          autoComplete="off"
          className="h-11"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="ecoleId">École</Label>
        <select
          id="ecoleId"
          name="ecoleId"
          defaultValue={valeurs?.ecoleId ?? ""}
          required
          className="h-11 rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="" disabled>
            Choisir une école
          </option>
          {ecoles.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-muted-foreground">
        L&apos;identifiant <span className="font-mono">prenom.nom</span> et le mot de passe temporaire sont générés
        automatiquement.
      </p>

      {valeurs && (
        <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-4 py-3 text-base text-destructive">
          {etat && !etat.ok && etat.erreur}
        </p>
      )}

      <Button type="submit" disabled={enCours} className="h-12 text-base">
        {enCours ? "Création..." : "Créer le compte"}
      </Button>
    </form>
  );
}
