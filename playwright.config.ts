import { defineConfig, devices } from "@playwright/test";
import { TEST_DATABASE_URL, TEST_QR_SECRET } from "./tests/support/test-database";

// Port à part, pour ne pas confondre avec l'application lancée par Docker.
const baseURL = "http://localhost:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/support/playwright-setup.ts",
  forbidOnly: !!process.env.CI,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"] } },
    { name: "telephone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // L'application est construite comme en production : c'est plus proche du réel
    // et « npm run dev » peut continuer de tourner à côté.
    command: "npm run build && npm run start -- -p 3100",
    url: `${baseURL}/connexion`,
    timeout: 300_000,
    env: { DATABASE_URL: TEST_DATABASE_URL, AUTH_SECRET: "secret-de-test", QR_SECRET: TEST_QR_SECRET },
  },
});
