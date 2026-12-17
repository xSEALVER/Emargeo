import { randomUUID } from "node:crypto";
import type { PrismaClient, Role } from "@prisma/client";
import { hashPassword } from "@/lib/password";

export const TEST_PASSWORD = "Temporaire-1";
// Calculé une seule fois : le hachage est volontairement lent.
const testPasswordHash = hashPassword(TEST_PASSWORD);

/** Crée un utilisateur au nom unique, pour que les tests ne se gênent pas. */
export async function createUser(
  db: PrismaClient,
  role: Role,
  options: { mustChangePassword?: boolean; ecoleId?: string } = {},
) {
  const username = `test.${randomUUID()}`;
  return db.user.create({
    data: {
      username,
      email: `${username}@example.test`,
      name: "Léa Martin",
      role,
      passwordHash: await testPasswordHash,
      ...options,
    },
  });
}
