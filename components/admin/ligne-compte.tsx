"use client";

// Une ligne du tableau des comptes, avec la colonne « Connexion » (déblocage, PR #20 de Kandyss)
// et la colonne « Actions » (EF-51). « Modifier » transforme
// la ligne en formulaire : prénom, nom, identifiant, rôle et école. Le serveur refuse de changer
// le rôle ou l'école d'un compte qui a déjà des séances ou des classes.
import { useState, useTransition } from "react";
import { debloquerCompteAction, modifierCompteAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RoleCompte } from "@/lib/services/comptes";

export type Compte = {
  id: string;
  name: string;
  username: string;
  role: string;
  ecoleId: string | null;
  ecole: { name: string } | null;
};

type Ecole = { id: string; name: string };

const champ = "h-9 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/** « Léa De La Tour » -> prénom « Léa », nom « De La Tour ». */
function separer(name: string) {
  const i = name.indexOf(" ");
  return i === -1 ? { prenom: name, nom: "" } : { prenom: name.slice(0, i), nom: name.slice(i + 1) };
}

/** Colonne « Connexion » : actif, ou bloqué après 5 mots de passe faux avec le bouton « Débloquer ». */
function Connexion({ compte, bloque }: { compte: Compte; bloque: boolean }) {
  if (!bloque) return <span className="text-sm text-muted-foreground">Actif</span>;
  return (
    <form action={debloquerCompteAction} className="flex items-center gap-2">
      <input type="hidden" name="id" value={compte.id} />
      <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-sm text-destructive">Bloqué</span>
      <Button type="submit" size="sm" variant="outline" aria-label={`Débloquer ${compte.name}`}>
        Débloquer
      </Button>
    </form>
  );
}

export function LigneCompte({ compte, bloque, ecoles }: { compte: Compte; bloque: boolean; ecoles: Ecole[] }) {
  const [edition, setEdition] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const depart = { ...separer(compte.name), username: compte.username, role: compte.role, ecoleId: compte.ecoleId ?? "" };
  const [valeurs, setValeurs] = useState(depart);

  function changer<K extends keyof typeof valeurs>(cle: K, valeur: (typeof valeurs)[K]) {
    setValeurs((v) => ({ ...v, [cle]: valeur }));
  }

  function annuler() {
    setValeurs(depart);
    setErreur(null);
    setEdition(false);
  }

  function enregistrer() {
    demarrer(async () => {
      const r = await modifierCompteAction({ id: compte.id, ...valeurs, role: valeurs.role as RoleCompte });
      if (r.ok) {
        setErreur(null);
        setEdition(false);
      } else {
        setErreur(r.erreur);
      }
    });
  }

  if (!edition) {
    return (
      <tr className="border-b border-border last:border-0">
        <td className="py-2.5 pr-4 font-semibold">{compte.name}</td>
        <td className="py-2.5 pr-4 font-mono text-sm">{compte.username}</td>
        <td className="py-2.5 pr-4">
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm">
            {compte.role === "FORMATEUR" ? "Formateur" : "Étudiant"}
          </span>
        </td>
        <td className="py-2.5 pr-4 text-muted-foreground">{compte.ecole?.name ?? "-"}</td>
        <td className="py-2.5 pr-4">
          <Connexion compte={compte} bloque={bloque} />
        </td>
        <td className="py-2.5 text-right">
          <Button
            variant="outline"
            size="sm"
            className="border-2 border-foreground"
            aria-label={`Modifier ${compte.name}`}
            onClick={() => setEdition(true)}
          >
            Modifier
          </Button>
        </td>
      </tr>
    );
  }

  return (
    <>
      <tr className="border-b border-border bg-muted/60 align-top last:border-0">
        <td className="py-2.5 pr-3">
          <div className="flex flex-col gap-1.5">
            <Input
              aria-label="Prénom"
              placeholder="Prénom"
              value={valeurs.prenom}
              onChange={(e) => changer("prenom", e.target.value)}
              className="h-9 min-w-28"
            />
            <Input
              aria-label="Nom"
              placeholder="Nom"
              value={valeurs.nom}
              onChange={(e) => changer("nom", e.target.value)}
              className="h-9 min-w-28"
            />
          </div>
        </td>
        <td className="py-2.5 pr-3">
          <Input
            aria-label="Identifiant"
            value={valeurs.username}
            onChange={(e) => changer("username", e.target.value)}
            autoCapitalize="none"
            spellCheck={false}
            className="h-9 min-w-36 font-mono"
          />
        </td>
        <td className="py-2.5 pr-3">
          <select aria-label="Rôle" value={valeurs.role} onChange={(e) => changer("role", e.target.value)} className={champ}>
            <option value="FORMATEUR">Formateur</option>
            <option value="ETUDIANT">Étudiant</option>
          </select>
        </td>
        <td className="py-2.5 pr-3">
          <select aria-label="École" value={valeurs.ecoleId} onChange={(e) => changer("ecoleId", e.target.value)} className={champ}>
            {ecoles.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </td>
        <td className="py-2.5 pr-3">
          <Connexion compte={compte} bloque={bloque} />
        </td>
        <td className="py-2.5">
          <div className="flex flex-col items-end gap-1.5">
            <Button size="sm" disabled={enCours} onClick={enregistrer}>
              {enCours ? "Enregistrement..." : "Enregistrer"}
            </Button>
            <Button size="sm" variant="ghost" disabled={enCours} onClick={annuler}>
              Annuler
            </Button>
          </div>
        </td>
      </tr>
      {erreur && (
        <tr className="bg-muted/60">
          <td colSpan={6} className="pb-3">
            <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-3 py-2 text-sm text-destructive">
              {erreur}
            </p>
          </td>
        </tr>
      )}
    </>
  );
}
