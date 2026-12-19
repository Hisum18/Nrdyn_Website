#!/usr/bin/env node
// Runs one site's dev server on its devPort (lib/sites.json).
//
//   npm run dev               nrdyn.com on http://localhost:3000
//   npm run dev -- training   training.nrdyn.com on its own port
//
// Before starting it writes the page dates (an uncommitted page gets today's
// date here, with a warning; a real build refuses it) and assembles the
// site's public folder, so every image shows. Restart after adding or
// changing a file in public-shared/ or sites/<id>/files/.
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import { assemblePublic } from "./public.mjs";
import { ROOT, siteById } from "./sites.mjs";

const site = siteById(process.argv[2] ?? "apex");
const python = process.env.PYTHON || "python3";

const dates = spawnSync(python, ["scripts/build-seo.py", "dates", "--dev"], { cwd: ROOT, stdio: "inherit" });
if (dates.error) {
  console.error(`dev: page dates: ${dates.error.message} (the dev server needs Python 3; PYTHON names another interpreter)`);
  process.exit(1);
}
if (dates.status !== 0) process.exit(dates.status ?? 1);
console.log(`${assemblePublic(site.id)} files in sites/${site.id}/public`);

const next = spawn(
  path.join(ROOT, "node_modules", ".bin", "next"),
  ["dev", `sites/${site.id}`, "--port", String(site.devPort)],
  { cwd: ROOT, stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => next.kill(signal));
next.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
