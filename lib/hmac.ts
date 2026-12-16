// Calcul HMAC commun au jeton du QR code et au code à 6 chiffres (EQ-09).
// Ne jamais importer depuis un composant client : QR_SECRET n'existe que sur le serveur.
import { createHmac, timingSafeEqual } from "node:crypto";

const LONGUEUR_MIN = 32;

function secret(): string {
  const s = process.env.QR_SECRET;
  if (!s || s.length < LONGUEUR_MIN) {
    throw new Error(
      `QR_SECRET manquant ou trop court (${LONGUEUR_MIN} caractères minimum). Voir .env.example.`,
    );
  }
  return s;
}

/**
 * HMAC-SHA256 de `parts`, séparé par usage : le jeton et le code utilisent
 * chacun leur propre `usage`, donc l'un ne révèle pas l'autre.
 */
export function hmac(usage: string, ...parts: string[]): Buffer {
  return createHmac("sha256", secret())
    .update(JSON.stringify([usage, ...parts]))
    .digest();
}

/** Comparaison à temps constant de deux textes. */
export function egal(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}
