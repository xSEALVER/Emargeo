import { beforeEach, describe, expect, it } from "vitest";
import { createToken } from "@/lib/qr-token";
import { CODE_PERIODE_MS, CODE_TOLERANCE_MS } from "@/lib/rules/durees";
import { currentCode, verifyCode } from "@/lib/session-code";

const SECRET = "secret-de-test-assez-long-pour-hmac-0123456789";

// Début d'une période de 35 s, un 17 décembre 2026 vers 9 h.
const P = Math.floor(Date.parse("2026-12-17T08:00:00Z") / CODE_PERIODE_MS);
const debut = (p: number) => new Date(p * CODE_PERIODE_MS);
const apres = (p: number, ms: number) => new Date(p * CODE_PERIODE_MS + ms);

describe("code à 6 chiffres (EF-12)", () => {
  beforeEach(() => {
    process.env.QR_SECRET = SECRET;
  });

  it("a toujours 6 chiffres", () => {
    for (let p = P; p < P + 50; p++) {
      expect(currentCode("seance-a", debut(p)).code).toMatch(/^\d{6}$/);
    }
  });

  it("reste le même pendant ses 35 s", () => {
    const { code } = currentCode("seance-a", debut(P));
    expect(currentCode("seance-a", apres(P, CODE_PERIODE_MS - 1)).code).toBe(code);
  });

  it("change à la période suivante", () => {
    expect(currentCode("seance-a", debut(P + 1)).code).not.toBe(currentCode("seance-a", debut(P)).code);
  });

  it("donne l'heure de son changement", () => {
    expect(currentCode("seance-a", apres(P, 12_000)).expireLe).toEqual(debut(P + 1));
  });

  it("est différent d'une séance à l'autre", () => {
    expect(currentCode("seance-b", debut(P)).code).not.toBe(currentCode("seance-a", debut(P)).code);
  });

  it("ne se déduit pas du jeton du QR code", () => {
    expect(createToken("seance-a")).not.toContain(currentCode("seance-a", debut(P)).code);
  });

  describe("verifyCode", () => {
    const code = () => currentCode("seance-a", debut(P)).code;

    it("accepte le code pendant toute sa période", () => {
      expect(verifyCode("seance-a", code(), debut(P))).toBe(true);
      expect(verifyCode("seance-a", code(), apres(P, CODE_PERIODE_MS - 1))).toBe(true);
    });

    it("accepte encore l'ancien code pendant les 10 s de tolérance", () => {
      expect(verifyCode("seance-a", code(), apres(P + 1, 0))).toBe(true);
      expect(verifyCode("seance-a", code(), apres(P + 1, CODE_TOLERANCE_MS - 1))).toBe(true);
    });

    it("refuse l'ancien code après les 10 s de tolérance", () => {
      expect(verifyCode("seance-a", code(), apres(P + 1, CODE_TOLERANCE_MS))).toBe(false);
      expect(verifyCode("seance-a", code(), debut(P + 2))).toBe(false);
    });

    it("refuse le code suivant avant son heure", () => {
      const suivant = currentCode("seance-a", debut(P + 1)).code;
      expect(verifyCode("seance-a", suivant, apres(P, CODE_PERIODE_MS - 1))).toBe(false);
    });

    it("refuse le code d'une autre séance", () => {
      const autre = currentCode("seance-b", debut(P)).code;
      expect(verifyCode("seance-a", autre, debut(P))).toBe(false);
    });

    it("refuse un code mal formé", () => {
      const c = code();
      for (const faux of ["", "12345", "1234567", "abcdef", ` ${c}`, `${c} `, "12 456"]) {
        expect(verifyCode("seance-a", faux, debut(P))).toBe(false);
      }
    });

    it("refuse un code faux", () => {
      const faux = String((Number(code()) + 1) % 1_000_000).padStart(6, "0");
      expect(verifyCode("seance-a", faux, debut(P))).toBe(false);
    });
  });
});
