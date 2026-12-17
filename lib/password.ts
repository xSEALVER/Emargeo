import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";

export const PASSWORD_MIN_LENGTH = 8;
// bcrypt ignore tout ce qui dépasse 72 octets.
const PASSWORD_MAX_BYTES = 72;

// Sans 0/O, 1/l/I : le mot de passe temporaire est recopié à la main.
const READABLE = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Mot de passe temporaire, à afficher une seule fois (EF-48). */
export function generateTemporaryPassword(): string {
  return Array.from({ length: 12 }, () => READABLE[randomInt(READABLE.length)]).join("");
}

/** Contrôle un mot de passe choisi par l'utilisateur (EF-41). Renvoie le message d'erreur, ou null si le mot de passe convient. */
export function passwordProblem(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }
  if (!/[^\p{L}\p{N}\s]/u.test(password)) {
    return "Le mot de passe doit contenir au moins un caractère spécial (par exemple ! ? - @).";
  }
  if (Buffer.byteLength(password) > PASSWORD_MAX_BYTES) return "Le mot de passe est trop long.";
  return null;
}
