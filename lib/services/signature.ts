// Parcours de l'étudiant : essais de code, signature, réutilisation de la dernière signature
// (EF-21 à EF-27, EF-43, EF-55, EF-58, EF-67). Contrat, section 5.
// L'étudiant vient toujours de sa connexion, l'heure toujours du serveur : jamais du navigateur.
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { verifyToken } from "@/lib/qr-token";
import { verifyCode } from "@/lib/session-code";
import { problemeImage } from "@/lib/signature-image";
import {
  debutFenetreCode,
  debutFenetreEssais,
  etatAppelPourSigner,
  etatSignatures,
  signerAvant,
  tropDEssais,
} from "@/lib/rules/signature";
import { erreurEtudiant, type CodeErreurEtudiant } from "./erreurs";

export type SeanceEtudiant = {
  id: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  matiere: string;
  formateur: string;
};

/**
 * Contrôles communs au code et à la signature (contrat, section 5) : séance, inscription (EF-43),
 * déjà signé (EF-26), appel (EF-58), ouverture des signatures (EF-55).
 * Renvoie le premier problème trouvé, sans rien lever, pour que les pages l'affichent.
 */
export async function bilanEtudiant(
  sessionId: string,
  studentId: string,
  now: Date,
): Promise<{ seance: SeanceEtudiant | null; probleme: CodeErreurEtudiant | null }> {
  const s = await db.session.findUnique({
    where: { id: sessionId },
    select: {
      id: true,
      title: true,
      startsAt: true,
      endsAt: true,
      signaturesClosedAt: true,
      classeId: true,
      matiere: { select: { name: true } },
      formateur: { select: { name: true } },
    },
  });
  if (!s) return { seance: null, probleme: "SEANCE_INCONNUE" };

  const seance: SeanceEtudiant = {
    id: s.id,
    title: s.title,
    startsAt: s.startsAt,
    endsAt: s.endsAt,
    matiere: s.matiere.name,
    formateur: s.formateur.name,
  };

  const [inscription, presence, appel] = await Promise.all([
    db.inscription.findUnique({
      where: { classeId_studentId: { classeId: s.classeId, studentId } },
      select: { studentId: true },
    }),
    db.presence.findUnique({
      where: { sessionId_studentId: { sessionId, studentId } },
      select: { removedAt: true },
    }),
    db.appel.findUnique({
      where: { sessionId_studentId: { sessionId, studentId } },
      select: { present: true },
    }),
  ]);

  if (!inscription) return { seance, probleme: "NON_INSCRIT" };
  if (presence && presence.removedAt === null) return { seance, probleme: "DEJA_SIGNE" };

  const appelOk = etatAppelPourSigner(appel?.present ?? null);
  if (appelOk !== "OK") return { seance, probleme: appelOk };

  const ouverture = etatSignatures(s, now);
  if (ouverture !== "OUVERTES") return { seance, probleme: ouverture };

  return { seance, probleme: null };
}

async function controler(sessionId: string, studentId: string, now: Date) {
  const { probleme } = await bilanEtudiant(sessionId, studentId, now);
  if (probleme) throw erreurEtudiant(probleme);
}

/**
 * Essai de code (POST /api/presences/code). Lève une ErreurMetier en cas de refus.
 * Renvoie l'heure limite pour signer (EF-24).
 */
export async function essayerCode(p: {
  sessionId: string;
  studentId: string;
  token: string;
  code: string;
  now: Date;
}): Promise<{ signerAvant: Date }> {
  await controler(p.sessionId, p.studentId, p.now);

  const essais = await db.codeAttempt.count({
    where: { sessionId: p.sessionId, studentId: p.studentId, at: { gte: debutFenetreEssais(p.now) } },
  });
  if (tropDEssais(essais)) throw erreurEtudiant("TROP_D_ESSAIS");

  if (!verifyToken(p.sessionId, p.token)) throw erreurEtudiant("QR_INVALIDE");

  const bon = verifyCode(p.sessionId, p.code, p.now);
  await db.codeAttempt.create({
    data: { sessionId: p.sessionId, studentId: p.studentId, success: bon, at: p.now },
  });
  if (!bon) throw erreurEtudiant("CODE_INVALIDE");

  return { signerAvant: signerAvant(p.now) };
}

/** Heure limite pour signer si un code a été accepté depuis moins de 3 minutes (EF-24), sinon null. */
export async function limiteSignature(sessionId: string, studentId: string, now: Date): Promise<Date | null> {
  const essai = await db.codeAttempt.findFirst({
    where: { sessionId, studentId, success: true, at: { gt: debutFenetreCode(now), lte: now } },
    orderBy: { at: "desc" },
    select: { at: true },
  });
  return essai ? signerAvant(essai.at) : null;
}

/**
 * Dernière signature dessinée par l'étudiant lui-même (EF-67) : ni réutilisée,
 * ni faite par le formateur (EF-65), ni retirée. Null s'il n'en a pas.
 */
export async function derniereSignatureDessinee(studentId: string): Promise<string | null> {
  const presences = await db.presence.findMany({
    where: { studentId, reused: false, removedAt: null, signature: { not: null } },
    orderBy: { signedAt: "desc" },
    take: 20,
    select: { sessionId: true, signature: true },
  });
  if (presences.length === 0) return null;

  // Qui a signé : la dernière ligne SIGNE ou RESIGNE de chaque séance.
  const logs = await db.presenceLog.findMany({
    where: { studentId, sessionId: { in: presences.map((p) => p.sessionId) }, action: { in: ["SIGNE", "RESIGNE"] } },
    orderBy: { at: "desc" },
    select: { sessionId: true, actorId: true },
  });
  const auteur = new Map<string, string>();
  for (const l of logs) if (!auteur.has(l.sessionId)) auteur.set(l.sessionId, l.actorId);

  const sienne = presences.find((p) => auteur.get(p.sessionId) === studentId);
  return sienne?.signature ?? null;
}

/**
 * Signature (POST /api/presences) : nouveau dessin, ou réutilisation de la dernière signature.
 * Lève une ErreurMetier en cas de refus.
 */
export async function signer(
  p: { sessionId: string; studentId: string; now: Date } & (
    | { signature: string; reutiliser?: undefined }
    | { reutiliser: true; signature?: undefined }
  ),
): Promise<{ signedAt: Date; reutilisee: boolean }> {
  const { sessionId, studentId, now } = p;
  await controler(sessionId, studentId, now);

  if (!(await limiteSignature(sessionId, studentId, now))) throw erreurEtudiant("CODE_NON_VALIDE");

  let image: string;
  const reutilisee = p.reutiliser === true;
  if (reutilisee) {
    const derniere = await derniereSignatureDessinee(studentId);
    if (!derniere) throw erreurEtudiant("AUCUNE_SIGNATURE");
    image = derniere;
  } else {
    const probleme = problemeImage(p.signature as string);
    if (probleme) throw erreurEtudiant(probleme);
    image = p.signature as string;
  }

  const donnees = {
    signature: image,
    signedAt: now,
    reused: reutilisee,
    removedAt: null,
    removedReason: null,
    appreciatedAt: null,
  };

  try {
    await db.$transaction(async (tx) => {
      const existante = await tx.presence.findUnique({
        where: { sessionId_studentId: { sessionId, studentId } },
        select: { id: true },
      });
      if (existante) {
        // Resignature après un retrait (EF-45) : on réutilise la ligne.
        const { count } = await tx.presence.updateMany({
          where: { id: existante.id, removedAt: { not: null } },
          data: donnees,
        });
        if (count === 0) throw erreurEtudiant("DEJA_SIGNE");
      } else {
        await tx.presence.create({ data: { sessionId, studentId, ...donnees } });
      }
      await tx.presenceLog.create({
        data: { sessionId, studentId, action: existante ? "RESIGNE" : "SIGNE", actorId: studentId, at: now },
      });
    });
  } catch (e) {
    // Deux envois en même temps (double appui) : la base n'en garde qu'un (EF-26).
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw erreurEtudiant("DEJA_SIGNE");
    throw e;
  }

  return { signedAt: now, reutilisee };
}
