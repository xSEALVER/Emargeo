import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { creerCompte } from "@/lib/services/comptes";
import { creerEcole } from "@/lib/services/ecoles";

async function nouvelleEcole() {
  return db.ecole.create({ data: { name: `École ${randomUUID()}` } });
}

test("EF-40, EF-48, EF-51 : crée un formateur rattaché à son école, avec un mot de passe temporaire", async () => {
  const ecole = await nouvelleEcole();
  const nom = `Test${randomUUID().slice(0, 8)}`;
  const compte = await creerCompte({
    role: "FORMATEUR",
    prenom: " Élodie ",
    nom,
    email: `${randomUUID()}@Example.test`,
    ecoleId: ecole.id,
  });

  expect(compte.username).toBe(`elodie.${nom.toLowerCase()}`);
  const enBase = await db.user.findUniqueOrThrow({ where: { username: compte.username } });
  expect(enBase).toMatchObject({ role: "FORMATEUR", ecoleId: ecole.id, mustChangePassword: true, name: `Élodie ${nom}` });
  expect(enBase.passwordHash).not.toBe(compte.motDePasse);
  expect(await verifyPassword(compte.motDePasse, enBase.passwordHash)).toBe(true);
});

test("EF-40 : un homonyme reçoit un numéro", async () => {
  const ecole = await nouvelleEcole();
  const nom = `Homonyme${randomUUID().slice(0, 8)}`;
  const donnees = { role: "ETUDIANT" as const, prenom: "Marie", nom, ecoleId: ecole.id };
  const premier = await creerCompte({ ...donnees, email: `${randomUUID()}@example.test` });
  const second = await creerCompte({ ...donnees, email: `${randomUUID()}@example.test` });
  expect(second.username).toBe(`${premier.username}2`);
});

test("refuse un e-mail déjà pris, une école inconnue et un rôle interdit", async () => {
  const ecole = await nouvelleEcole();
  const email = `${randomUUID()}@example.test`;
  const base = { role: "ETUDIANT" as const, prenom: "Léa", nom: "Martin", email, ecoleId: ecole.id };
  await creerCompte(base);

  await expect(creerCompte(base)).rejects.toMatchObject({ code: "EMAIL_PRIS" });
  await expect(creerCompte({ ...base, email: `${randomUUID()}@example.test`, ecoleId: "inconnue" })).rejects.toThrow(
    "Choisis l'école du compte.",
  );
  await expect(
    creerCompte({ ...base, role: "SUPER_ADMIN" as never, email: `${randomUUID()}@example.test` }),
  ).rejects.toThrow("Choisis le type de compte");
});

test("EF-30 : ajoute une école et refuse un doublon, même avec d'autres majuscules", async () => {
  const nom = `Lyon ${randomUUID()}`;
  const ecole = await creerEcole(`  ${nom}  `);
  expect(ecole.name).toBe(nom);
  await expect(creerEcole(nom.toUpperCase())).rejects.toMatchObject({ code: "ECOLE_EXISTE" });
  await expect(creerEcole("   ")).rejects.toMatchObject({ code: "CHAMP_MANQUANT" });
});
