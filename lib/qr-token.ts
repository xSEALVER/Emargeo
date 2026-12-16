// Jeton du QR code (EF-11, EQ-09). Rien n'est stocké : n'importe quelle instance le recalcule.
// Le jeton est identique pendant toute la séance et ne vaut que pour cette séance.
// L'ouverture des signatures est contrôlée à part, par la route (contrat, section 4).
import { egal, hmac } from "./hmac";

/** Jeton de la séance, à mettre dans l'URL du QR code (contrat, section 3). */
export function createToken(sessionId: string): string {
  return hmac("qr-token", sessionId).subarray(0, 16).toString("base64url");
}

/** Vrai si `token` est bien le jeton de cette séance. */
export function verifyToken(sessionId: string, token: string): boolean {
  if (typeof token !== "string" || token.length === 0) return false;
  return egal(token, createToken(sessionId));
}
