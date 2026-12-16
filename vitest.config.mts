import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    // tests/e2e est réservé à Playwright
    include: ["tests/unit/**/*.test.ts", "tests/api/**/*.test.ts"],
    passWithNoTests: true,
  },
});
