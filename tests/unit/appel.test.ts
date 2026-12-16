import { describe, expect, it } from "vitest";
import { appelModifiable, peutMarquer, signaturesTerminees } from "@/lib/rules/appel";

const debut = new Date("2026-12-17T08:00:00Z"); // 9 h à Paris
const min = (n: number) => new Date(debut.getTime() + n * 60_000);

describe("appel (EF-58, EF-63)", () => {
  const ouverte = { startsAt: debut, signaturesClosedAt: null };

  it("se fait avant le début, pendant que les élèves entrent", () => {
    expect(appelModifiable(ouverte, min(-5))).toBe(true);
  });

  it("se corrige pendant les 15 minutes", () => {
    expect(appelModifiable(ouverte, min(0))).toBe(true);
    expect(appelModifiable(ouverte, new Date(min(15).getTime() - 1))).toBe(true);
  });

  it("est figé après 15 minutes", () => {
    expect(signaturesTerminees(ouverte, min(15))).toBe(true);
    expect(appelModifiable(ouverte, min(15))).toBe(false);
  });

  it("est figé dès la fermeture par le formateur", () => {
    const fermee = { startsAt: debut, signaturesClosedAt: min(5) };
    expect(appelModifiable(fermee, min(4))).toBe(true);
    expect(appelModifiable(fermee, min(5))).toBe(false);
  });

  it("refuse de passer en absent un élève qui a déjà signé", () => {
    expect(peutMarquer(false, true)).toBe(false);
    expect(peutMarquer(true, true)).toBe(true);
    expect(peutMarquer(false, false)).toBe(true);
    expect(peutMarquer(true, false)).toBe(true);
  });
});
