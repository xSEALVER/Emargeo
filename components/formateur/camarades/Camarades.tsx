"use client";

// La bande des camarades en bas de l'écran projeté (EF-71) : un personnage par élève présent.
// Décorative : elle ne capte ni clic ni focus, et les lecteurs d'écran l'ignorent.
import { useSyncExternalStore } from "react";
import { Camarade } from "./Camarade";

export type CamaradeAffiche = { id: string; prenom: string; image: string };

const requete = "(prefers-reduced-motion: reduce)";

function sAbonner(changement: () => void) {
  const mq = window.matchMedia(requete);
  mq.addEventListener("change", changement);
  return () => mq.removeEventListener("change", changement);
}

export function Camarades({ camarades }: { camarades: CamaradeAffiche[] }) {
  const reduireAnimations = useSyncExternalStore(
    sAbonner,
    () => window.matchMedia(requete).matches,
    () => false,
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-36 overflow-hidden">
      {camarades.map((c, i) => (
        <Camarade
          key={c.id}
          prenom={c.prenom}
          image={c.image}
          immobile={reduireAnimations}
          xRepos={camarades.length > 1 ? i / (camarades.length - 1) : 0.5}
        />
      ))}
    </div>
  );
}
