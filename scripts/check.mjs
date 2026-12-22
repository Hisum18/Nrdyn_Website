#!/usr/bin/env node
/*
 * The checks that stop a bad build.
 *
 *   node scripts/check.mjs <id>      one built site; scripts/build.mjs runs it after every build
 *   node scripts/check.mjs --cross   the links between all built sites; npm run build:all runs it last
 *
 * Every problem is listed, then the exit code is 1. What is checked, per site:
 *   - every internal link, image, script, stylesheet, form target and
 *     structured-data address resolves to a file in the site's out/, and every
 *     structured-data reference ({"@id": ...}) to a node on the same page;
 *   - every link to a section ("#faq", "/#courses") names an element that the
 *     page it lands on has;
 *   - images are the site's own files (the CSP allows no other address);
 *   - canonical: a live site's pages name their own address (home with or
 *     without the final slash); a hidden site has none at all;
 *   - noindex: on every page of a hidden site; on a live one only on /thanks
 *     and the not-found pages; robots.txt, sitemap.xml, llms files and
 *     _headers to match the status; every address in llms.txt to exist;
 *   - every file in out/ comes from the site's public folder, from Next (pages,
 *     their RSC payloads, _next/) or from scripts/build-seo.py;
 *   - no page links to a hidden site's address, and no file of a live site
 *     names one at all (a hidden site may name its own, in its metadata),
 *     nor a subdomain of one, nor one whose "/" or ":" in front is escaped;
 *   - every old nrdyn.com address that forwards to a live site has a page or
 *     file there, and nrdyn.com's _redirects is what lib/sites.json asks for;
 *   - no forward to another address starts from a page or file the site still
 *     has, and none within the site leads to a page it does not have;
 *   - Tailwind reads every file of code: each @source rule in
 *     styles/globals.css takes in its folder at every depth, together they
 *     take in every file (one directly in the root or in sites/<id>/, other
 *     than a config file, is in none), and the marker class planted in each
 *     folder reached the built stylesheet;
 *   - git supplied the date of every page;
 *   - the site's netlify.toml: publish folder, build command, build-skip rule,
 *     404 rules, a forced .html -> extensionless forward for every page, for a
 *     live site one from its netlify.app addresses, and (for a site other than
 *     nrdyn.com) the same headers as nrdyn.com.
 * Across sites (--cross): every link from one site to another lands on a page
 * or file that exists, and on a section that page has, and the hidden-address
 * rules above hold for every site.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { redirectsFile } from "./forwards.mjs";
import { ROOT, SITES, ignoreRule, listFiles, netlifyTomlPath, readToml, siteById, siteDir } from "./sites.mjs";

export const NOT_FOUND = ["404.html", "_not-found.html"];
const LIVE_NOINDEX = ["/thanks", "/404", "/_not-found"];
const TEXT_FILE = /\.(html|txt|xml|js|mjs|css|json|map|webmanifest|svg)$|(^|\/)_(headers|redirects)$/;

// ─── Reading built pages ───

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      // beyond Unicode: a browser reads U+FFFD, and so does this (fromCodePoint would throw)
      return code <= 0x10ffff ? String.fromCodePoint(code) : "\uFFFD";
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/**
 * Tags with their attributes, and the parsed JSON-LD blocks, of one built page.
 * A block that is not valid JSON goes to jsonLdErrors, for checkSite to report
 * with the page's name, so one bad block cannot hide every other problem.
 */
export function readPage(html) {
  const jsonLd = [];
  const jsonLdErrors = [];
  let block = 0;
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    block++;
    try {
      jsonLd.push(JSON.parse(m[1]));
    } catch (e) {
      jsonLdErrors.push(`JSON-LD block ${block} is not valid JSON (${e.message})`);
    }
  }
  const markup = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b([^>]*)>[\s\S]*?<\/\1>/gi, "<$1$2></$1>");
  const tags = [];
  for (const m of markup.matchAll(/<(a|link|img|meta|form|script|source|iframe|video|audio)(\s[^>]*)?>/gi)) {
    const attrs = {};
    for (const a of (m[2] ?? "").matchAll(/([^\s=/"]+)(?:\s*=\s*"([^"]*)")?/g)) {
      attrs[a[1].toLowerCase()] = a[2] === undefined ? "" : decode(a[2]);
    }
    tags.push({ name: m[1].toLowerCase(), attrs });
  }
  return { tags, jsonLd, jsonLdErrors };
}

/** A URL's path with its %-escapes decoded, or null when one is malformed (decodeURIComponent would throw). */
function decodedPath(u) {
  try {
    return decodeURIComponent(u.pathname);
  } catch {
    return null;
  }
}

/** index.html -> /, about.html -> /about, training/rhcsa.html -> /training/rhcsa */
export function routeOf(rel) {
  if (rel === "index.html") return "/";
  return `/${rel.replace(/(\/index)?\.html$/, "")}`;
}

export function resolves(files, pathname) {
  if (pathname === "/" || pathname === "") return files.has("index.html");
  let rel = pathname.replace(/^\/+/, "");
  if (rel.endsWith("/")) {
    rel = rel.slice(0, -1);
    return files.has(`${rel}/index.html`) || files.has(`${rel}.html`);
  }
  return files.has(rel) || files.has(`${rel}.html`) || files.has(`${rel}/index.html`);
}

export function isPage(files, pathname) {
  if (pathname === "/" || pathname === "") return files.has("index.html");
  const rel = pathname.replace(/^\/+/, "").replace(/\/$/, "");
  return files.has(`${rel}.html`) || files.has(`${rel}/index.html`) || (rel.endsWith(".html") && files.has(rel));
}

/** The built page a path is served from, as resolves() reads it, or null when it is a file or nothing. */
function pageAt(files, pathname) {
  const rel = pathname.replace(/^\/+/, "").replace(/\/$/, "");
  const candidates = rel === "" ? ["index.html"] : [`${rel}.html`, `${rel}/index.html`, ...(rel.endsWith(".html") ? [rel] : [])];
  return candidates.find((f) => files.has(f)) ?? null;
}

/**
 * The page a link's #fragment is looked for in, when that page has no such
 * element; null when the link is fine. "#top" and an empty fragment always
 * work: a browser scrolls to the top for them.
 */
function missingSection({ files, read }, u) {
  let id;
  try {
    id = decodeURIComponent(u.hash.slice(1));
  } catch {
    id = u.hash.slice(1);
  }
  if (!id || id === "top") return null;
  const rel = pageAt(files, decodedPath(u) ?? "");
  if (!rel) return null; // a file, or no page at all, which is reported on its own
  const markup = read(rel).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  for (const m of markup.matchAll(/<[a-z][^>]*?\sid="([^"]*)"/gi)) if (decode(m[1]) === id) return null;
  return rel;
}

function sameAddress(a, b) {
  const norm = (u) => u.replace(/^(https:\/\/[^/]+)\/$/, "$1");
  return norm(a) === norm(b);
}

/** Every address a page uses: [kind, value, isImage]. */
function addressesOf(page) {
  const found = [];
  for (const { name, attrs } of page.tags) {
    const rel = (attrs.rel ?? "").toLowerCase();
    if (name === "a" && "href" in attrs) found.push(["link", attrs.href, false]);
    if (name === "form" && "action" in attrs) found.push(["link", attrs.action, false]);
    if (name === "link" && "href" in attrs && !/preconnect|dns-prefetch/.test(rel)) {
      const image = /icon/.test(rel) || (rel === "preload" && attrs.as === "image");
      found.push([rel === "canonical" || rel === "alternate" ? "metadata" : "asset", attrs.href, image]);
    }
    if ((name === "img" || name === "source" || name === "script" || name === "iframe" || name === "video" || name === "audio") && attrs.src) {
      found.push(["asset", attrs.src, name === "img"]);
    }
    for (const set of [attrs.srcset, attrs.imagesrcset]) {
      for (const part of (set ?? "").split(",")) if (part.trim()) found.push(["asset", part.trim().split(/\s+/)[0], true]);
    }
    if (name === "meta" && attrs.content) {
      const key = attrs.property ?? attrs.name ?? "";
      if (/^(og:image(:secure_url)?|twitter:image)$/.test(key)) found.push(["metadata", attrs.content, true]);
      if (key === "og:url") found.push(["metadata", attrs.content, false]);
    }
  }
  return found;
}

// ─── Checks of one site ───

/*
 * ctx: {
 *   site, sites,              the site being checked, and the whole list
 *   files: Set<string>,       every file in its out/, relative ("training/rhcsa.html")
 *   read(rel) -> string,      a file's text
 *   toml, rootToml,           its parsed netlify.toml, and nrdyn.com's
 *   dates,                    lib/page-dates.json
 *   css,                      the text of every stylesheet in out/_next
 *   publicFiles: Set<string>, every file of sites/<id>/public (optional)
 *   styleSheets,              [{ file, text }]: the stylesheets in styles/, relative paths
 *   codeFiles,                every file of code ("components/ui/button.tsx", ...), see codeFiles()
 *   markerFolders,            folders that hold code ("components", "sites/apex/app", ...)
 *   plantedMarkers: Set,      the ones that carry their marker in some file
 * }
 * Returns { errors, crossRefs }, crossRefs being the addresses on other sites
 * of this list, for checkCross.
 */
export function checkSite(ctx) {
  const errors = [];
  const crossRefs = [];
  const { site, sites, files } = ctx;
  const own = `https://${site.host}`;
  const hostOf = new Map(sites.map((s) => [s.host, s]));
  const htmlFiles = [...files].filter((f) => f.endsWith(".html")).sort();
  const err = (m) => errors.push(m);

  for (const rel of htmlFiles) {
    const route = routeOf(rel);
    const page = readPage(ctx.read(rel));
    const base = `${own}${route}`;

    // robots
    const robots = page.tags.find((t) => t.name === "meta" && t.attrs.name === "robots")?.attrs.content ?? "";
    const noindex = /noindex/i.test(robots);
    if (site.status === "hidden" && !noindex) {
      err(`${rel}: ${site.host} is hidden, but this page has no noindex (robots: "${robots}")`);
    }
    if (site.status === "live" && noindex && !LIVE_NOINDEX.includes(route)) {
      err(`${rel}: noindex on a page of a live site (only ${LIVE_NOINDEX.join(", ")} may have it)`);
    }
    if (site.status === "live" && NOT_FOUND.includes(rel) && !noindex) err(`${rel}: the not-found page must be noindex`);

    // canonical
    const canonicals = page.tags.filter((t) => t.name === "link" && (t.attrs.rel ?? "").toLowerCase() === "canonical");
    if (site.status === "hidden") {
      if (canonicals.length) err(`${rel}: ${site.host} is hidden, so its pages have no canonical (found ${canonicals[0].attrs.href})`);
    } else {
      if (canonicals.length > 1) err(`${rel}: ${canonicals.length} canonical tags`);
      if (!canonicals.length && !noindex) err(`${rel}: no canonical on a page that may be indexed`);
      for (const c of canonicals) {
        if (!sameAddress(c.attrs.href, base)) err(`${rel}: canonical is ${c.attrs.href}, but the page's own address is ${base}`);
      }
    }

    // every address the page uses
    const check = (kind, value, image) => {
      if (!value || /^(mailto:|tel:|javascript:|data:|blob:)/i.test(value)) return;
      let u;
      try {
        u = new URL(value, base);
      } catch {
        err(`${rel}: ${kind} address "${value}" cannot be read as a URL`);
        return;
      }
      if (u.protocol !== "https:" && u.protocol !== "http:") return;
      if (u.host === site.host) {
        if (site.status === "hidden" && kind === "link" && /^https?:/i.test(value)) {
          err(`${rel}: links to ${value}: ${site.host} is hidden, so nothing links to its address, not even its own pages (use the plain path)`);
        }
        const pathname = decodedPath(u);
        if (pathname === null) {
          err(`${rel}: ${kind} ${value} has a malformed %-escape`);
        } else if (!resolves(files, pathname)) {
          err(`${rel}: ${kind} ${value} does not resolve to a page or file of ${site.host}`);
        } else if (kind === "link" && u.hash) {
          const lacking = missingSection(ctx, u);
          if (lacking) err(`${rel}: links to ${value}, but ${lacking} has no element with id="${u.hash.slice(1)}"`);
        }
      } else if (hostOf.has(u.host)) {
        if (image) err(`${rel}: image ${value} is on ${u.host}; the CSP (img-src 'self') only allows ${site.host}'s own files`);
        // Decided here, from lib/sites.json, so that a one-site build (all
        // Netlify runs) stops on it too, not only npm run build:all.
        if (hostOf.get(u.host).status === "hidden") {
          err(`${rel}: ${kind === "link" ? "links to" : "names"} ${value}, but ${u.host} is hidden: nothing may link to it yet (siteHref gives its nrdyn.com address)`);
        }
        crossRefs.push({ site: site.id, rel, kind, url: u.href });
      } else {
        if (image) err(`${rel}: image ${value} is on ${u.host}; the CSP (img-src 'self') only allows ${site.host}'s own files`);
        // A subdomain of a hidden address (www.training.nrdyn.com) has no
        // certificate either, and nrdyn.com's HSTS covers it too.
        const under = sites.find((s) => s.status === "hidden" && u.host.endsWith(`.${s.host}`));
        if (under) {
          err(`${rel}: ${kind === "link" ? "links to" : "names"} ${value}, but ${u.host} is a subdomain of ${under.host}, which is hidden: nothing may link to it yet`);
        }
      }
    };
    for (const [kind, value, image] of addressesOf(page)) check(kind, value, image);

    // structured data
    for (const problem of page.jsonLdErrors) err(`${rel}: ${problem}`);
    const defined = new Set();
    const referenced = [];
    const walk = (node) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (node && typeof node === "object") {
        if (typeof node["@id"] === "string") {
          if (Object.keys(node).length === 1) referenced.push(node["@id"]);
          else defined.add(node["@id"]);
        }
        for (const value of Object.values(node)) walk(value);
      } else if (typeof node === "string" && /^https?:\/\//.test(node)) {
        check("structured-data", node, false);
      }
    };
    page.jsonLd.forEach(walk);
    for (const id of referenced) {
      if (!defined.has(id)) err(`${rel}: structured data refers to ${id}, which no node on the page defines`);
    }
  }

  for (const problem of hiddenMentions(ctx)) err(problem);
  checkSeoFiles(ctx, err, crossRefs);
  checkOutputFiles(ctx, err);
  checkLegacy(ctx, err);
  checkRedirectsFile(ctx, err);
  checkForwards(ctx, err);
  checkTailwindSources(ctx, err);
  checkMarkers(ctx, err);
  checkDates(ctx, htmlFiles, err);
  checkNetlify(ctx, htmlFiles, err);
  return { errors, crossRefs };
}

/* Mentions anywhere in a site's output, not just links: a live site names no
   hidden address at all (nrdyn.com's HSTS covers every subdomain, and a hidden
   one has no certificate yet), and a hidden site names no other hidden one.
   A subdomain of a hidden address counts (www.training.nrdyn.com), and so does
   an address whose "/" or ":" in front is escaped, as in a share link's
   ?url=https%3A%2F%2Ftraining.nrdyn.com: each file is read as it is, and with
   those escapes decoded. A longer name that only ends the same way
   (mytraining.nrdyn.com) is another address, and does not count. */
function hiddenMentions({ site, sites, files, read }) {
  const found = [];
  const forbidden = sites
    .filter((s) => s.status === "hidden" && s.id !== site.id)
    .map((s) => ({ host: s.host, re: new RegExp(`(?<![a-z0-9-])${s.host.replace(/\./g, "\\.")}`, "gi") }));
  for (const rel of [...files].filter((f) => TEXT_FILE.test(f)).sort()) {
    const text = read(rel) ?? "";
    const decoded = decodeSeparators(text);
    for (const { host, re } of forbidden) {
      const forms = new Map(); // where the host starts in the file -> how it is written there
      for (const m of decoded.text.matchAll(re)) {
        const start = nameStart(decoded.text, m.index);
        const escape = decoded.escapes.get(start - 1) ?? "";
        forms.set(decoded.rawIndex(m.index), escape + decoded.text.slice(start, m.index + m[0].length));
      }
      for (const m of text.matchAll(re)) {
        if (!forms.has(m.index)) forms.set(m.index, text.slice(nameStart(text, m.index), m.index + m[0].length));
      }
      if (forms.size) found.push(`${rel} mentions ${host}, which is hidden (found as ${[...new Set(forms.values())].join(", ")})`);
    }
  }
  return found;
}

// What can stand for the "/" or ":" in front of an address: a %-escape (a
// share link's ?url=https%3A%2F%2F...), or \u002F, \x2F or \/ in a script or
// JSON. Hex digits in either case; JavaScript and JSON write only \u and \x.
const ESCAPED_SEPARATOR = /%2[fF]|%3[aA]|\\u002[fF]|\\x2[fF]|\\\//g;

/**
 * text with those escapes decoded to "/" or ":", where each one was (index in
 * the decoded text -> the escape as written), and a function that takes an
 * index in the decoded text back to the text as read.
 */
function decodeSeparators(raw) {
  const escapes = new Map();
  let dropped = 0;
  const text = raw.replace(ESCAPED_SEPARATOR, (escape, at) => {
    escapes.set(at - dropped, escape);
    dropped += escape.length - 1;
    return /^%3a$/i.test(escape) ? ":" : "/";
  });
  const rawIndex = (i) => {
    let shift = 0;
    for (const [at, escape] of escapes) {
      if (at >= i) break;
      shift += escape.length - 1;
    }
    return i + shift;
  };
  return { text, escapes, rawIndex };
}

/** Where the name that ends with the host found at `at` starts: before its subdomain, if it has one. */
function nameStart(text, at) {
  let start = at;
  while (start > 0 && at - start < 253 && /[a-z0-9.-]/i.test(text[start - 1])) start--;
  return start;
}

function checkSeoFiles({ site, sites, files, read }, err, crossRefs) {
  const own = `https://${site.host}`;
  const robots = files.has("robots.txt") ? read("robots.txt") : null;
  if (robots === null) return err(`robots.txt is missing`);
  if (site.status === "hidden") {
    for (const name of ["sitemap.xml", "llms.txt", "llms-full.txt"]) {
      if (files.has(name)) err(`${name}: ${site.host} is hidden and must not publish one`);
    }
    if (!/^User-agent: \*$/m.test(robots) || !/^Allow: \/$/m.test(robots)) err("robots.txt must let every crawler in (User-agent: * / Allow: /), or none can read the noindex");
    if (/^Disallow: \/\s*$/m.test(robots)) err("robots.txt disallows crawling, so the noindex can never be read");
    if (/^Sitemap:/im.test(robots)) err("robots.txt names a sitemap, but a hidden site has none");
    if (!files.has("_headers") || !/^\/\*\n\s+X-Robots-Tag: noindex$/m.test(read("_headers"))) {
      err("_headers must add X-Robots-Tag: noindex for /* while the site is hidden");
    }
    return;
  }
  for (const name of ["llms.txt", "llms-full.txt", "sitemap.xml"]) if (!files.has(name)) err(`${name} is missing`);
  if (!robots.split("\n").includes(`Sitemap: ${own}/sitemap.xml`)) err(`robots.txt does not name ${own}/sitemap.xml`);
  if (files.has("_headers") && /X-Robots-Tag:.*noindex/i.test(read("_headers"))) err("_headers sets noindex on a live site");
  // The addresses llms.txt gives: this site's are looked up here, another
  // site's by checkCross. Hidden ones are hiddenMentions' business.
  for (const [match] of (files.has("llms.txt") ? read("llms.txt") : "").matchAll(/https?:\/\/[^\s()<>"]+/g)) {
    const url = match.replace(/[.,;:]+$/, "");
    let u;
    try {
      u = new URL(url);
    } catch {
      err(`llms.txt gives "${url}", which cannot be read as a URL`);
      continue;
    }
    if (u.host === site.host) {
      if (!resolves(files, decodedPath(u) ?? "")) err(`llms.txt gives ${url}, which is not a page or file of ${site.host}`);
    } else if (sites.some((s) => s.host === u.host && s.status === "live")) {
      crossRefs.push({ site: site.id, rel: "llms.txt", kind: "link", url: u.href });
    }
  }
  if (!files.has("sitemap.xml")) return;
  for (const [, loc] of read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)) {
    let u;
    try {
      u = new URL(loc);
    } catch {
      err(`sitemap.xml lists "${loc}", which cannot be read as a URL`);
      continue;
    }
    if (u.host !== site.host) {
      err(`sitemap.xml lists ${loc}, which is not on ${site.host}`);
      continue;
    }
    const rel = [...files].find((f) => f.endsWith(".html") && isPage(new Set([f]), u.pathname));
    if (!rel) {
      err(`sitemap.xml lists ${loc}, which is not a page`);
      continue;
    }
    const canonical = readPage(read(rel)).tags.find((t) => t.name === "link" && t.attrs.rel === "canonical")?.attrs.href;
    if (!canonical || !sameAddress(canonical, loc)) err(`sitemap.xml lists ${loc}, but that page's canonical is ${canonical ?? "missing"}`);
  }
}

/* Nothing in out/ may be unexplained. This is how a stray copy shows up, such
   as the /static/... folder Next makes from a project's legacy static/ folder. */
function checkOutputFiles({ site, files, publicFiles }, err) {
  if (!publicFiles) return;
  const live = ["sitemap.xml", "llms-full.txt", site.id === "apex" ? "_redirects" : "robots.txt"];
  const generated = new Set(site.status === "live" ? live : ["robots.txt", "_headers"]);
  const pages = new Set([...files].filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -".html".length)));
  const stray = [...files].filter((f) => {
    if (f.startsWith("_next/") || f.endsWith(".html") || publicFiles.has(f) || generated.has(f)) return false;
    if (!f.endsWith(".txt")) return true;
    // RSC payloads: about.txt beside about.html, and about/__next.*.txt
    const dir = f.includes("/") ? f.slice(0, f.lastIndexOf("/")) : "";
    const isPayload = pages.has(f.slice(0, -".txt".length)) || (path.posix.basename(f).startsWith("__next.") && (dir === "" || pages.has(dir)));
    return !isPayload;
  });
  if (stray.length) {
    err(`out/ has files that come neither from sites/${site.id}/public nor from the build: ${stray.join(", ")}`);
  }
}

/* For a live site: every old nrdyn.com address that forwards to it (`legacy`
   and `legacyFiles`) must have a page or file here. A "/x/*" entry is for the
   addresses nobody wrote down: the pages nrdyn.com really had below it each
   have an entry of their own. */
export function checkLegacy({ site, files }, err) {
  if (site.status !== "live") return;
  for (const { from, to } of site.legacy ?? []) {
    if (!from.endsWith("/*") && !isPage(files, to)) err(`old address https://nrdyn.com${from} forwards to ${site.host}${to}, which has no page`);
  }
  for (const file of site.legacyFiles ?? []) {
    if (!files.has(file.slice(1))) err(`old address https://nrdyn.com${file} forwards to ${site.host}${file}, which does not exist`);
  }
}

/* nrdyn.com's _redirects sends the old addresses of every live site there. It
   is written by the build, so it differs from lib/sites.json only when another
   _redirects got in its way, or the list changed after the build. No other
   site has one: their forwards are in their netlify.toml. */
export function checkRedirectsFile({ site, sites, files, read }, err) {
  const expected = site.id === "apex" ? redirectsFile(sites) : "";
  const found = files.has("_redirects") ? read("_redirects") : "";
  if (found === expected) return;
  err(
    expected
      ? "_redirects is not the one lib/sites.json asks for (see scripts/forwards.mjs): old addresses would not forward. Build nrdyn.com again"
      : `_redirects: ${site.host} must not have one; put its forwards in its netlify.toml, where the checks read them`,
  );
}

/** Whether a forward from `from` would start at a page or file the site still has. */
function startsAtUsedPath(files, from) {
  if (!from.endsWith("/*")) return resolves(files, from);
  const prefix = from.slice(0, -2);
  return resolves(files, prefix || "/") || [...files].some((f) => `/${f}`.startsWith(`${prefix}/`));
}

/* No forward to another address may start from a page or file this site
   still has: either the forward never fires, or the page is unreachable, and
   both are mistakes. For nrdyn.com the forwards also include the old
   addresses of every live site (their `legacy` and `legacyFiles`): once a site
   is live, nrdyn.com must have dropped the pages it borrowed from it. A
   forward within the site must lead to a page or file it has: one that
   outlived its page would end at a 404. */
export function checkForwards({ site, sites, files, toml }, err) {
  for (const r of toml?.redirects ?? []) {
    if (typeof r.from !== "string" || !r.from.startsWith("/") || typeof r.to !== "string") continue;
    if (!/^https?:\/\//.test(r.to)) {
      if (!r.to.includes(":") && !resolves(files, r.to)) err(`netlify.toml forwards ${r.from} to ${r.to}, which is not a page or file of ${site.host}`);
      continue;
    }
    let to;
    try {
      to = new URL(r.to);
    } catch {
      err(`netlify.toml forwards ${r.from} to "${r.to}", which cannot be read as a URL`);
      continue;
    }
    if (to.host === site.host) continue;
    if (startsAtUsedPath(files, r.from)) err(`netlify.toml forwards ${r.from} to ${r.to}, but ${site.host} still has a page or file there`);
  }
  if (site.id !== "apex") return;
  for (const other of sites) {
    if (other.id === site.id || other.status !== "live") continue;
    for (const from of [...(other.legacy ?? []).map((m) => m.from), ...(other.legacyFiles ?? [])]) {
      if (startsAtUsedPath(files, from)) {
        err(`${other.host} is live, so nrdyn.com${from} forwards there, but nrdyn.com still has a page or file at it: delete the page borrowed from ${other.id}`);
      }
    }
  }
}

export function markerName(folder) {
  return `--nrdyn-scan-${folder.replace(/\//g, "-")}`;
}

export const SOURCE_SHEET = "styles/globals.css";
const SEGMENT = "(?:[A-Za-z0-9_-][A-Za-z0-9_.-]*|\\*)";
// <folder>, then "/**" or nothing, then "/*.<ext>" or "/*.{<ext>,<ext>}"
const SOURCE_GLOB = new RegExp(`^(${SEGMENT}(?:/${SEGMENT})*)(/\\*\\*)?/\\*\\.(?:\\{([a-z0-9]+(?:,[a-z0-9]+)*)\\}|([a-z0-9]+))$`);

// Tailwind reads only the files the @source rules name (its automatic
// detection is off). A rule that stops at one level, such as
// "../components/*.{ts,tsx}", still builds without a warning, and every class
// used only in a subfolder (components/ui/, about/, [slug]/, ...) drops out of
// the CSS. So each rule must have the form "../<folder>/**/*.{ts,tsx}", taking
// in its folder at every depth, and together the rules must take in every file
// of code. The markers (checkMarkers) prove that Tailwind really reads the
// folder each rule names; this proves the rules reach every file below it.
export function checkTailwindSources({ styleSheets = [], codeFiles = [] }, err) {
  if (!styleSheets.some((s) => s.file === SOURCE_SHEET)) return err(`${SOURCE_SHEET} was not read, so the Tailwind sources cannot be checked`);
  const globs = [];
  for (const { file, text } of styleSheets) {
    for (const m of withoutCssComments(text).matchAll(/@source\b([^;]*);/g)) {
      const arg = m[1].trim();
      if (/^(not\s+)?inline\(/.test(arg)) continue; // names classes, not files
      if (file !== SOURCE_SHEET) {
        err(`${file}: @source ${arg}: keep every @source rule in ${SOURCE_SHEET}, where the checks read them`);
        continue;
      }
      const quoted = arg.match(/^(["'])(.*)\1$/);
      const glob = quoted && path.posix.normalize(path.posix.join(path.posix.dirname(file), quoted[2]));
      const form = glob && glob.match(SOURCE_GLOB);
      if (!form) {
        err(
          `${file}: @source ${arg} is not of the form "../<folder>/**/*.{ts,tsx}" (one folder of the repository, ` +
            `"*" allowed for a whole folder name, then every depth below it), so the checks cannot tell which files it takes in`,
        );
        continue;
      }
      const [, folder, everyDepth, exts, ext] = form;
      if (!everyDepth) {
        err(
          `${file}: @source ${arg} takes in only the files directly in ${folder}/, not its subfolders: ` +
            `write "../${folder}/**/*.${exts ? `{${exts}}` : ext}". Tailwind builds either way, and drops the classes used only in a subfolder`,
        );
      }
      globs.push({ dirs: folder.split("/"), everyDepth: Boolean(everyDepth), exts: new Set((exts ?? ext).split(",")) });
    }
  }
  const scanned = (file) => {
    const dirs = file.split("/").slice(0, -1);
    const ext = file.slice(file.lastIndexOf(".") + 1);
    return globs.some((g) =>
      g.exts.has(ext) &&
      (g.everyDepth ? g.dirs.length <= dirs.length : g.dirs.length === dirs.length) &&
      g.dirs.every((d, i) => d === "*" || d === dirs[i]),
    );
  };
  const missed = new Map(); // folder -> its files that no rule takes in
  for (const file of codeFiles) {
    if (scanned(file)) continue;
    if (!markerFolderOf(file)) {
      // directly in the repository root or in sites/<id>/, where no rule of
      // the form above can look; a page may still import it
      const where = file.includes("/") ? `directly in ${file.slice(0, file.lastIndexOf("/"))}/` : "in the repository root";
      const ext = file.slice(file.lastIndexOf(".") + 1);
      const folders = [...new Set(globs.filter((g) => g.exts.has(ext)).map((g) => `${g.dirs.join("/")}/`))];
      err(
        `${file}: no @source rule in ${SOURCE_SHEET} takes in a file ${where}, so Tailwind does not read its class names: ` +
          `move it into a scanned folder${folders.length ? ` (${folders.join(", ")})` : ""}`,
      );
      continue;
    }
    const dir = file.slice(0, file.lastIndexOf("/"));
    missed.set(dir, [...(missed.get(dir) ?? []), file.slice(dir.length + 1)]);
  }
  for (const [dir, files] of missed) {
    err(`${dir}/: no @source rule in ${SOURCE_SHEET} takes in ${files.join(", ")}, so Tailwind does not read the class names there`);
  }
}

// CSS without its comments. Strings are kept whole: a glob such as
// "../lib/**/*.ts" holds both comment delimiters, and is not a comment.
function withoutCssComments(css) {
  let out = "";
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") {
      let end = i + 1;
      while (end < css.length && css[end] !== c && css[end] !== "\n") end += css[end] === "\\" ? 2 : 1;
      out += css.slice(i, end + 1);
      i = end;
    } else if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      if (end === -1) break;
      i = end + 1;
    } else {
      out += c;
    }
  }
  return out;
}

function checkMarkers({ markerFolders, plantedMarkers, css }, err) {
  for (const folder of markerFolders) {
    const name = markerName(folder);
    if (!plantedMarkers.has(folder)) {
      err(`${folder}/ holds code but no Tailwind scan marker: put [${name}:1] in a comment in one of its files`);
    } else if (!css.includes(`{${name}:1}`)) {
      err(`the stylesheet has no rule for [${name}:1], so Tailwind does not scan ${folder}/: add an @source glob for it in styles/globals.css`);
    }
  }
}

function checkDates({ site, dates }, htmlFiles, err) {
  const pages = dates?.[site.id]?.pages;
  if (!pages) return err(`lib/page-dates.json has no dates for ${site.id}: run \`python3 scripts/build-seo.py dates\``);
  for (const [route, e] of Object.entries(pages)) {
    if (e.from !== "git" || !/^\d{4}-\d{2}-\d{2}$/.test(e.date ?? "")) {
      err(`${route}: git supplied no date for ${e.source} (got ${e.date ?? "none"}, ${e.from})`);
    }
  }
  for (const rel of htmlFiles) {
    if (NOT_FOUND.includes(rel)) continue;
    const route = routeOf(rel);
    const group = `${route.replace(/\/[^/]+$/, "")}/*`;
    if (!pages[route] && !pages[group]) err(`${rel}: no page date for ${route}`);
  }
}

function checkNetlify({ site, sites, toml, rootToml, tomlName }, htmlFiles, err) {
  if (!toml) return err(`${tomlName} is missing`);
  const where = tomlName;
  const command = site.id === "apex" ? "npm run build" : `npm run build -- ${site.id}`;
  if (toml.build?.command !== command) err(`${where}: build.command must be "${command}"`);
  if (toml.build?.publish !== `sites/${site.id}/out`) err(`${where}: build.publish must be "sites/${site.id}/out"`);
  if (toml.build?.processing?.skip_processing !== true) err(`${where}: build.processing.skip_processing must be true`);

  const [prefix] = ignoreRule(["\u0000"]).split("\u0000");
  const suffix = " || false";
  const rule = toml.build?.ignore ?? "";
  const needed = site.id === "apex"
    ? ["sites/apex", ...sites.filter((s) => s.status === "hidden").map((s) => `sites/${s.id}`)]
    : [`sites/${site.id}`];
  if (!rule.startsWith(prefix) || !rule.endsWith(suffix)) {
    err(`${where}: build.ignore is not the tested build-skip rule (see ignoreRule in scripts/sites.mjs)`);
  } else {
    const listed = rule.slice(prefix.length, -suffix.length).split(" ");
    const missing = needed.filter((f) => !listed.includes(f));
    if (missing.length) err(`${where}: the build-skip rule must list ${missing.join(", ")}, or changes there will not rebuild ${site.host}`);
  }

  const redirects = toml.redirects ?? [];
  for (const from of ["/404", "/_not-found"]) {
    if (!redirects.some((r) => r.from === from && r.status === 404 && r.force === true)) {
      err(`${where}: no 404 rule for ${from}`);
    }
  }
  // Netlify serves every project at two addresses of its own as well. While a
  // site is hidden they are how it is looked at; once it is live they would be
  // a second public copy of it.
  if (site.status === "live") {
    for (const name of [site.netlifyProject, `main--${site.netlifyProject}`]) {
      const [from, to] = [`https://${name}.netlify.app/*`, `https://${site.host}/:splat`];
      if (!redirects.some((r) => r.from === from && r.to === to && r.status === 301 && r.force === true)) {
        err(`${where}: no forced 301 from ${from} to ${to}, so a second copy of the site stays public there`);
      }
    }
  }
  // The .html file exists, so only a forced rule ever fires: Netlify never
  // forwards from an address that has a file unless the rule says force = true.
  for (const rel of htmlFiles) {
    if (NOT_FOUND.includes(rel)) continue;
    const route = routeOf(rel);
    const from = route === "/" ? "/index.html" : `${route}.html`;
    const rule = redirects.find((r) => r.from === from && r.to === route && r.status === 301);
    if (!rule) err(`${where}: no 301 from ${from} to ${route}`);
    else if (rule.force !== true) err(`${where}: the 301 from ${from} to ${route} needs force = true; without it Netlify serves ${from.slice(1)}, which exists, and never forwards`);
  }
  if (site.id !== "apex" && JSON.stringify(toml.headers) !== JSON.stringify(rootToml?.headers)) {
    err(`${where}: its [[headers]] differ from nrdyn.com's (netlify.toml); they must be the same`);
  }
}

// ─── Checks across sites ───

/** builds: [{ site, files, read, crossRefs }] for every site. */
export function checkCross(builds, sites) {
  const errors = [];
  const byHost = new Map(builds.map((b) => [b.site.host, b]));
  for (const b of builds) {
    for (const ref of b.crossRefs) {
      const u = new URL(ref.url);
      const target = byHost.get(u.host);
      if (!target) {
        errors.push(`${b.site.host}: ${ref.rel} uses ${ref.url}, but ${u.host} was not built`);
      } else if (target.site.status === "hidden") {
        errors.push(`${b.site.host}: ${ref.rel} ${ref.kind === "link" ? "links to" : "names"} ${ref.url}, on hidden ${u.host}`);
      } else {
        const pathname = decodedPath(u);
        if (pathname === null) errors.push(`${b.site.host}: ${ref.rel} uses ${ref.url}, which has a malformed %-escape`);
        else if (!resolves(target.files, pathname)) errors.push(`${b.site.host}: ${ref.rel} uses ${ref.url}, which is not a page or file of ${u.host}`);
        else if (ref.kind === "link" && u.hash) {
          const lacking = missingSection(target, u);
          if (lacking) errors.push(`${b.site.host}: ${ref.rel} links to ${ref.url}, but ${lacking} on ${u.host} has no element with id="${u.hash.slice(1)}"`);
        }
      }
    }
    // Each site's own check already stops on these; repeated here so that
    // --cross on its own reports them too.
    for (const problem of hiddenMentions({ ...b, sites })) errors.push(`${b.site.host}: ${problem}`);
  }
  return errors;
}

// ─── Command line ───

/**
 * Every file of code a site can compile, as paths relative to the repository
 * (`root`, for the tests): at any depth below every top-level folder except
 * those that hold no page code, and below every folder of sites/<id>/ except
 * the generated ones and files/; and the files directly in the root and in
 * each sites/<id>/, since a page can import those too. Config files
 * (next.config.*, *.config.{js,mjs,cjs,ts}, such as eslint.config.mjs) and
 * .d.ts files (next-env.d.ts) hold no class names and are left out.
 */
export function codeFiles(root = ROOT) {
  const skipTop = new Set(["node_modules", "sites", "scripts", "tools", "styles", "public-shared"]);
  const skipSite = new Set(["out", ".next", "public", "files", "node_modules"]);
  const isCode = (name) => /\.(tsx?|jsx?|mjs|cjs)$/.test(name) && !name.endsWith(".d.ts");
  const found = [];
  const add = (folder) => {
    for (const f of listFiles(path.join(root, folder))) {
      if (isCode(f) && !/(^|\/)(node_modules|\.next|out|public)\//.test(f)) found.push(`${folder}/${f}`);
    }
  };
  const addLoose = (entries, folder) => {
    for (const e of entries) {
      if (e.isFile() && isCode(e.name) && !/^next\.config\.|\.config\.(js|mjs|cjs|ts)$/.test(e.name)) found.push(folder ? `${folder}/${e.name}` : e.name);
    }
  };
  const top = fs.readdirSync(root, { withFileTypes: true });
  addLoose(top, "");
  for (const e of top) {
    if (e.isDirectory() && !skipTop.has(e.name) && !e.name.startsWith(".")) add(e.name);
  }
  for (const s of fs.readdirSync(path.join(root, "sites"), { withFileTypes: true })) {
    if (!s.isDirectory()) continue;
    const entries = fs.readdirSync(path.join(root, "sites", s.name), { withFileTypes: true });
    addLoose(entries, `sites/${s.name}`);
    for (const e of entries) {
      if (e.isDirectory() && !skipSite.has(e.name) && !e.name.startsWith(".")) add(`sites/${s.name}/${e.name}`);
    }
  }
  return found.sort();
}

/**
 * The folder whose marker covers a file of code: its top-level folder, or
 * sites/<id>/<folder>. Null for a file directly in the root or in sites/<id>/,
 * which is in no such folder (checkTailwindSources reports it).
 */
function markerFolderOf(file) {
  const parts = file.split("/");
  const depth = parts[0] === "sites" ? 3 : 1;
  return parts.length > depth ? parts.slice(0, depth).join("/") : null;
}

function plantedMarkers(files) {
  const planted = new Set();
  for (const file of files) {
    const folder = markerFolderOf(file);
    if (folder && !planted.has(folder) && fs.readFileSync(path.join(ROOT, file), "utf8").includes(`[${markerName(folder)}:1]`)) planted.add(folder);
  }
  return planted;
}

function styleSheets() {
  return listFiles(path.join(ROOT, "styles"))
    .filter((f) => f.endsWith(".css"))
    .map((f) => ({ file: `styles/${f}`, text: fs.readFileSync(path.join(ROOT, "styles", f), "utf8") }));
}

export function loadBuild(id) {
  const site = siteById(id);
  const out = path.join(siteDir(id), "out");
  if (!fs.existsSync(path.join(out, "index.html"))) throw new Error(`sites/${id}/out has no index.html: build ${id} first`);
  const files = new Set(listFiles(out));
  const read = (rel) => fs.readFileSync(path.join(out, rel), "utf8");
  return { site, out, files, read };
}

function checkBuiltSite(id) {
  const build = loadBuild(id);
  const tomlFile = netlifyTomlPath(id);
  const code = codeFiles();
  const ctx = {
    ...build,
    sites: SITES,
    toml: fs.existsSync(tomlFile) ? readToml(tomlFile) : null,
    tomlName: path.relative(ROOT, tomlFile),
    rootToml: readToml(path.join(ROOT, "netlify.toml")),
    dates: JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "page-dates.json"), "utf8")),
    css: [...build.files].filter((f) => f.startsWith("_next/") && f.endsWith(".css")).map(build.read).join("\n"),
    publicFiles: new Set(listFiles(path.join(siteDir(id), "public"))),
    styleSheets: styleSheets(),
    codeFiles: code,
    markerFolders: [...new Set(code.map(markerFolderOf).filter(Boolean))].sort(),
    plantedMarkers: plantedMarkers(code),
  };
  return { ...build, ...checkSite(ctx) };
}

function report(label, errors) {
  if (!errors.length) {
    console.log(`check: ${label}: all checks passed`);
    return;
  }
  console.error(`check: ${label}: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`);
  process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const arg = process.argv[2];
  try {
    if (arg === "--cross") {
      const builds = SITES.map((s) => checkBuiltSite(s.id));
      report("across sites", checkCross(builds, SITES));
    } else if (arg) {
      const { site, files, errors } = checkBuiltSite(arg);
      const pages = [...files].filter((f) => f.endsWith(".html")).length;
      report(`${site.host} (${pages} pages)`, errors);
    } else {
      console.error("usage: node scripts/check.mjs <id> | --cross");
      process.exitCode = 2;
    }
  } catch (e) {
    console.error(`check: ${e.message}`);
    process.exitCode = 1;
  }
}
