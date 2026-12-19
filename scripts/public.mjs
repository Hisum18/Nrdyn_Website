// Assembles sites/<id>/public, the one public folder Next serves for a site,
// before every build and dev server. It is generated and git-ignored; the
// files themselves live in:
//
//   public-shared/      what every site serves at the same path (icons, logo, ...)
//   sites/<id>/files/   what only that site serves
//
// (Not sites/<id>/static/: Next still copies a project's legacy static/ folder
// into the export as /static/..., so files kept there would be published twice.)
//
// While a site is hidden, nrdyn.com borrows its pages, so it serves that site's
// files too. Two sources offering the same path with different bytes
// stop the build: nothing decides silently which one wins. So do two paths
// that differ only in case (logo.png, Logo.png): Netlify serves both, but on a
// Mac's case-insensitive disk one silently replaces the other.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ROOT, SITES, listFiles, siteById, siteDir } from "./sites.mjs";

// Files that belong to one address. A hidden site's copy would land on
// nrdyn.com too, so a hidden site must not have them.
const PER_ADDRESS = ["robots.txt", "llms.txt", "llms-full.txt", "sitemap.xml", "_headers", "_redirects"];

export function publicSources(id) {
  const site = siteById(id);
  const sources = [path.join(ROOT, "public-shared"), path.join(siteDir(id), "files")];
  if (site.id === "apex") {
    for (const other of SITES) {
      if (other.status === "hidden") sources.push(path.join(siteDir(other.id), "files"));
    }
  }
  return sources;
}

export function assemblePublic(id) {
  const problems = [];
  const chosen = new Map(); // relative path, lower-cased -> { rel, from, hash }
  for (const source of publicSources(id)) {
    const owner = path.relative(ROOT, source);
    const hidden = owner.startsWith("sites/") && siteById(owner.split("/")[1]).status === "hidden";
    for (const rel of listFiles(source)) {
      if (rel === ".gitkeep" || rel.endsWith("/.gitkeep") || path.basename(rel) === ".DS_Store") continue;
      if (hidden && PER_ADDRESS.includes(rel)) {
        problems.push(`${owner}/${rel}: a hidden site has no ${rel} of its own (the build writes what it needs)`);
        continue;
      }
      const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(source, rel))).digest("hex");
      const seen = chosen.get(rel.toLowerCase());
      if (seen && seen.rel !== rel) {
        problems.push(
          `/${seen.rel} (${seen.from}) and /${rel} (${owner}) differ only in case: Netlify would serve both, ` +
            "but on a case-insensitive disk such as a Mac's one silently replaces the other. Rename one.",
        );
      } else if (seen && seen.hash !== hash) {
        problems.push(`/${rel} comes from both ${seen.from} and ${owner}, with different contents`);
      } else if (!seen) {
        chosen.set(rel.toLowerCase(), { rel, from: owner, hash });
      }
    }
  }
  if (problems.length) {
    throw new Error(`cannot assemble the public folder of ${id}:\n  ${problems.join("\n  ")}`);
  }

  const target = path.join(siteDir(id), "public");
  fs.rmSync(target, { recursive: true, force: true });
  for (const { rel, from } of chosen.values()) {
    fs.mkdirSync(path.dirname(path.join(target, rel)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, from, rel), path.join(target, rel));
  }
  return chosen.size;
}
