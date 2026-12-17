import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { creerSeance } from "../support/seance";
import { TEST_DATABASE_URL } from "../support/test-database";
import { TEST_PASSWORD } from "../support/users";

const db = new PrismaClient({ datasourceUrl: TEST_DATABASE_URL });
test.afterAll(() => db.$disconnect());

async function connecter(page: Page, username: string) {
  await page.goto("/connexion");
  await page.getByLabel("Identifiant").fill(username);
  await page.getByLabel("Mot de passe").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL("/formateur");
}

/** « HH:MM » à Paris, décalé de quelques minutes. */
function heureParis(decalageMinutes: number): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(Date.now() + decalageMinutes * 60_000));
}

test("EF-10 : le formateur crée sa séance du jour, puis l'écran projeté s'ouvre", async ({ page }) => {
  const { formateur, seance } = await creerSeance(db, new Date(Date.now() + 86_400_000));
  const matiere = await db.matiere.findUniqueOrThrow({ where: { id: seance.matiereId } });
  await connecter(page, formateur.username);

  await page.getByRole("link", { name: "+ Nouvelle séance" }).click();
  await expect(page.getByRole("heading", { name: "Nouvelle séance" })).toBeVisible();
  await page.getByLabel("Titre").fill("Atelier aquarelle");
  await page.getByLabel("Classe").selectOption({ label: "B3" });
  await page.getByLabel("Matière").selectOption({ label: matiere.name });
  // Fin avant le début : refusé, la saisie est gardée.
  await page.getByLabel("Début").fill(heureParis(0));
  await page.getByLabel("Fin").fill(heureParis(-30));
  await page.getByRole("button", { name: "Créer et projeter" }).click();
  await expect(page.getByText("La fin doit être après le début.")).toBeVisible();
  await expect(page.getByLabel("Titre")).toHaveValue("Atelier aquarelle");

  await page.getByLabel("Fin").fill(heureParis(60));
  await page.getByRole("button", { name: "Créer et projeter" }).click();
  await expect(page).toHaveURL(/\/formateur\/seances\/test-.+-b3-dessin-.+/);
  await expect(page.getByRole("heading", { name: "Atelier aquarelle" })).toBeVisible();
  await expect(page.getByRole("img", { name: "QR code de la séance" })).toBeVisible();
});

test("EF-44 : le formateur arrive sur ses séances et ouvre l'écran projeté d'un clic", async ({ page }) => {
  const { formateur, seance } = await creerSeance(db, new Date(Date.now() - 60_000));
  await connecter(page, formateur.username);

  await expect(page.getByRole("heading", { name: "Mes séances" })).toBeVisible();
  const aujourdhui = page.getByRole("region", { name: "Aujourd'hui" });
  await expect(aujourdhui.getByText("Signatures ouvertes")).toBeVisible();

  await aujourdhui.getByRole("link", { name: /Croquis/ }).click();
  await expect(page).toHaveURL(`/formateur/seances/${seance.id}`);
  await expect(page.getByRole("img", { name: "QR code de la séance" })).toBeVisible();
});
