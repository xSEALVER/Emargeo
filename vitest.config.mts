import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { TEST_DATABASE_URL } from "./tests/support/test-database.ts";

const alias = { "@": fileURLToPath(new URL(".", import.meta.url)) };

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: "unit", include: ["tests/unit/**/*.test.ts"] },
      },
      {
        resolve: { alias },
        test: {
          name: "api",
          include: ["tests/api/**/*.test.ts"],
          globalSetup: "./tests/support/vitest-setup.ts",
          env: { DATABASE_URL: TEST_DATABASE_URL },
          // next-auth importe « next/server » sans extension : Node seul ne le trouve pas.
          server: { deps: { inline: ["next-auth"] } },
        },
      },
    ],
  },
});
