import { spawn } from "node:child_process";
import path from "node:path";

/**
 * Cross-platform launcher for running ReValue (Public Storefront) and Yes Sales
 * (Private Commercial OS) as two completely separate Next.js servers sharing one
 * database/store layer.
 *
 * Usage:
 *   node scripts/run-surface.mjs revalue dev 3000
 *   node scripts/run-surface.mjs yes-sales dev 3001
 *   node scripts/run-surface.mjs revalue build
 *   node scripts/run-surface.mjs yes-sales build
 *   node scripts/run-surface.mjs revalue start 3000
 *   node scripts/run-surface.mjs yes-sales start 3001
 */

const [, , surfaceArg = "revalue", modeArg = "dev", portArg] = process.argv;

if (!["revalue", "yes-sales"].includes(surfaceArg)) {
  console.error(`Invalid surface "${surfaceArg}". Use "revalue" or "yes-sales".`);
  process.exit(1);
}

if (!["dev", "build", "start"].includes(modeArg)) {
  console.error(`Invalid mode "${modeArg}". Use "dev", "build", or "start".`);
  process.exit(1);
}

const defaultPort = surfaceArg === "yes-sales" ? "3001" : "3000";
const port = portArg || process.env.PORT || defaultPort;
const distDir = surfaceArg === "yes-sales" ? ".next-yes-sales" : ".next-revalue";

const nextBin = path.resolve(
  process.cwd(),
  "node_modules",
  ".bin",
  process.platform === "win32" ? "next.cmd" : "next",
);

const args = modeArg === "build" ? ["build"] : [modeArg, "--port", String(port)];

const env = {
  ...process.env,
  APP_SURFACE: surfaceArg,
  NEXT_DIST_DIR: distDir,
  NEXT_PUBLIC_REVALUE_URL: process.env.NEXT_PUBLIC_REVALUE_URL || "http://localhost:3000",
};

console.log(
  `[ReValue Platform Launcher] surface=${surfaceArg} mode=${modeArg} distDir=${distDir}` +
    (modeArg === "build" ? "" : ` url=http://localhost:${port}`),
);

const child = spawn(nextBin, args, {
  stdio: "inherit",
  env,
  shell: process.platform === "win32",
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
