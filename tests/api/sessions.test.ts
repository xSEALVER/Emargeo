import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { creerSeance as creerSeanceDuJour, seancesDuFormateur } from "@/lib/services/sessions";
import { createUser } from "../support/users";
import { creerSeance, marquer } from "../support/seance";

const maintenant = new Date("2026-12-17T08:05:00Z"); // 9 h 05 à Paris
const decale = (jours: number, minutes = 0) => new Date(maintenant.getTime() + jours * 86_400_000 + minutes * 60_000);

it("EF-44 : le formateur voit seulement ses séances, rangées en aujourd'hui, à venir et passées", async () => {
  const { formateur, eleve, seance, nouvelleSeance } = await creerSeance(db, decale(0, -5));
  const demain = await nouvelleSeance(decale(1));
  const hier = await nouvelleSeance(decale(-1));
  const autre = await createUser(db, "FORMATEUR", { ecoleId: formateur.ecoleId! });

  await marquer(db, seance.id, eleve.id, true);
  await db.presence.create({ data: { sessionId: seance.id, studentId: eleve.id, signature: "x", signedAt: maintenant } });

  const r = await seancesDuFormateur(formateur.id, maintenant);
  expect(r.aujourdhui).toMatchObject([{ id: seance.id, etat: "signatures-ouvertes", signees: 1, inscrits: 2 }]);
  expect(r.aVenir).toMatchObject([{ id: demain.id, etat: "a-venir" }]);
  expect(r.passees).toMatchObject([{ id: hier.id, etat: "terminee" }]);

  expect(await seancesDuFormateur(autre.id, maintenant)).toEqual({ aujourdhui: [], aVenir: [], passees: [] });
});

describe("EF-10 : création d'une séance du jour", () => {
  async function monde() {
    const { formateur, seance } = await creerSeance(db, decale(1)); // séance de demain : on garde sa classe et sa matière
    const base = { formateurId: formateur.id, classeId: seance.classeId, matiereId: seance.matiereId, now: maintenant };
    return { formateur, seance, base };
  }

  it("crée la séance du jour, à l'heure de Paris, dans l'école du formateur, avec un identifiant lisible", async () => {
    const { formateur, base } = await monde();
    const { id } = await creerSeanceDuJour({ ...base, titre: "  Croquis   rapide ", debut: "09:00", fin: "13:00" });

    expect(id).toMatch(/^test-[a-z0-9-]+-b3-dessin-[a-z0-9-]+-2026-12-17-matin$/);
    expect(await db.session.findUniqueOrThrow({ where: { id } })).toMatchObject({
      title: "Croquis rapide",
      startsAt: new Date("2026-12-17T08:00:00Z"),
      endsAt: new Date("2026-12-17T12:00:00Z"),
      ecoleId: formateur.ecoleId,
      formateurId: formateur.id,
    });
  });

  it("même formateur, classe, matière et demi-journée : l'identifiant prend -2, puis -3", async () => {
    const { base } = await monde();
    const seance = { ...base, titre: "Atelier", debut: "09:00", fin: "13:00" };
    const a = await creerSeanceDuJour(seance);
    const [b, c] = await Promise.all([creerSeanceDuJour(seance), creerSeanceDuJour(seance)]);
    expect([b.id, c.id].sort()).toEqual([`${a.id}-2`, `${a.id}-3`]);
  });

  it("EF-32 : refuse une classe d'une autre école", async () => {
    const { base } = await monde();
    const ailleurs = await creerSeance(db, decale(1));
    await expect(
      creerSeanceDuJour({ ...base, classeId: ailleurs.seance.classeId, titre: "Atelier", debut: "09:00", fin: "13:00" }),
    ).rejects.toMatchObject({ code: "CHAMP_MANQUANT", message: "Choisis une classe de ton école." });
  });

  it("refuse un titre vide, une fin avant le début, une séance déjà finie, une heure mal écrite", async () => {
    const { base } = await monde();
    const essai = (titre: string, debut: string, fin: string) => creerSeanceDuJour({ ...base, titre, debut, fin });
    await expect(essai("  ", "09:00", "13:00")).rejects.toMatchObject({ code: "CHAMP_MANQUANT" });
    await expect(essai("Atelier", "13:00", "09:00")).rejects.toMatchObject({ code: "HORAIRES_INVALIDES" });
    await expect(essai("Atelier", "07:00", "08:00")).rejects.toMatchObject({
      message: "Cette séance serait déjà terminée.",
    });
    await expect(essai("Atelier", "9h", "13:00")).rejects.toMatchObject({ code: "HORAIRES_INVALIDES" });
  });
});
