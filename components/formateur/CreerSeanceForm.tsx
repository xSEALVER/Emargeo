"use client";

// Formulaire de création d'une séance du jour (EF-10). Les horaires proposés sont ceux
// de la demi-journée en cours (EF-64) ; le formateur peut les changer.
import { useActionState } from "react";
import { creerSeanceAction, type EtatCreationSeance } from "@/app/formateur/seances/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Choix = { id: string; name: string };

const SELECT =
  "h-11 rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function CreerSeanceForm({
  classes,
  matieres,
  jour,
  horaires,
  titreMax,
}: {
  classes: Choix[];
  matieres: Choix[];
  /** « jeudi 17 décembre », affiché seulement. */
  jour: string;
  horaires: { debut: string; fin: string };
  titreMax: number;
}) {
  const [etat, action, enCours] = useActionState<EtatCreationSeance, FormData>(creerSeanceAction, null);
  const valeurs = etat?.valeurs;

  if (classes.length === 0) {
    return (
      <p className="rounded-2xl border-2 border-foreground bg-card p-6">
        Ton école n&apos;a encore aucune classe : il faut une classe pour créer une séance.
      </p>
    );
  }

  return (
    <form
      action={action}
      // Nouvelle clé après chaque réponse : les champs reprennent la saisie renvoyée.
      key={valeurs ? JSON.stringify(valeurs) : "vide"}
      className="flex flex-col gap-5 rounded-2xl border-2 border-foreground bg-card p-6"
    >
      <p className="text-muted-foreground first-letter:uppercase">{jour}</p>

      <div className="flex flex-col gap-2">
        <Label htmlFor="titre">Titre</Label>
        <Input
          id="titre"
          name="titre"
          defaultValue={valeurs?.titre}
          placeholder="Croquis de personnage"
          maxLength={titreMax}
          required
          autoComplete="off"
          className="h-11"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="classeId">Classe</Label>
          <select id="classeId" name="classeId" defaultValue={valeurs?.classeId ?? ""} required className={SELECT}>
            <option value="" disabled>
              Choisir une classe
            </option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="matiereId">Matière</Label>
          <select id="matiereId" name="matiereId" defaultValue={valeurs?.matiereId ?? ""} required className={SELECT}>
            <option value="" disabled>
              Choisir une matière
            </option>
            {matieres.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="debut">Début</Label>
          <Input
            id="debut"
            name="debut"
            type="time"
            defaultValue={valeurs?.debut ?? horaires.debut}
            required
            className="h-11 font-mono"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="fin">Fin</Label>
          <Input
            id="fin"
            name="fin"
            type="time"
            defaultValue={valeurs?.fin ?? horaires.fin}
            required
            className="h-11 font-mono"
          />
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Les élèves peuvent signer pendant 15 minutes à partir du début. Matin : 9 h – 13 h, après-midi : 14 h – 17 h 45.
      </p>

      {etat && (
        <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-4 py-3 text-base text-destructive">
          {etat.erreur}
        </p>
      )}

      <Button type="submit" disabled={enCours} className="h-12 text-base">
        {enCours ? "Création..." : "Créer et projeter"}
      </Button>
    </form>
  );
}
