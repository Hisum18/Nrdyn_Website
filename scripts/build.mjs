#!/usr/bin/env node
// Builds one site, or all of them.
//
//   node scripts/build.mjs [<id>]   one site; nrdyn.com ("apex") when no id is given
//   node scripts/build.mjs --all    every site in lib/sites.json, then a type
//                                   check of every file and the cross-site check
//
// npm run build, npm run build -- <id> and npm run build:all call this. Each
// site build is: Netlify project check, page dates, public folder,
// `next build sites/<id>`, SEO files, nrdyn.com's forwards, and the checks, in
// that order; any step that fails stops the build.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { forwards, redirectsFile } from "./forwards.mjs";
import { assemblePublic } from "./public.mjs";
import { ROOT, SITES, siteById, siteDir } from "./sites.mjs";

const PYTHON = process.env.PYTHON || "python3";
const NEXT = path.join(ROOT, "node_modules", ".bin", "next");
const TSC = path.join(ROOT, "node_modules", ".bin", "tsc");

function run(label, cmd, args, { hint = "" } = {}) {
  console.log(`\n── ${label}`);
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: "inherit", env: process.env });
  if (r.error) stop(`${label}: ${r.error.message}${cmd === PYTHON ? " (building needs Python 3; PYTHON names another interpreter)" : ""}`);
  if (r.status !== 0) stop(`${label} failed (exit ${r.status ?? r.signal})${hint}`);
}

/* Before the split, `next build` at the repository root wrote .next/ and out/
   there; now every site builds into sites/<id>/. Leftovers would mislead
   Netlify's Next.js adapter: it looks for a .next with a BUILD_ID in the
   root before the one next to the publish folder, and would publish the old
   root out/ instead of sites/apex/out. A fresh clone (every Netlify build)
   has neither, so this only stops an old checkout. */
function checkLeftovers() {
  const stale = [".next/BUILD_ID", "out"].filter((p) => fs.existsSync(path.join(ROOT, p)));
  if (!stale.length) return;
  stop(
    `${stale.join(" and ")} in the repository root ${stale.length > 1 ? "are" : "is"} left over from the single-site layout: ` +
      `delete ${stale.map((p) => p.split("/")[0]).join(" and ")} there. Every site now builds into sites/<id>/, and ` +
      `Netlify's Next.js adapter, finding a root .next with a BUILD_ID, would publish that old build's out/ instead of sites/apex/out.`,
  );
}

function stop(message) {
  console.error(`\nbuild: ${message}`);
  process.exit(1);
}

/* On Netlify, only build the site this Netlify project is for. The project's
   name and address say which one it is; a mismatch almost always means its
   Package directory points at the wrong folder, and building anyway would
   publish one site's pages at another site's address. Deploy previews report
   the project's own name and main address too, so they pass. */
function checkNetlifyProject(site) {
  if (process.env.NETLIFY !== "true") return;
  const name = process.env.SITE_NAME;
  const url = process.env.URL;
  const urls = [`https://${site.host}`, `https://${site.netlifyProject}.netlify.app`];
  if (name === site.netlifyProject && urls.includes(url)) return;
  stop(
    `this Netlify project (SITE_NAME=${name}, URL=${url}) is not the one for ${site.host}, ` +
      `which expects SITE_NAME=${site.netlifyProject} and URL ${urls.join(" or ")}. ` +
      `The Netlify project's Package directory is probably wrong: nrdyn.com builds from the ` +
      `repository root (netlify.toml there), every other site from sites/<id> (its own netlify.toml).`,
  );
}

function buildSite(id) {
  const site = siteById(id);
  console.log(`\n━━ ${site.host} (${site.id}, ${site.status})`);
  checkNetlifyProject(site);
  run("page dates", PYTHON, ["scripts/build-seo.py", "dates", "--site", site.id]);
  console.log(`\n── public folder\n${assemblePublic(site.id)} files in sites/${site.id}/public`);
  fs.rmSync(path.join(siteDir(site.id), "out"), { recursive: true, force: true });
  run(`next build sites/${site.id}`, NEXT, ["build", `sites/${site.id}`], {
    // A failed Google Fonts download can leave Turbopack's on-disk cache in a
    // state that fails every retry the same way ("next/font/google queries
    // have exactly one entry"), until the cache is gone.
    hint: `. If it failed inside next/font/google, delete sites/${site.id}/.next and build again.`,
  });
  run("SEO files", PYTHON, ["scripts/build-seo.py", "seo", site.id]);
  if (site.id === "apex" && redirectsFile()) {
    fs.writeFileSync(path.join(siteDir(site.id), "out", "_redirects"), redirectsFile());
    console.log(`\n── forwards\n_redirects  ${forwards().length} rules from old addresses to the businesses' own sites`);
  }
  run("checks", process.execPath, ["scripts/check.mjs", site.id]);
}

const arg = process.argv[2];
try {
  checkLeftovers();
  if (arg === "--all") {
    for (const site of SITES) buildSite(site.id);
    // Each next build type-checks only the files its site imports. This checks
    // every file, as the single root build used to (lib/page-dates.json, which
    // lib/seo.tsx imports, exists by now).
    run("type check, every file", TSC, ["--noEmit", "-p", "tsconfig.json"]);
    run("cross-site checks", process.execPath, ["scripts/check.mjs", "--cross"]);
  } else {
    buildSite(arg ?? "apex");
  }
} catch (e) {
  stop(e.message);
}
