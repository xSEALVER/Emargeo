// Sous Windows, VS Code ouvre le terminal dans « c:\ » au lieu de « C:\ ». Vitest se
// charge alors deux fois et aucun test ne démarre : on corrige la lettre avant de le lancer.
import { spawnSync } from "node:child_process";

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const { status } = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", ...process.argv.slice(2)], {
  cwd,
  stdio: "inherit",
});
process.exit(status ?? 1);
