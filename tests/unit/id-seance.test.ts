import { describe, expect, it } from "vitest";
import { idSeance, slug } from "@/lib/rules/id-seance";

describe("identifiant lisible d'une séance", () => {
  it("retire accents, majuscules, espaces et ponctuation", () => {
    expect(slug("Illustration 1")).toBe("illustration-1");
    expect(slug("Modélisation 3D")).toBe("modelisation-3d");
    expect(slug("sophie.bernard")).toBe("sophie-bernard");
    expect(slug("  Nature morte à l'huile ! ")).toBe("nature-morte-a-l-huile");
  });

  it("donne formateur-classe-matiere-date-demijournee, à l'heure de Paris", () => {
    // 9 h à Paris en hiver = 8 h UTC
    const id = idSeance({
      formateur: "sophie.bernard",
      classe: "Illustration 1",
      matiere: "Dessin",
      startsAt: new Date("2026-12-17T08:00:00Z"),
    });
    expect(id).toBe("sophie-bernard-illustration-1-dessin-2026-12-17-matin");
  });

  it("distingue le matin et l'après-midi (EF-64)", () => {
    const base = { formateur: "martin.leroy", classe: "Peinture 1", matiere: "Peinture" };
    // 12 h 59 à Paris : matin ; 14 h à Paris : après-midi
    expect(idSeance({ ...base, startsAt: new Date("2026-12-17T11:59:00Z") })).toMatch(/-matin$/);
    expect(idSeance({ ...base, startsAt: new Date("2026-12-17T13:00:00Z") })).toMatch(/-apres-midi$/);
  });

  it("prend la date de Paris, pas celle d'UTC, autour de minuit", () => {
    // 23 h 30 UTC le 16 = 0 h 30 à Paris le 17
    const id = idSeance({
      formateur: "a.b",
      classe: "c",
      matiere: "d",
      startsAt: new Date("2026-12-16T23:30:00Z"),
    });
    expect(id).toBe("a-b-c-d-2026-12-17-matin");
  });

  it("reste utilisable dans une URL", () => {
    const id = idSeance({
      formateur: "chloé.girard",
      classe: "Animation 3D 2",
      matiere: "Modélisation",
      startsAt: new Date("2026-12-17T13:00:00Z"),
    });
    expect(id).toMatch(/^[a-z0-9-]+$/);
  });
});
