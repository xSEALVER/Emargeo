import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import { createUser } from "./users";

export { TEST_QR_SECRET } from "./test-database";

/**
 * Une école, un formateur, une classe de deux élèves inscrits, un élève d'une autre classe,
 * et une séance qui commence à `debut`. `nouvelleSeance` en crée d'autres pour la même classe.
 */
export async function creerSeance(db: PrismaClient, debut: Date) {
  const id = randomUUID();
  const ecole = await db.ecole.create({ data: { name: `École ${id}` } });
  const [formateur, eleve, camarade, intrus] = await Promise.all([
    createUser(db, "FORMATEUR", { ecoleId: ecole.id }),
    createUser(db, "ETUDIANT", { ecoleId: ecole.id }),
    createUser(db, "ETUDIANT", { ecoleId: ecole.id }),
    createUser(db, "ETUDIANT", { ecoleId: ecole.id }),
  ]);
  const classe = await db.classe.create({
    data: {
      name: "B3",
      ecoleId: ecole.id,
      inscriptions: { create: [{ studentId: eleve.id }, { studentId: camarade.id }] },
    },
  });
  const matiere = await db.matiere.create({ data: { name: `Dessin ${id}` } });
  const nouvelleSeance = (startsAt = debut) =>
    db.session.create({
      data: {
        title: "Croquis",
        startsAt,
        endsAt: new Date(startsAt.getTime() + 4 * 3600_000),
        matiereId: matiere.id,
        classeId: classe.id,
        ecoleId: ecole.id,
        formateurId: formateur.id,
      },
    });
  const seance = await nouvelleSeance();
  return { formateur, eleve, camarade, intrus, seance, nouvelleSeance };
}

/** Marque un élève à l'appel, comme l'interrupteur du formateur. */
export async function marquer(db: PrismaClient, sessionId: string, studentId: string, present: boolean) {
  await db.appel.upsert({
    where: { sessionId_studentId: { sessionId, studentId } },
    update: { present },
    create: { sessionId, studentId, present },
  });
}
