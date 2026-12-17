import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

// Comparé quand l'identifiant n'existe pas : la réponse prend le même temps,
// on ne peut donc pas deviner quels identifiants existent.
const UNKNOWN_USER_HASH = "$2b$10$6LpDnrjOX1wr6Q5Enh0JEOjd5/y1GLXsZjPr4oL07ZU65E.aHTipm";

export function normalizeLogin(username: string): string {
  return username.trim().toLowerCase();
}

export async function checkCredentials(username: unknown, password: unknown) {
  if (typeof username !== "string" || typeof password !== "string") return null;
  const user = await db.user.findUnique({
    where: { username: normalizeLogin(username) },
    select: { id: true, passwordHash: true },
  });
  const valid = await verifyPassword(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
  return user && valid ? { id: user.id } : null;
}
