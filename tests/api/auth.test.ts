import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { checkCredentials } from "@/lib/auth/credentials";
import { findOwnedSession, isEnrolled } from "@/lib/auth/seances";
import { db } from "@/lib/db";
import { createUser, TEST_PASSWORD } from "../support/users";

test("EF-41 : accepte le bon mot de passe, sans tenir compte des majuscules de l'identifiant", async () => {
  const user = await createUser(db, "ETUDIANT");
  expect(await checkCredentials(` ${user.username.toUpperCase()} `, TEST_PASSWORD)).toEqual({ id: user.id });
});

test("refuse un mauvais mot de passe, un inconnu, l'e-mail et des données invalides", async () => {
  const user = await createUser(db, "ETUDIANT");
  expect(await checkCredentials(user.username, "mauvais")).toBeNull();
  expect(await checkCredentials("inconnu.total", TEST_PASSWORD)).toBeNull();
  expect(await checkCredentials(user.email, TEST_PASSWORD)).toBeNull();
  expect(await checkCredentials({ contains: "" }, TEST_PASSWORD)).toBeNull();
});

test("EF-43, EF-44 : inscription à la classe et propriété de la séance", async () => {
  const id = randomUUID();
  const ecole = await db.ecole.create({ data: { name: `École ${id}` } });
  const [proprietaire, autre] = await Promise.all([
    createUser(db, "FORMATEUR", { ecoleId: ecole.id }),
    createUser(db, "FORMATEUR", { ecoleId: ecole.id }),
  ]);
  const [inscrit, nonInscrit] = await Promise.all([
    createUser(db, "ETUDIANT", { ecoleId: ecole.id }),
    createUser(db, "ETUDIANT", { ecoleId: ecole.id }),
  ]);
  const classe = await db.classe.create({
    data: { name: "B3", ecoleId: ecole.id, inscriptions: { create: { studentId: inscrit.id } } },
  });
  const matiere = await db.matiere.create({ data: { name: `Matière ${id}` } });
  const seance = await db.session.create({
    data: {
      title: "Docker",
      startsAt: new Date("2026-12-17T08:00:00Z"),
      endsAt: new Date("2026-12-17T12:00:00Z"),
      matiereId: matiere.id,
      classeId: classe.id,
      ecoleId: ecole.id,
      formateurId: proprietaire.id,
    },
  });

  expect((await findOwnedSession(seance.id, proprietaire.id))?.id).toBe(seance.id);
  expect(await findOwnedSession(seance.id, autre.id)).toBeNull();
  expect(await isEnrolled(seance.id, inscrit.id)).toBe(true);
  expect(await isEnrolled(seance.id, nonInscrit.id)).toBe(false);
  expect(await isEnrolled("inconnue", inscrit.id)).toBe(false);
});
