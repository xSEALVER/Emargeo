import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { TEST_DATABASE_URL } from "../support/test-database";
import { createUser, TEST_PASSWORD } from "../support/users";

const db = new PrismaClient({ datasourceUrl: TEST_DATABASE_URL });
test.afterAll(() => db.$disconnect());

async function logIn(page: Page, username: string, password: string) {
  await page.getByLabel("Identifiant").fill(username);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test("EF-02 : sans connexion, une page renvoie vers /connexion et une route répond 401", async ({ page, request }) => {
  await page.goto("/etudiant/historique?mois=12");
  await expect(page).toHaveURL("/connexion?retour=%2Fetudiant%2Fhistorique%3Fmois%3D12");

  const response = await request.post("/api/presences");
  expect(response.status()).toBe(401);
  expect((await response.json()).erreur).toBe("NON_CONNECTE");
});

test("un mauvais mot de passe affiche une erreur", async ({ page }) => {
  const user = await createUser(db, "ETUDIANT");
  await page.goto("/connexion");
  await logIn(page, user.username, "mauvais");
  await expect(page.getByText("Identifiant ou mot de passe incorrect.")).toBeVisible();
});

test("EF-03 : chacun arrive dans son espace et ne peut pas ouvrir les autres", async ({ page }) => {
  const admin = await createUser(db, "SUPER_ADMIN");
  await page.goto("/");
  await logIn(page, admin.username, TEST_PASSWORD);
  await expect(page).toHaveURL("/admin");
  await page.goto("/etudiant");
  await expect(page).toHaveURL("/admin");

  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL("/connexion");
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/connexion/);

  const etudiant = await createUser(db, "ETUDIANT");
  await logIn(page, etudiant.username, TEST_PASSWORD);
  await expect(page).toHaveURL("/etudiant");
});

test("EF-41 : on reste connecté tant que le site est ouvert, 15 minutes après l'avoir quitté sinon", async ({ page, context }) => {
  const name = "authjs.session-token";
  const user = await createUser(db, "ETUDIANT");
  const connect = async (maxAge: number) => {
    const value = await encode({ token: { sub: user.id }, secret: "secret-de-test", salt: name, maxAge });
    await context.addCookies([{ name, value, url: "http://localhost:3100" }]);
  };
  const minutesLeft = async () => {
    const cookie = (await context.cookies()).find((c) => c.name === name);
    return ((cookie?.expires ?? 0) - Date.now() / 1000) / 60;
  };

  // Connexion presque expirée : la page ouverte la prolonge toute seule, sans clic.
  await page.clock.install();
  await connect(5 * 60);
  await page.goto("/etudiant");
  await expect(page.getByText("Bonjour")).toBeVisible();
  await connect(5 * 60);
  const renewal = page.waitForResponse("**/api/auth/session");
  await page.clock.runFor(61_000);
  await renewal;
  await expect.poll(minutesLeft).toBeGreaterThan(14);
  expect(await minutesLeft()).toBeLessThanOrEqual(15);

  // Connexion expirée : il faut se reconnecter.
  await connect(-60);
  await page.goto("/etudiant");
  await expect(page).toHaveURL(/\/connexion/);
});

test("EF-60 : le mot de passe temporaire doit être changé, puis on revient à la page demandée", async ({ page }) => {
  const user = await createUser(db, "ETUDIANT", { mustChangePassword: true });
  await page.goto("/etudiant?depuis=qr");
  await logIn(page, user.username, TEST_PASSWORD);
  await expect(page.getByRole("heading", { name: "Choisis ton mot de passe" })).toBeVisible();

  await page.goto("/etudiant");
  await expect(page).toHaveURL(/\/mot-de-passe/);
  await page.goto("/mot-de-passe?retour=%2Fetudiant%3Fdepuis%3Dqr");

  const submit = async (password: string, confirmation: string) => {
    await page.getByLabel("Nouveau mot de passe").fill(password);
    await page.getByLabel("Confirme le mot de passe").fill(confirmation);
    await page.getByRole("button", { name: "Enregistrer" }).click();
  };
  await submit("Nouveau-2026", "Different-2026");
  await expect(page.getByText("Les deux mots de passe sont différents.")).toBeVisible();
  await submit(TEST_PASSWORD, TEST_PASSWORD);
  await expect(page.getByText("Choisis un mot de passe différent")).toBeVisible();
  await submit("Nouveau-2026", "Nouveau-2026");
  await expect(page).toHaveURL("/etudiant?depuis=qr");
});
