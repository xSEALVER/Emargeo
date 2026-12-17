import { describe, expect, it } from "vitest";
import { attribuerCamarades, prenom } from "@/lib/rules/camarades";

const IMAGES = Array.from({ length: 20 }, (_, i) => `camarade_${i + 1}.png`);
const ELEVES = Array.from({ length: 10 }, (_, i) => `eleve-${i + 1}`);

describe("camarades (EF-71)", () => {
  it("donne le même personnage à un élève pendant toute la séance", () => {
    const a = attribuerCamarades("seance-a", ELEVES, IMAGES);
    const b = attribuerCamarades("seance-a", [...ELEVES].reverse(), IMAGES);
    for (const e of ELEVES) expect(b.get(e)).toBe(a.get(e));
  });

  it("ne donne jamais le même personnage à deux élèves d'une séance (10 élèves, 20 images)", () => {
    // 500 séances différentes, classes de 1 à 10 élèves (EF-70)
    for (let s = 0; s < 500; s++) {
      const eleves = ELEVES.slice(0, (s % 10) + 1);
      const m = attribuerCamarades(`seance-${s}`, eleves, IMAGES);
      expect(m.size).toBe(eleves.length);
      expect(new Set(m.values()).size).toBe(eleves.length);
    }
  });

  it("change le tirage d'une séance à l'autre", () => {
    const a = attribuerCamarades("seance-a", ELEVES, IMAGES);
    const b = attribuerCamarades("seance-b", ELEVES, IMAGES);
    expect(ELEVES.some((e) => a.get(e) !== b.get(e))).toBe(true);
  });

  it("répartit sur toutes les séances, pas toujours les mêmes images", () => {
    const vues = new Set<string>();
    for (let s = 0; s < 30; s++) {
      for (const img of attribuerCamarades(`seance-${s}`, ELEVES, IMAGES).values()) vues.add(img);
    }
    expect(vues.size).toBe(IMAGES.length);
  });

  it("réutilise les images quand il y en a moins que d'élèves", () => {
    const m = attribuerCamarades("seance-a", ELEVES.slice(0, 5), ["a.png", "b.png", "c.png"]);
    expect(m.size).toBe(5);
    expect(new Set(m.values()).size).toBe(3);
  });

  it("ne plante pas sans image ni élève", () => {
    expect(attribuerCamarades("seance-a", ELEVES, []).size).toBe(0);
    expect(attribuerCamarades("seance-a", [], IMAGES).size).toBe(0);
  });

  it("affiche le prénom seul", () => {
    expect(prenom("Léa Martin")).toBe("Léa");
    expect(prenom("  Inès   Garcia ")).toBe("Inès");
  });
});
