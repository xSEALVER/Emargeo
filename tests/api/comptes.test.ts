import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { creerCompte, modifierCompte } from "@/lib/services/comptes";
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

async function compte(role: "FORMATEUR" | "ETUDIANT", ecoleId: string) {
  const nom = `Modif${randomUUID().slice(0, 8)}`;
  const cree = await creerCompte({ role, prenom: "Léa", nom, email: `${randomUUID()}@example.test`, ecoleId });
  return db.user.findUniqueOrThrow({ where: { username: cree.username } });
}

test("EF-51 : modifie le nom, l'identifiant, le rôle et l'école d'un compte encore sans données", async () => {
  const [paris, lyon] = await Promise.all([nouvelleEcole(), nouvelleEcole()]);
  const u = await compte("ETUDIANT", paris.id);
  const username = `lea.nouveau-${randomUUID().slice(0, 8)}`;

  await modifierCompte({ id: u.id, prenom: "Léa", nom: "Nouveau", username: ` ${username.toUpperCase()} `, role: "FORMATEUR", ecoleId: lyon.id });

  expect(await db.user.findUniqueOrThrow({ where: { id: u.id } })).toMatchObject({
    name: "Léa Nouveau",
    username,
    role: "FORMATEUR",
    ecoleId: lyon.id,
  });
});

test("refuse un identifiant mal formé ou déjà pris", async () => {
  const ecole = await nouvelleEcole();
  const [a, b] = await Promise.all([compte("ETUDIANT", ecole.id), compte("ETUDIANT", ecole.id)]);
  const base = { id: a.id, prenom: "Léa", nom: "Martin", role: "ETUDIANT" as const, ecoleId: ecole.id };

  await expect(modifierCompte({ ...base, username: "sans-point" })).rejects.toMatchObject({ code: "IDENTIFIANT_INVALIDE" });
  await expect(modifierCompte({ ...base, username: "léa.martin" })).rejects.toMatchObject({ code: "IDENTIFIANT_INVALIDE" });
  await expect(modifierCompte({ ...base, username: b.username })).rejects.toMatchObject({ code: "IDENTIFIANT_PRIS" });
});

test("refuse de changer le rôle ou l'école d'un formateur qui a des séances, ou d'un étudiant inscrit", async () => {
  const [paris, lyon] = await Promise.all([nouvelleEcole(), nouvelleEcole()]);
  const formateur = await compte("FORMATEUR", paris.id);
  const etudiant = await compte("ETUDIANT", paris.id);
  const classe = await db.classe.create({
    data: { name: "B1", ecoleId: paris.id, inscriptions: { create: { studentId: etudiant.id } } },
  });
  const matiere = await db.matiere.create({ data: { name: `Matière ${randomUUID()}` } });
  await db.session.create({
    data: {
      title: "Dessin",
      startsAt: new Date("2026-12-17T08:00:00Z"),
      endsAt: new Date("2026-12-17T12:00:00Z"),
      matiereId: matiere.id,
      classeId: classe.id,
      ecoleId: paris.id,
      formateurId: formateur.id,
    },
  });
  const pareil = (u: typeof formateur) => ({ id: u.id, prenom: "Léa", nom: "Martin", username: u.username, role: u.role as "FORMATEUR" | "ETUDIANT", ecoleId: paris.id });

  await expect(modifierCompte({ ...pareil(formateur), role: "ETUDIANT" })).rejects.toMatchObject({ code: "COMPTE_UTILISE" });
  await expect(modifierCompte({ ...pareil(formateur), ecoleId: lyon.id })).rejects.toMatchObject({ code: "COMPTE_UTILISE" });
  await expect(modifierCompte({ ...pareil(etudiant), ecoleId: lyon.id })).rejects.toMatchObject({ code: "COMPTE_UTILISE" });

  // Le nom et l'identifiant restent modifiables.
  await modifierCompte({ ...pareil(etudiant), nom: "Renommée" });
  expect((await db.user.findUniqueOrThrow({ where: { id: etudiant.id } })).name).toBe("Léa Renommée");
});
