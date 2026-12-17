import { CredentialsSignin } from "next-auth";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { CONNEXION_ESSAIS_MAX } from "@/lib/rules/durees";

// Comparé quand l'identifiant n'existe pas : la réponse prend le même temps,
// on ne peut donc pas deviner quels identifiants existent.
const UNKNOWN_USER_HASH = "$2b$10$6LpDnrjOX1wr6Q5Enh0JEOjd5/y1GLXsZjPr4oL07ZU65E.aHTipm";

/** Code de l'erreur levée quand le compte est bloqué, lu par la page de connexion. */
export const CODE_COMPTE_BLOQUE = "compte_bloque";

/** Compte bloqué après 5 mots de passe faux d'affilée (proposé). Seul un admin le débloque. */
export class CompteBloque extends CredentialsSignin {
  code = CODE_COMPTE_BLOQUE;
}

export function normalizeLogin(username: string): string {
  return username.trim().toLowerCase();
}

/**
 * L'utilisateur si l'identifiant et le mot de passe sont bons, sinon null.
 * Lève CompteBloque si le compte est bloqué, même avec le bon mot de passe.
 */
export async function checkCredentials(username: unknown, password: unknown) {
  if (typeof username !== "string" || typeof password !== "string") return null;
  const user = await db.user.findUnique({
    where: { username: normalizeLogin(username) },
    select: { id: true, passwordHash: true, failedLogins: true },
  });
  const valid = await verifyPassword(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
  if (!user) return null;
  if (user.failedLogins >= CONNEXION_ESSAIS_MAX) throw new CompteBloque();

  if (valid) {
    // Remise à zéro, sauf si le compte vient d'être bloqué par des essais en même temps.
    const { count } = await db.user.updateMany({
      where: { id: user.id, failedLogins: { lt: CONNEXION_ESSAIS_MAX } },
      data: { failedLogins: 0 },
    });
    if (count === 0) throw new CompteBloque();
    return { id: user.id };
  }

  // Incrément atomique : des essais simultanés sont tous comptés.
  const { failedLogins } = await db.user.update({
    where: { id: user.id },
    data: { failedLogins: { increment: 1 } },
    select: { failedLogins: true },
  });
  if (failedLogins >= CONNEXION_ESSAIS_MAX) throw new CompteBloque();
  return null;
}
