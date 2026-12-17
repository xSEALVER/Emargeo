import { db } from "@/lib/db";

/** La séance, seulement si ce formateur en est propriétaire (EF-44). Sinon null. */
export function findOwnedSession(sessionId: string, formateurId: string) {
  return db.session.findFirst({ where: { id: sessionId, formateurId } });
}

/** Vrai si l'étudiant est inscrit à la classe de la séance (EF-43). */
export async function isEnrolled(sessionId: string, studentId: string): Promise<boolean> {
  const session = await db.session.findFirst({
    where: { id: sessionId, classe: { inscriptions: { some: { studentId } } } },
    select: { id: true },
  });
  return session !== null;
}
