import { describe, expect, test } from "vitest";
import { dateParis, etatSeance, heureDuJourParis, peutSigner, semaineDe } from "@/lib/emploi-du-temps";

describe("semaineDe (EF-72)", () => {
  test("semaine en cours : du lundi au dimanche, de minuit à minuit à Paris (hiver)", () => {
    const s = semaineDe(undefined, new Date("2026-12-17T08:30:00Z")); // jeudi
    expect(s.lundi).toBe("2026-12-14");
    expect(s.jours).toEqual([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ]);
    expect(s.debut.toISOString()).toBe("2026-12-13T23:00:00.000Z");
    expect(s.fin.toISOString()).toBe("2026-12-20T23:00:00.000Z");
  });

  test("semaine demandée, heure d'été, et un dimanche qui reste dans sa semaine", () => {
    const s = semaineDe("2026-07-05", new Date()); // dimanche
    expect(s.lundi).toBe("2026-06-29");
    expect(s.debut.toISOString()).toBe("2026-06-28T22:00:00.000Z");
  });

  test("paramètre invalide : semaine en cours", () => {
    const now = new Date("2026-12-17T08:30:00Z");
    expect(semaineDe("n'importe quoi", now).lundi).toBe("2026-12-14");
    expect(semaineDe("2026-13-45", now).lundi).toBe("2026-12-14");
  });

  test("date et heure à Paris, y compris juste avant minuit UTC", () => {
    expect(dateParis(new Date("2026-12-17T23:30:00Z"))).toBe("2026-12-18");
    expect(heureDuJourParis(new Date("2026-12-17T13:00:00Z"))).toBe(14);
  });
});

describe("etatSeance et peutSigner (EF-55, EF-58, EF-72)", () => {
  const debut = new Date("2026-12-17T08:00:00Z"); // 9 h à Paris
  const base = { startsAt: debut, signaturesClosedAt: null, aSigne: false, presentAppel: null as boolean | null };
  const a = (minutes: number) => new Date(debut.getTime() + minutes * 60_000);

  test("à venir avant le début", () => {
    expect(etatSeance(base, a(-5))).toBe("a-venir");
  });

  test("en cours pendant les 15 minutes ; le liseré s'allume seulement si l'élève est marqué présent", () => {
    expect(etatSeance(base, a(5))).toBe("en-cours");
    expect(peutSigner(base, a(5))).toBe(false);
    expect(peutSigner({ ...base, presentAppel: true }, a(5))).toBe(true);
  });

  test("absent : marqué absent, ou signatures terminées sans présence", () => {
    expect(etatSeance({ ...base, presentAppel: false }, a(5))).toBe("absent");
    expect(etatSeance({ ...base, presentAppel: true }, a(16))).toBe("absent");
    expect(etatSeance({ ...base, presentAppel: true, signaturesClosedAt: a(3) }, a(5))).toBe("absent");
    expect(peutSigner({ ...base, presentAppel: true, signaturesClosedAt: a(3) }, a(5))).toBe(false);
  });

  test("présent dès qu'il a signé, et le liseré s'éteint", () => {
    const signe = { ...base, presentAppel: true, aSigne: true };
    expect(etatSeance(signe, a(5))).toBe("present");
    expect(peutSigner(signe, a(5))).toBe(false);
  });
});
