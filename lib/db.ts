import { PrismaClient } from "@prisma/client";

// En développement, Next.js recharge les modules : on garde le même client
// pour ne pas ouvrir une nouvelle connexion à chaque modification.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
