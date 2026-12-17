import { PrismaClient } from "@prisma/client";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { encode } from "next-auth/jwt";
import { createToken } from "@/lib/qr-token";
import { currentCode } from "@/lib/session-code";
import { creerSeance, marquer } from "../support/seance";
import { TEST_DATABASE_URL, TEST_QR_SECRET } from "../support/test-database";

// La caméra est difficile à simuler : on ouvre directement l'adresse contenue dans le QR code.
process.env.QR_SECRET = TEST_QR_SECRET;
const db = new PrismaClient({ datasourceUrl: TEST_DATABASE_URL });
test.afterAll(() => db.$disconnect());

async function connecter(context: BrowserContext, userId: string) {
  const name = "authjs.session-token";
  const value = await encode({ token: { sub: userId }, secret: "secret-de-test", salt: name, maxAge: 15 * 60 });
  await context.addCookies([{ name, value, url: "http://localhost:3100" }]);
}

/** Séance commencée il y a une minute, élève connecté et marqué présent. */
async function preparer(context: BrowserContext) {
  const monde = await creerSeance(db, new Date(Date.now() - 60_000));
  await marquer(db, monde.seance.id, monde.eleve.id, true);
  await connecter(context, monde.eleve.id);
  return monde;
}

async function dessiner(page: Page) {
  const zone = page.getByLabel("Zone de signature : dessine ta signature d'artiste");
  const box = (await zone.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.15, box.y + box.height * 0.6);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(box.x + box.width * (0.15 + i * 0.05), box.y + box.height * (0.6 - Math.sin(i / 2) * 0.25));
  }
  await page.mouse.up();
}

test("EF-20 à EF-27, EF-62 : mauvais code, bon code, écran vert, signature d'artiste, message de fin", async ({
  page,
  context,
}) => {
  const { seance, eleve } = await preparer(context);
  await page.goto(`/etudiant/seances/${seance.id}/code?token=${createToken(seance.id)}`);

  const champ = page.getByLabel("Tape le code à 6 chiffres affiché sous le QR code.");
  const bon = currentCode(seance.id, new Date()).code;
  await champ.fill(String((Number(bon) + 500_000) % 1_000_000).padStart(6, "0"));
  await expect(page.getByText("Ce code n'est pas le bon. Vérifie au tableau, ou va voir ton formateur.")).toBeVisible();

  await champ.fill(currentCode(seance.id, new Date()).code);
  await expect(page.getByText("Bon code !")).toBeVisible();
  await expect(page).toHaveURL(`/etudiant/seances/${seance.id}/signature`);

  // Zone vide : refusée à l'écran (EF-27).
  await page.getByRole("button", { name: "Envoyer ma signature" }).click();
  await expect(page.getByText("Ta signature est vide. Dessine-la avant d'envoyer.")).toBeVisible();

  // Couleur choisie, un trait, retour arrière, puis un nouveau trait (EF-66).
  await page.getByRole("button", { name: "Bleu" }).click();
  await expect(page.getByRole("button", { name: "Bleu" })).toHaveAttribute("aria-pressed", "true");
  await dessiner(page);
  await page.getByRole("button", { name: "Annuler le dernier trait" }).click();
  await expect(page.getByRole("button", { name: "Annuler le dernier trait" })).toBeDisabled();
  await dessiner(page);

  await page.getByRole("button", { name: "Envoyer ma signature" }).click();
  await expect(page.getByText("Ta présence est enregistrée. Tu peux suivre ton cours.")).toBeVisible();

  const presence = await db.presence.findUniqueOrThrow({
    where: { sessionId_studentId: { sessionId: seance.id, studentId: eleve.id } },
  });
  expect(presence.signature).toMatch(/^data:image\/png;base64,/);
  expect(presence.reused).toBe(false);
});

test("EF-29, EF-24 : QR code d'une autre séance, page de signature sans code accepté", async ({ page, context }) => {
  const { seance, nouvelleSeance } = await preparer(context);
  const autre = await nouvelleSeance();
  await page.goto(`/etudiant/seances/${seance.id}/code?token=${createToken(autre.id)}`);
  await expect(page.getByText("Ce QR code n'est pas celui de cette séance.")).toBeVisible();

  // Sans code accepté, la page de signature est fermée (EF-24).
  await page.goto(`/etudiant/seances/${seance.id}/signature`);
  await expect(page.getByText("Les 3 minutes pour signer sont passées.")).toBeVisible();
});
