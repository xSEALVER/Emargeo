import { describe, expect, it } from "vitest";
import { horairesProposes, instantParis, problemeHoraires } from "@/lib/rules/creation-seance";

describe("heure de Paris saisie, stockée en UTC (EQ-10)", () => {
  it("hiver UTC+1, été UTC+2", () => {
    expect(instantParis("2026-12-17", "09:00")).toEqual(new Date("2026-12-17T08:00:00Z"));
    expect(instantParis("2027-06-17", "14:00")).toEqual(new Date("2027-06-17T12:00:00Z"));
  });

  it("le jour du changement d'heure, 9 h reste 9 h à Paris", () => {
    expect(instantParis("2027-03-28", "09:00")).toEqual(new Date("2027-03-28T07:00:00Z"));
    expect(instantParis("2026-10-25", "09:00")).toEqual(new Date("2026-10-25T08:00:00Z"));
  });

  it("refuse une heure ou une date mal écrite", () => {
    expect(instantParis("2026-12-17", "9h")).toBeNull();
    expect(instantParis("2026-12-17", "24:00")).toBeNull();
    expect(instantParis("17/12/2026", "09:00")).toBeNull();
  });
});

describe("horaires de la séance (EF-10, EF-64)", () => {
  it("propose la demi-journée en cours : matin avant 13 h, après-midi ensuite", () => {
    expect(horairesProposes(new Date("2026-12-17T07:30:00Z"))).toEqual({ debut: "09:00", fin: "13:00" }); // 8 h 30
    expect(horairesProposes(new Date("2026-12-17T12:10:00Z"))).toEqual({ debut: "14:00", fin: "17:45" }); // 13 h 10
  });

  it("la fin doit être après le début", () => {
    const a = new Date("2026-12-17T08:00:00Z");
    const b = new Date("2026-12-17T12:00:00Z");
    expect(problemeHoraires(a, b)).toBeNull();
    expect(problemeHoraires(b, a)).toBe("La fin doit être après le début.");
    expect(problemeHoraires(a, a)).toBe("La fin doit être après le début.");
    expect(problemeHoraires(null, b)).not.toBeNull();
  });
});
