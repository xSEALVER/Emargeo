import { describe, expect, test } from "vitest";
import { buildUsername, firstFreeUsername } from "@/lib/username";

describe("EF-40 : identifiant prenom.nom", () => {
  test.each([
    ["Marie", "Dupont", "marie.dupont"],
    ["Léa", "Lefèvre", "lea.lefevre"],
    ["Jean-Pierre", "De La Tour", "jean-pierre.de-la-tour"],
    ["  Inès ", "O'Connor", "ines.o-connor"],
    ["Cœur", "Çelik", "coeur.celik"],
  ])("%s %s -> %s", (prenom, nom, expected) => {
    expect(buildUsername(prenom, nom)).toBe(expected);
  });

  test("refuse un nom vide", () => {
    expect(() => buildUsername("Marie", " - ")).toThrow();
  });

  test("ajoute un numéro en cas d'homonyme", () => {
    expect(firstFreeUsername("marie.dupont", [])).toBe("marie.dupont");
    expect(firstFreeUsername("marie.dupont", ["marie.dupont"])).toBe("marie.dupont2");
    expect(firstFreeUsername("marie.dupont", ["marie.dupont", "marie.dupont2"])).toBe("marie.dupont3");
  });
});
