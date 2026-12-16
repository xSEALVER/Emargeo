// Code à 6 chiffres (EF-12, EQ-09). Rien n'est stocké : n'importe quelle instance le recalcule.
// Il change toutes les 35 s, et le précédent reste accepté pendant 10 s.
// L'heure est un paramètre, pour tester sans attendre.
import { egal, hmac } from "./hmac";
import { CODE_PERIODE_MS, CODE_TOLERANCE_MS } from "./rules/durees";

function periode(now: Date): number {
  return Math.floor(now.getTime() / CODE_PERIODE_MS);
}

function codeDeLaPeriode(sessionId: string, p: number): string {
  const n = hmac("session-code", sessionId, String(p)).readUInt32BE(0) % 1_000_000;
  return n.toString().padStart(6, "0");
}

/** Code à afficher maintenant, et l'heure à laquelle il change (`expireLe` du flux SSE). */
export function currentCode(sessionId: string, now: Date): { code: string; expireLe: Date } {
  const p = periode(now);
  return { code: codeDeLaPeriode(sessionId, p), expireLe: new Date((p + 1) * CODE_PERIODE_MS) };
}

/** Vrai si `code` est le code en cours, ou le précédent depuis moins de 10 s. */
export function verifyCode(sessionId: string, code: string, now: Date): boolean {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return false;

  const p = periode(now);
  // Pas de court-circuit : les deux comparaisons sont toujours faites.
  const actuel = egal(code, codeDeLaPeriode(sessionId, p));
  const dansTolerance = now.getTime() - p * CODE_PERIODE_MS < CODE_TOLERANCE_MS;
  const precedent = egal(code, codeDeLaPeriode(sessionId, p - 1));
  return actuel || (dansTolerance && precedent);
}
