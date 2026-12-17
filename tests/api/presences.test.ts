import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { createToken } from "@/lib/qr-token";
import { currentCode } from "@/lib/session-code";
import { bilanEtudiant, derniereSignatureDessinee, essayerCode, signer } from "@/lib/services/signature";
import { signaturePng, signatureVidePng } from "../support/png";
import { creerSeance, marquer as marquerEn, TEST_QR_SECRET } from "../support/seance";

const debut = new Date("2026-12-17T08:00:00Z"); // 9 h à Paris
const min = (n: number) => new Date(debut.getTime() + n * 60_000);
const sec = (n: number) => new Date(debut.getTime() + n * 1000);

beforeAll(() => {
  process.env.QR_SECRET ??= TEST_QR_SECRET;
});

const monde = () => creerSeance(db, debut);
const marquer = (sessionId: string, studentId: string, present: boolean) => marquerEn(db, sessionId, studentId, present);

function bonCode(sessionId: string, now: Date) {
  return { sessionId, token: createToken(sessionId), code: currentCode(sessionId, now).code, now };
}

function mauvaisCode(sessionId: string, now: Date) {
  const bon = Number(currentCode(sessionId, now).code);
  return { ...bonCode(sessionId, now), code: String((bon + 500_000) % 1_000_000).padStart(6, "0") };
}

describe("parcours de l'étudiant (EF-20 à EF-27)", () => {
  it("scan, bon code, signature : la présence est enregistrée à l'heure du serveur", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);

    const { signerAvant } = await essayerCode({ ...bonCode(seance.id, min(2)), studentId: eleve.id });
    expect(signerAvant).toEqual(min(5));

    const image = signaturePng();
    const r = await signer({ sessionId: seance.id, studentId: eleve.id, signature: image, now: min(3) });
    expect(r).toEqual({ signedAt: min(3), reutilisee: false });

    const presence = await db.presence.findUniqueOrThrow({
      where: { sessionId_studentId: { sessionId: seance.id, studentId: eleve.id } },
    });
    expect(presence).toMatchObject({ signature: image, signedAt: min(3), reused: false, removedAt: null });
    const logs = await db.presenceLog.findMany({ where: { sessionId: seance.id, studentId: eleve.id } });
    expect(logs).toMatchObject([{ action: "SIGNE", actorId: eleve.id }]);
  });

  it("EF-26 : une seule signature, même avec deux envois en même temps", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    await essayerCode({ ...bonCode(seance.id, min(1)), studentId: eleve.id });

    const envoi = () => signer({ sessionId: seance.id, studentId: eleve.id, signature: signaturePng(), now: min(2) });
    const resultats = await Promise.allSettled([envoi(), envoi()]);
    expect(resultats.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(resultats.find((r) => r.status === "rejected")).toMatchObject({ reason: { code: "DEJA_SIGNE" } });
    expect(await db.presence.count({ where: { sessionId: seance.id } })).toBe(1);

    await expect(essayerCode({ ...bonCode(seance.id, min(3)), studentId: eleve.id })).rejects.toMatchObject({
      code: "DEJA_SIGNE",
    });
  });
});

describe("refus avant le code (EF-29, EF-43, EF-55, EF-58)", () => {
  it("séance inconnue, élève non inscrit", async () => {
    const { intrus, seance } = await monde();
    expect((await bilanEtudiant("inconnue", intrus.id, min(1))).probleme).toBe("SEANCE_INCONNUE");
    await expect(essayerCode({ ...bonCode(seance.id, min(1)), studentId: intrus.id })).rejects.toMatchObject({
      code: "NON_INSCRIT",
    });
  });

  it("appel pas encore fait, puis élève marqué absent", async () => {
    const { eleve, seance } = await monde();
    await expect(essayerCode({ ...bonCode(seance.id, min(1)), studentId: eleve.id })).rejects.toMatchObject({
      code: "APPEL_NON_FAIT",
    });
    await marquer(seance.id, eleve.id, false);
    await expect(essayerCode({ ...bonCode(seance.id, min(1)), studentId: eleve.id })).rejects.toMatchObject({
      code: "ELEVE_ABSENT",
    });
  });

  it("pas commencée, trop tard, fermée par le formateur", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    await expect(essayerCode({ ...bonCode(seance.id, min(-1)), studentId: eleve.id })).rejects.toMatchObject({
      code: "PAS_COMMENCEE",
    });
    await expect(essayerCode({ ...bonCode(seance.id, min(15)), studentId: eleve.id })).rejects.toMatchObject({
      code: "TROP_TARD",
    });
    await db.session.update({ where: { id: seance.id }, data: { signaturesClosedAt: min(4) } });
    await expect(essayerCode({ ...bonCode(seance.id, min(5)), studentId: eleve.id })).rejects.toMatchObject({
      code: "SIGNATURES_FERMEES",
    });
  });
});

describe("code (EF-22, EF-23, EF-29)", () => {
  it("refuse le QR code d'une autre séance", async () => {
    const { eleve, seance, nouvelleSeance } = await monde();
    const autre = await nouvelleSeance();
    await marquer(seance.id, eleve.id, true);
    await expect(
      essayerCode({ ...bonCode(seance.id, min(1)), token: createToken(autre.id), studentId: eleve.id }),
    ).rejects.toMatchObject({ code: "QR_INVALIDE" });
  });

  it("refuse un mauvais code avec le message d'EF-22, et le compte comme un essai", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    await expect(essayerCode({ ...mauvaisCode(seance.id, min(1)), studentId: eleve.id })).rejects.toThrow(
      "Ce code n'est pas le bon. Vérifie au tableau, ou va voir ton formateur.",
    );
    expect(await db.codeAttempt.count({ where: { sessionId: seance.id, studentId: eleve.id, success: false } })).toBe(1);
  });

  it("refuse le 6e essai de la minute, même juste, puis accepte une minute plus tard", async () => {
    const { eleve, camarade, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    await marquer(seance.id, camarade.id, true);
    for (let i = 0; i < 5; i++) {
      await expect(essayerCode({ ...mauvaisCode(seance.id, sec(60 + i)), studentId: eleve.id })).rejects.toMatchObject({
        code: "CODE_INVALIDE",
      });
    }
    await expect(essayerCode({ ...bonCode(seance.id, sec(70)), studentId: eleve.id })).rejects.toMatchObject({
      code: "TROP_D_ESSAIS",
    });
    // Les essais d'un élève ne bloquent pas son camarade.
    await expect(essayerCode({ ...bonCode(seance.id, sec(70)), studentId: camarade.id })).resolves.toBeDefined();
    await expect(essayerCode({ ...bonCode(seance.id, sec(125)), studentId: eleve.id })).resolves.toBeDefined();
  });
});

describe("signature (EF-24, EF-27, EF-45)", () => {
  it("refuse sans code accepté, ou plus de 3 minutes après", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    const envoi = (now: Date) => signer({ sessionId: seance.id, studentId: eleve.id, signature: signaturePng(), now });
    await expect(envoi(min(1))).rejects.toMatchObject({ code: "CODE_NON_VALIDE" });

    await essayerCode({ ...bonCode(seance.id, min(1)), studentId: eleve.id });
    await expect(envoi(min(4))).rejects.toMatchObject({ code: "CODE_NON_VALIDE" });
    await expect(envoi(new Date(min(4).getTime() - 1))).resolves.toMatchObject({ reutilisee: false });
  });

  it("refuse une signature vide", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    await essayerCode({ ...bonCode(seance.id, min(1)), studentId: eleve.id });
    await expect(
      signer({ sessionId: seance.id, studentId: eleve.id, signature: signatureVidePng(), now: min(2) }),
    ).rejects.toMatchObject({ code: "SIGNATURE_VIDE" });
    expect(await db.presence.count({ where: { sessionId: seance.id } })).toBe(0);
  });

  it("un élève marqué absent entre le code et la signature ne peut plus signer", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    await essayerCode({ ...bonCode(seance.id, min(1)), studentId: eleve.id });
    await marquer(seance.id, eleve.id, false);
    await expect(
      signer({ sessionId: seance.id, studentId: eleve.id, signature: signaturePng(), now: min(2) }),
    ).rejects.toMatchObject({ code: "ELEVE_ABSENT" });
  });

  it("EF-45 : après un retrait, l'élève resigne sur la même ligne", async () => {
    const { eleve, seance } = await monde();
    await marquer(seance.id, eleve.id, true);
    await essayerCode({ ...bonCode(seance.id, min(1)), studentId: eleve.id });
    await signer({ sessionId: seance.id, studentId: eleve.id, signature: signaturePng(), now: min(2) });
    await db.presence.update({
      where: { sessionId_studentId: { sessionId: seance.id, studentId: eleve.id } },
      data: { removedAt: min(3), removedReason: "test", appreciatedAt: min(3) },
    });

    await essayerCode({ ...bonCode(seance.id, min(4)), studentId: eleve.id });
    await signer({ sessionId: seance.id, studentId: eleve.id, signature: signaturePng(1), now: min(5) });
    const presence = await db.presence.findUniqueOrThrow({
      where: { sessionId_studentId: { sessionId: seance.id, studentId: eleve.id } },
    });
    expect(presence).toMatchObject({ signedAt: min(5), removedAt: null, removedReason: null, appreciatedAt: null });
    const actions = await db.presenceLog.findMany({
      where: { sessionId: seance.id, studentId: eleve.id },
      orderBy: { at: "asc" },
      select: { action: true },
    });
    expect(actions.map((a) => a.action)).toEqual(["SIGNE", "RESIGNE"]);
  });
});

describe("réutiliser sa signature (EF-67)", () => {
  async function signerSeance(sessionId: string, studentId: string, now: Date, corps: { signature: string } | { reutiliser: true }) {
    await marquer(sessionId, studentId, true);
    await essayerCode({ ...bonCode(sessionId, now), studentId });
    return signer({ sessionId, studentId, now, ...corps } as Parameters<typeof signer>[0]);
  }

  it("refuse s'il n'a jamais dessiné de signature", async () => {
    const { eleve, seance } = await monde();
    await expect(signerSeance(seance.id, eleve.id, min(1), { reutiliser: true })).rejects.toMatchObject({
      code: "AUCUNE_SIGNATURE",
    });
  });

  it("reprend sa dernière signature dessinée, jamais celle faite par le formateur", async () => {
    const { formateur, eleve, nouvelleSeance } = await monde();
    const jour = 24 * 3600_000;
    const [lundi, mardi, mercredi] = await Promise.all([
      nouvelleSeance(debut),
      nouvelleSeance(new Date(debut.getTime() + jour)),
      nouvelleSeance(new Date(debut.getTime() + 2 * jour)),
    ]);

    const dessin = signaturePng();
    await signerSeance(lundi.id, eleve.id, min(1), { signature: dessin });

    // Mardi : le formateur signe à la place de l'élève (EF-65), avec une autre image.
    const parFormateur = "data:image/png;base64,signee-par-le-formateur";
    const signeMardi = new Date(mardi.startsAt.getTime() + 60_000);
    await db.presence.create({
      data: { sessionId: mardi.id, studentId: eleve.id, signature: parFormateur, signedAt: signeMardi },
    });
    await db.presenceLog.create({
      data: { sessionId: mardi.id, studentId: eleve.id, action: "SIGNE", actorId: formateur.id, reason: "panne", at: signeMardi },
    });
    expect(await derniereSignatureDessinee(eleve.id)).toBe(dessin);

    const r = await signerSeance(mercredi.id, eleve.id, new Date(mercredi.startsAt.getTime() + 60_000), {
      reutiliser: true,
    });
    expect(r.reutilisee).toBe(true);
    const presence = await db.presence.findUniqueOrThrow({
      where: { sessionId_studentId: { sessionId: mercredi.id, studentId: eleve.id } },
    });
    expect(presence).toMatchObject({ signature: dessin, reused: true });
  });
});
