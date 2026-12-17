import { expect, test } from "vitest";
import { generateTemporaryPassword, hashPassword, passwordProblem, verifyPassword } from "@/lib/password";

test("EF-41 : le mot de passe est haché et vérifiable", async () => {
  const hash = await hashPassword("Bonjour-2026");
  expect(hash).not.toContain("Bonjour-2026");
  expect(await verifyPassword("Bonjour-2026", hash)).toBe(true);
  expect(await verifyPassword("bonjour-2026", hash)).toBe(false);
});

test("EF-48 : le mot de passe temporaire est long et change à chaque fois", () => {
  const password = generateTemporaryPassword();
  expect(password).toMatch(/^[a-zA-Z0-9]{12}$/);
  expect(generateTemporaryPassword()).not.toBe(password);
});

test("EF-41 : 8 caractères minimum, dont un caractère spécial", () => {
  expect(passwordProblem("Bonjour!")).toBeNull();
  expect(passwordProblem("Bonjour2026")).not.toBeNull();
  expect(passwordProblem("Élève2026")).not.toBeNull();
  expect(passwordProblem("Bonjour 2026")).not.toBeNull();
  expect(passwordProblem("court!")).not.toBeNull();
  expect(passwordProblem("é!".repeat(40))).not.toBeNull();
});
