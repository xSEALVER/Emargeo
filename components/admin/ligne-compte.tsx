"use client";

// Un compte de la liste du super admin, avec la colonne « Connexion » (déblocage, PR #20 de Kandyss)
// et la colonne « Actions » (EF-51). « Modifier » transforme le compte en formulaire : prénom, nom,
// identifiant, rôle et école. Le serveur refuse de changer le rôle ou l'école d'un compte qui a
// déjà des séances ou des classes.
// Deux affichages, même logique : une ligne de tableau (écran large) ou une carte (téléphone).
import { useState, useTransition, type ReactNode } from "react";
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

type Props = { compte: Compte; bloque: boolean; ecoles: Ecole[] };

const liste =
  "h-10 w-full rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/** « Léa De La Tour » -> prénom « Léa », nom « De La Tour ». */
function separer(name: string) {
  const i = name.indexOf(" ");
  return i === -1 ? { prenom: name, nom: "" } : { prenom: name.slice(0, i), nom: name.slice(i + 1) };
}

function libelleRole(role: string) {
  return role === "FORMATEUR" ? "Formateur" : "Étudiant";
}

/** État et enregistrement de la modification, communs à la ligne et à la carte. */
function useEdition(compte: Compte) {
  const [edition, setEdition] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const depart = { ...separer(compte.name), username: compte.username, role: compte.role, ecoleId: compte.ecoleId ?? "" };
  const [valeurs, setValeurs] = useState(depart);

  return {
    edition,
    erreur,
    enCours,
    valeurs,
    ouvrir: () => setEdition(true),
    changer: <K extends keyof typeof depart>(cle: K, valeur: (typeof depart)[K]) => setValeurs((v) => ({ ...v, [cle]: valeur })),
    annuler: () => {
      setValeurs(depart);
      setErreur(null);
      setEdition(false);
    },
    enregistrer: () =>
      demarrer(async () => {
        const r = await modifierCompteAction({ id: compte.id, ...valeurs, role: valeurs.role as RoleCompte });
        if (r.ok) {
          setErreur(null);
          setEdition(false);
        } else {
          setErreur(r.erreur);
        }
      }),
  };
}

type Edition = ReturnType<typeof useEdition>;

/** Colonne « Connexion » : actif, ou bloqué après 5 mots de passe faux avec le bouton « Débloquer ». */
function Connexion({ compte, bloque }: { compte: Compte; bloque: boolean }) {
  if (!bloque) return <span className="text-sm text-muted-foreground">Actif</span>;
  return (
    <form action={debloquerCompteAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={compte.id} />
      <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-sm text-destructive">Bloqué</span>
      <Button type="submit" size="sm" variant="outline" aria-label={`Débloquer ${compte.name}`}>
        Débloquer
      </Button>
    </form>
  );
}

/** Un champ de la modification, avec son titre visible au-dessus. */
function Champ({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted-foreground">
      {titre}
      {children}
    </label>
  );
}

function ChampsEdition({ e, ecoles }: { e: Edition; ecoles: Ecole[] }) {
  return (
    <>
      <Champ titre="Prénom">
        <Input placeholder="Ex: Prénom" value={e.valeurs.prenom} onChange={(ev) => e.changer("prenom", ev.target.value)} className="h-10" />
      </Champ>
      <Champ titre="Nom">
        <Input placeholder="Ex: Nom" value={e.valeurs.nom} onChange={(ev) => e.changer("nom", ev.target.value)} className="h-10" />
      </Champ>
      <Champ titre="Identifiant">
        <Input
          placeholder="Ex: prenom.nom"
          value={e.valeurs.username}
          onChange={(ev) => e.changer("username", ev.target.value)}
          autoCapitalize="none"
          spellCheck={false}
          className="h-10 font-mono"
        />
      </Champ>
      <Champ titre="Rôle">
        <select value={e.valeurs.role} onChange={(ev) => e.changer("role", ev.target.value)} className={liste}>
          <option value="FORMATEUR">Formateur</option>
          <option value="ETUDIANT">Étudiant</option>
        </select>
      </Champ>
      <Champ titre="École">
        <select value={e.valeurs.ecoleId} onChange={(ev) => e.changer("ecoleId", ev.target.value)} className={liste}>
          {ecoles.map((ec) => (
            <option key={ec.id} value={ec.id}>
              {ec.name}
            </option>
          ))}
        </select>
      </Champ>
    </>
  );
}

function Boutons({ e }: { e: Edition }) {
  return (
    <>
      <Button size="sm" className="h-10 px-4" disabled={e.enCours} onClick={e.enregistrer}>
        {e.enCours ? "Enregistrement..." : "Enregistrer"}
      </Button>
      <Button size="sm" variant="ghost" className="h-10 px-4" disabled={e.enCours} onClick={e.annuler}>
        Annuler
      </Button>
    </>
  );
}

function Erreur({ texte }: { texte: string }) {
  return (
    <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-3 py-2 text-sm text-destructive">
      {texte}
    </p>
  );
}

function BoutonModifier({ compte, onClick }: { compte: Compte; onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" className="border-2 border-foreground" aria-label={`Modifier ${compte.name}`} onClick={onClick}>
      Modifier
    </Button>
  );
}

/** Ligne du tableau, pour les écrans larges. */
export function LigneCompte({ compte, bloque, ecoles }: Props) {
  const e = useEdition(compte);

  if (!e.edition) {
    return (
      <tr className="border-b border-border last:border-0">
        <td className="py-2.5 pr-4 font-semibold">{compte.name}</td>
        <td className="py-2.5 pr-4 font-mono text-sm">{compte.username}</td>
        <td className="py-2.5 pr-4">
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm">{libelleRole(compte.role)}</span>
        </td>
        <td className="py-2.5 pr-4 text-muted-foreground">{compte.ecole?.name ?? "-"}</td>
        <td className="py-2.5 pr-4">
          <Connexion compte={compte} bloque={bloque} />
        </td>
        <td className="py-2.5 text-right">
          <BoutonModifier compte={compte} onClick={e.ouvrir} />
        </td>
      </tr>
    );
  }

  // En édition, le formulaire prend toute la largeur du tableau : rien ne déborde.
  return (
    <tr className="border-b border-border bg-muted/60 last:border-0">
      <td colSpan={6} className="p-3">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          <ChampsEdition e={e} ecoles={ecoles} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Connexion compte={compte} bloque={bloque} />
          <div className="flex gap-2">
            <Boutons e={e} />
          </div>
        </div>
        {e.erreur && (
          <div className="mt-3">
            <Erreur texte={e.erreur} />
          </div>
        )}
      </td>
    </tr>
  );
}

/** Carte, pour le téléphone : tout est empilé, rien ne dépasse de l'écran. */
export function CarteCompte({ compte, bloque, ecoles }: Props) {
  const e = useEdition(compte);

  return (
    <li className={e.edition ? "flex flex-col gap-3 rounded-xl bg-muted/60 p-3" : "flex flex-col gap-2 border-b border-border py-3 last:border-0"}>
      {e.edition ? (
        <>
          <p className="font-semibold">Modifier {compte.name}</p>
          <ChampsEdition e={e} ecoles={ecoles} />
          <Connexion compte={compte} bloque={bloque} />
          <div className="flex gap-2">
            <Boutons e={e} />
          </div>
          {e.erreur && <Erreur texte={e.erreur} />}
        </>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold">{compte.name}</p>
              <p className="truncate font-mono text-sm">{compte.username}</p>
            </div>
            <BoutonModifier compte={compte} onClick={e.ouvrir} />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            <span className="rounded-full bg-muted px-2.5 py-0.5">{libelleRole(compte.role)}</span>
            <span className="text-muted-foreground">{compte.ecole?.name ?? "-"}</span>
            <Connexion compte={compte} bloque={bloque} />
          </div>
        </>
      )}
    </li>
  );
}
