// Appel et présences côté formateur (EF-58, EF-59, EF-63).
// Seul ce fichier (et signature.ts, Eric) touche aux tables Appel et Presence.
import { camaradesDisponibles } from "@/lib/camarades";
import { db } from "@/lib/db";
import { appelModifiable, peutMarquer, type EtatAppel } from "@/lib/rules/appel";
import { attribuerCamarades } from "@/lib/rules/camarades";
import { ErreurMetier } from "./erreurs";

export type LigneAppel = {
  studentId: string;
  name: string;
  present: EtatAppel; // null = pas encore marqué
  aSigne: boolean;
  camarade: string; // image du personnage pour cette séance (EF-71)
};

async function seance(sessionId: string) {
  const s = await db.session.findUnique({
    where: { id: sessionId },
    select: { id: true, classeId: true, startsAt: true, signaturesClosedAt: true },
  });
  if (!s) throw new ErreurMetier("SEANCE_INCONNUE", "Cette séance n'existe pas.");
  return s;
}

function verifierModifiable(s: { startsAt: Date; signaturesClosedAt: Date | null }, now: Date) {
  if (!appelModifiable(s, now)) {
    throw new ErreurMetier("SIGNATURES_FERMEES", "Les signatures sont terminées : l'appel ne peut plus changer.");
  }
}

/** Les inscrits de la classe de la séance, avec leur état à l'appel, triés par nom. */
export async function listeAppel(sessionId: string): Promise<LigneAppel[]> {
  const s = await seance(sessionId);
  const [inscrits, appels, presences] = await Promise.all([
    db.inscription.findMany({
      where: { classeId: s.classeId },
      select: { student: { select: { id: true, name: true } } },
    }),
    db.appel.findMany({ where: { sessionId }, select: { studentId: true, present: true } }),
    db.presence.findMany({ where: { sessionId, removedAt: null }, select: { studentId: true } }),
  ]);
  const etat = new Map(appels.map((a) => [a.studentId, a.present]));
  const signe = new Set(presences.map((p) => p.studentId));
  const images = camaradesDisponibles();
  const camarades = attribuerCamarades(sessionId, inscrits.map(({ student }) => student.id), images);
  return inscrits
    .map(({ student }) => ({
      studentId: student.id,
      name: student.name,
      present: etat.get(student.id) ?? null,
      aSigne: signe.has(student.id),
      camarade: camarades.get(student.id) ?? images[0] ?? "",
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

/** Marque un élève présent ou absent ; enregistré tout de suite (contrat, section 8). */
export async function marquer(sessionId: string, studentId: string, present: boolean, now: Date) {
  const s = await seance(sessionId);
  verifierModifiable(s, now);

  const inscrit = await db.inscription.findUnique({
    where: { classeId_studentId: { classeId: s.classeId, studentId } },
    select: { studentId: true },
  });
  if (!inscrit) throw new ErreurMetier("NON_INSCRIT", "Cet élève n'est pas inscrit dans la classe.");

  const signature = await db.presence.findFirst({
    where: { sessionId, studentId, removedAt: null },
    select: { id: true },
  });
  if (!peutMarquer(present, Boolean(signature))) {
    throw new ErreurMetier(
      "DEJA_SIGNE",
      "Cet élève a déjà signé : retire d'abord sa signature, avec un motif, pour le marquer absent.",
    );
  }

  await db.appel.upsert({
    where: { sessionId_studentId: { sessionId, studentId } },
    update: { present },
    create: { sessionId, studentId, present },
  });
}

/** « Tous présents » : marque présents tous les inscrits de la classe. */
export async function marquerTousPresents(sessionId: string, now: Date) {
  const s = await seance(sessionId);
  verifierModifiable(s, now);
  const inscrits = await db.inscription.findMany({ where: { classeId: s.classeId }, select: { studentId: true } });
  await db.$transaction(
    inscrits.map(({ studentId }) =>
      db.appel.upsert({
        where: { sessionId_studentId: { sessionId, studentId } },
        update: { present: true },
        create: { sessionId, studentId, present: true },
      }),
    ),
  );
}

/** Fin de l'appel (« Afficher le code ») : les élèves pas encore marqués sont enregistrés absents. */
export async function terminerAppel(sessionId: string, now: Date) {
  const s = await seance(sessionId);
  verifierModifiable(s, now);
  const [inscrits, appels] = await Promise.all([
    db.inscription.findMany({ where: { classeId: s.classeId }, select: { studentId: true } }),
    db.appel.findMany({ where: { sessionId }, select: { studentId: true } }),
  ]);
  const marques = new Set(appels.map((a) => a.studentId));
  await db.appel.createMany({
    data: inscrits
      .filter(({ studentId }) => !marques.has(studentId))
      .map(({ studentId }) => ({ sessionId, studentId, present: false })),
    skipDuplicates: true,
  });
}
