"use client";

// Écran projeté d'une séance : liste d'appel à gauche, QR code et code à droite (EF-11, EF-12, EF-58).
// Chaque glissement est affiché tout de suite, puis enregistré par une Server Action.
import { useState, type ReactNode } from "react";
import { finirAppel, marquerEleve, tousPresents, type Resultat } from "@/app/formateur/seances/[sessionId]/actions";
import type { LigneAppel } from "@/lib/services/presences";
import { prenom } from "@/lib/rules/camarades";
import { Camarades } from "./camarades/Camarades";
import { CodeProjete } from "./CodeProjete";
import { ListeAppel } from "./ListeAppel";

export function EcranSeance({
  sessionId,
  listeInitiale,
  modifiable,
  qr,
}: {
  sessionId: string;
  listeInitiale: LigneAppel[];
  modifiable: boolean;
  qr: ReactNode;
}) {
  const [liste, setListe] = useState(listeInitiale);
  // Glissements pas encore confirmés par le serveur, pour ne pas faire clignoter
  // un interrupteur quand la réponse d'un autre glissement arrive avant la sienne.
  const [enAttente, setEnAttente] = useState<Record<string, boolean>>({});
  const [erreur, setErreur] = useState<string | null>(null);
  // Appel déjà terminé (rechargement de la page) : le code s'affiche directement.
  const [codeAffiche, setCodeAffiche] = useState(
    listeInitiale.length > 0 && listeInitiale.every((l) => l.present !== null),
  );

  const affichee = liste.map((l) => (l.studentId in enAttente ? { ...l, present: enAttente[l.studentId] } : l));
  const auMoinsUnPresent = affichee.some((l) => l.present === true);
  const camarades = affichee
    .filter((l) => l.present === true && l.camarade !== "") // pas d'image : pas de camarade
    .map((l) => ({ id: l.studentId, prenom: prenom(l.name), image: l.camarade }));

  function appliquer(r: Resultat) {
    if (r.ok) {
      setListe(r.liste);
      setErreur(null);
    } else {
      setErreur(r.message);
    }
  }

  async function onMarquer(studentId: string, present: boolean) {
    setEnAttente((p) => ({ ...p, [studentId]: present }));
    const r = await marquerEleve(sessionId, studentId, present);
    setEnAttente((p) => {
      const reste = { ...p };
      delete reste[studentId];
      return reste;
    });
    appliquer(r);
  }

  async function onTousPresents() {
    setEnAttente(Object.fromEntries(liste.map((l) => [l.studentId, true])));
    const r = await tousPresents(sessionId);
    setEnAttente({});
    appliquer(r);
  }

  async function onAfficherCode() {
    const r = await finirAppel(sessionId);
    appliquer(r);
    if (r.ok) setCodeAffiche(true);
  }

  return (
    // minmax(0, …) : une colonne ne s'élargit jamais au-delà de l'écran à cause de son contenu.
    <div className="grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] items-start gap-6 sm:gap-8 lg:grid-cols-[minmax(20rem,28rem)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <ListeAppel liste={affichee} modifiable={modifiable} onMarquer={onMarquer} onTousPresents={onTousPresents} />
        {erreur && (
          <p role="alert" className="rounded-xl border-2 border-destructive bg-card px-4 py-3 text-base text-destructive">
            {erreur}
          </p>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-[min(62vh,34rem)] flex-col items-center gap-6">
        {qr}
        <CodeProjete
          sessionId={sessionId}
          affiche={codeAffiche}
          peutAfficher={modifiable && auMoinsUnPresent}
          onAfficher={onAfficherCode}
        />
      </div>

      <Camarades camarades={camarades} />
    </div>
  );
}
