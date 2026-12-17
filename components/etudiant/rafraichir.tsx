"use client";

// Recharge les données de la page à intervalle régulier, pour allumer ou éteindre
// le liseré sans que l'étudiant ait à recharger. Seulement quand l'onglet est visible.
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function Rafraichir({ secondes }: { secondes: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, secondes * 1000);
    return () => clearInterval(id);
  }, [router, secondes]);

  return null;
}
