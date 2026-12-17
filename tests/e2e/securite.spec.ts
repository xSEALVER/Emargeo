import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";
import { TEST_DATABASE_URL } from "../support/test-database";
import { createUser, TEST_PASSWORD } from "../support/users";

const db = new PrismaClient({ datasourceUrl: TEST_DATABASE_URL });
test.afterAll(() => db.$disconnect());

test("en-têtes de sécurité sur les pages", async ({ request }) => {
  const r = await request.get("/connexion");
  const h = r.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("same-origin");
  expect(h["permissions-policy"]).toContain("camera=(self)");
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("après 5 mots de passe faux, le compte est bloqué et il faut contacter un administrateur", async ({ page }) => {
  const user = await createUser(db, "ETUDIANT");
  await page.goto("/connexion");
  const essayer = async (password: string) => {
    await page.getByLabel("Identifiant").fill(user.username);
    await page.getByLabel("Mot de passe").fill(password);
    await page.getByRole("button", { name: "Se connecter" }).click();
    // Après la réponse, React vide le formulaire : attendre, sinon l'essai suivant serait effacé.
    await expect(page.getByRole("button", { name: "Se connecter" })).toBeEnabled();
    await expect(page.getByLabel("Mot de passe")).toHaveValue("");
  };

  const essaisRates = async () => (await db.user.findUniqueOrThrow({ where: { id: user.id } })).failedLogins;
  for (let i = 0; i < 4; i++) {
    await essayer(`mauvais-${i}`);
    // Le message reste affiché d'un essai à l'autre : on attend que l'essai soit compté.
    await expect.poll(essaisRates).toBe(i + 1);
    await expect(page.getByText("Identifiant ou mot de passe incorrect.")).toBeVisible();
  }
  await essayer("mauvais-4");
  await expect(page.getByText("Contacte un administrateur pour le débloquer.")).toBeVisible();

  await essayer(TEST_PASSWORD);
  await expect(page.getByText("Ton compte est bloqué")).toBeVisible();
  await expect(page).toHaveURL(/\/connexion/);
});
