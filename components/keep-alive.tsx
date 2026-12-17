"use client";

import { useEffect } from "react";
import { KEEP_ALIVE_MS } from "@/lib/auth/duree";

/**
 * Prolonge la connexion tant qu'une page est ouverte, même sans clic : un formateur
 * peut projeter le QR code longtemps. Site fermé ou téléphone verrouillé, plus rien
 * n'est envoyé et la connexion expire d'elle-même.
 */
export function KeepAlive() {
  useEffect(() => {
    const timer = setInterval(() => {
      // Cette route d'Auth.js renouvelle le cookie. Hors ligne, on réessaiera au tour suivant.
      fetch("/api/auth/session").catch(() => {});
    }, KEEP_ALIVE_MS);
    return () => clearInterval(timer);
  }, []);
  return null;
}
