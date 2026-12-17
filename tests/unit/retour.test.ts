import { expect, test } from "vitest";
import { safeReturnPath } from "@/lib/auth/retour";

test("garde un chemin interne avec ses paramètres", () => {
  expect(safeReturnPath("/etudiant/seances/abc/code?token=x")).toBe("/etudiant/seances/abc/code?token=x");
});

test.each([
  "https://exemple.com",
  "//exemple.com",
  "/\\exemple.com",
  "/\t/exemple.com",
  "/.//exemple.com",
  "javascript:alert(1)",
  "",
  undefined,
])("remplace %j par l'accueil", (value) => {
  expect(safeReturnPath(value)).toBe("/");
});
