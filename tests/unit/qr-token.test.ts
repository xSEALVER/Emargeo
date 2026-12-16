import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createToken, verifyToken } from "@/lib/qr-token";

const SECRET = "secret-de-test-assez-long-pour-hmac-0123456789";

describe("jeton du QR code (EF-11)", () => {
  beforeEach(() => {
    process.env.QR_SECRET = SECRET;
  });
  afterEach(() => {
    process.env.QR_SECRET = SECRET;
  });

  it("est identique pendant toute la séance", () => {
    expect(createToken("seance-a")).toBe(createToken("seance-a"));
  });

  it("est utilisable dans une URL", () => {
    expect(createToken("seance-a")).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("est accepté pour sa séance", () => {
    expect(verifyToken("seance-a", createToken("seance-a"))).toBe(true);
  });

  it("est refusé pour une autre séance", () => {
    expect(createToken("seance-a")).not.toBe(createToken("seance-b"));
    expect(verifyToken("seance-b", createToken("seance-a"))).toBe(false);
  });

  it("est refusé s'il est modifié", () => {
    const t = createToken("seance-a");
    const modifie = (t[0] === "A" ? "B" : "A") + t.slice(1);
    expect(verifyToken("seance-a", modifie)).toBe(false);
    expect(verifyToken("seance-a", t.slice(0, -1))).toBe(false);
    expect(verifyToken("seance-a", t + "x")).toBe(false);
  });

  it("est refusé s'il est vide", () => {
    expect(verifyToken("seance-a", "")).toBe(false);
  });

  it("dépend du secret", () => {
    const avant = createToken("seance-a");
    process.env.QR_SECRET = SECRET + "-autre";
    expect(createToken("seance-a")).not.toBe(avant);
    expect(verifyToken("seance-a", avant)).toBe(false);
  });

  it("refuse de fonctionner sans secret, ou avec un secret trop court", () => {
    delete process.env.QR_SECRET;
    expect(() => createToken("seance-a")).toThrow(/QR_SECRET/);
    process.env.QR_SECRET = "court";
    expect(() => verifyToken("seance-a", "x")).toThrow(/QR_SECRET/);
  });
});
