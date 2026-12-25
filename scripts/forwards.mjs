// nrdyn.com's forwards: every address it served for a business that now has a
// site of its own, sent straight to the page's new address.
//
// The list is lib/sites.json: `legacy` (pages) and `legacyFiles` (images) of
// each live site. scripts/build.mjs writes the rules to
// sites/apex/out/_redirects, which Netlify reads before those in netlify.toml;
// scripts/check.mjs compares that file with the list and checks the pages the
// rules lead to; scripts/check-live.mjs asks a deploy for every address.
import { SITES } from "./sites.mjs";

/**
 * The ways people write a page's old path. While nrdyn.com had the page,
 * Netlify found its file in any mix of capitals. A forward matches only the
 * letters it is written with, so each path gets the spellings people use: as
 * it is, With-Each-Word-Capitalised (with "AI" in capitals too), IN CAPITALS.
 */
export function spellings(path) {
  const words = path.replace(/(^|[/-])([a-z])/g, (_, before, letter) => before + letter.toUpperCase());
  const ai = words.replace(/(?<![A-Za-z])Ai(?![A-Za-z])/g, "AI");
  return [...new Set([path, words, ai, path.toUpperCase()])];
}

/**
 * Every forward, as [{ site, from, to }]: `from` is a path on nrdyn.com, or a
 * whole folder ("/training/*"), whose `to` ends in ":splat". Netlify uses the
 * first rule that matches, so a site's folders come after its pages.
 */
export function forwards(sites = SITES) {
  const rules = [];
  const add = (site, from, path) => {
    const other = rules.find((r) => r.from === from);
    if (other) throw new Error(`lib/sites.json: ${from} is an old address of both ${other.site.id} and ${site.id}, or is listed twice`);
    rules.push({ site, from, to: `https://${site.host}${path}` });
  };
  for (const site of sites) {
    if (site.id === "apex" || site.status !== "live") continue;
    const isFolder = ({ from }) => from.endsWith("/*");
    for (const { from, to } of (site.legacy ?? []).filter((m) => !isFolder(m))) {
      for (const spelling of spellings(from)) {
        add(site, spelling, to);
        add(site, `${spelling}.html`, to);
      }
    }
    for (const file of site.legacyFiles ?? []) add(site, file, file);
    for (const { from, to } of (site.legacy ?? []).filter(isFolder)) {
      for (const folder of spellings(from.slice(0, -2))) add(site, `${folder}/*`, to);
    }
  }
  return rules;
}

/** The text of nrdyn.com's _redirects file; empty while no other site is live. */
export function redirectsFile(sites = SITES) {
  const rules = forwards(sites);
  if (!rules.length) return "";
  const width = Math.max(...rules.map((r) => r.from.length)) + 2;
  const lines = [
    "# Written by scripts/build.mjs from the old addresses in lib/sites.json.",
    "# Netlify uses the first rule that matches, and reads these before netlify.toml's.",
  ];
  let site;
  for (const rule of rules) {
    if (rule.site !== site) lines.push("", `# ${rule.site.host}`);
    site = rule.site;
    lines.push(`${rule.from.padEnd(width)}${rule.to}  301!`);
  }
  return `${lines.join("\n")}\n`;
}
