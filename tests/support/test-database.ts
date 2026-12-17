import { execSync } from "node:child_process";

// Base séparée : les tests ne touchent jamais aux données de développement.
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://emargeo:emargeo@localhost:5432/emargeo_test";

/** Secret HMAC des tests (QR code et code à 6 chiffres), partagé avec l'application lancée par Playwright. */
export const TEST_QR_SECRET = "secret-de-test-assez-long-pour-hmac-0123456789";

/** Crée la base de test si besoin et l'aligne sur prisma/schema.prisma. */
export function prepareTestDatabase() {
  if (!new URL(TEST_DATABASE_URL).pathname.endsWith("_test")) {
    throw new Error("Le nom de la base de test doit finir par _test.");
  }
  execSync("npx prisma db push --skip-generate --accept-data-loss", {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
}
