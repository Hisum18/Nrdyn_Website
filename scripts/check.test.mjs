// Tests for scripts/check.mjs and scripts/forwards.mjs, on small made-up
// sites: each check must pass a correct site and fail the mistake it exists
// for. Some of these mistakes cannot happen in today's builds (no site is
// hidden now, so nrdyn.com borrows no pages), which is exactly why they are
// tested here: the next new site starts out hidden.
//
//   node --test scripts/check.test.mjs      (part of npm run build:all)
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { SOURCE_SHEET, checkCross, checkSite, checkTailwindSources, codeFiles, markerName } from "./check.mjs";
import { forwards, redirectsFile, spellings } from "./forwards.mjs";
import { ROOT, SITES, ignoreRule, netlifyTomlPath, readToml } from "./sites.mjs";

const HEADERS = [{ for: "/*", values: { "X-Content-Type-Options": "nosniff" } }];
const SHEETS = [{ file: SOURCE_SHEET, text: '@import "tailwindcss" source(none);\n@source "../lib/**/*.{ts,tsx}";\n' }];

const apex = { id: "apex", name: "Nrdyn", host: "nrdyn.com", netlifyProject: "nrdyn", status: "live", devPort: 3000, legacy: [] };
const training = {
  id: "training", name: "Nrdyn Training", host: "training.nrdyn.com", netlifyProject: "nrdyn-training",
  status: "hidden", devPort: 3002,
  legacy: [{ from: "/training", to: "/" }, { from: "/training/rhcsa", to: "/rhcsa" }, { from: "/training/*", to: "/:splat" }],
  legacyFiles: ["/og-training.png"],
};
const ai = { id: "ai", name: "Nrdyn AI", host: "ai.nrdyn.com", netlifyProject: "nrdyn-ai", status: "hidden", devPort: 3001, legacy: [{ from: "/custom-ai-solutions", to: "/" }] };

function page({ robots, canonical, links = [], images = [], ids = [], jsonLd } = {}) {
  return [
    "<!DOCTYPE html><html><head>",
    robots ? `<meta name="robots" content="${robots}"/>` : "",
    canonical ? `<link rel="canonical" href="${canonical}"/>` : "",
    "</head><body>",
    ...links.map((href) => `<a href="${href}">x</a>`),
    ...images.map((src) => `<img src="${src}" alt=""/>`),
    ...ids.map((id) => `<section class="x" id="${id}"></section>`),
    jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : "",
    "</body></html>",
  ].join("");
}

function tomlFor(site, routes, { folders, redirects = [] } = {}) {
  return {
    build: {
      command: site.id === "apex" ? "npm run build" : `npm run build -- ${site.id}`,
      publish: `sites/${site.id}/out`,
      ignore: ignoreRule(folders ?? (site.id === "apex" ? ["sites/apex", "sites/training"] : [`sites/${site.id}`])),
      processing: { skip_processing: true },
    },
    redirects: [
      ...(site.status === "live" ? [site.netlifyProject, `main--${site.netlifyProject}`] : []).map((name) => (
        { from: `https://${name}.netlify.app/*`, to: `https://${site.host}/:splat`, status: 301, force: true })),
      { from: "/404", to: "/404.html", status: 404, force: true },
      { from: "/_not-found", to: "/404.html", status: 404, force: true },
      ...routes.map((r) => ({ from: r === "/" ? "/index.html" : `${r}.html`, to: r, status: 301, force: true })),
      ...redirects,
    ],
    headers: HEADERS,
  };
}

/** A small live nrdyn.com that passes every check. */
function liveCtx({ sites = [apex, training], pages: extraPages = {}, routes: extraRoutes = [], ...over } = {}) {
  const pages = {
    "index.html": page({ robots: "index, follow", canonical: "https://nrdyn.com", links: ["/about", "#faq", "https://nrdyn.com/about"], ids: ["faq"] }),
    "about.html": page({ robots: "index, follow", canonical: "https://nrdyn.com/about", links: ["/"], images: ["/logo.png"] }),
    "thanks.html": page({ robots: "noindex, follow" }),
    "404.html": page({ robots: "noindex" }),
    "_not-found.html": page({ robots: "noindex" }),
    ...extraPages,
  };
  const other = {
    "logo.png": "",
    "llms.txt": "[Nrdyn](https://nrdyn.com/), [about](https://nrdyn.com/about): see https://nrdyn.com/llms-full.txt.\n", "llms-full.txt": "",
    ...(redirectsFile(sites) ? { "_redirects": redirectsFile(sites) } : {}),
    "robots.txt": "User-agent: *\nAllow: /\nSitemap: https://nrdyn.com/sitemap.xml\n",
    "sitemap.xml": "<urlset><url><loc>https://nrdyn.com/</loc></url><url><loc>https://nrdyn.com/about</loc></url></urlset>",
  };
  const all = { ...pages, ...other };
  const routes = ["/", "/about", "/thanks", ...extraRoutes];
  const dated = (rs) => Object.fromEntries(rs.map((r) => [r, { date: "2026-01-02", source: "x.tsx", from: "git" }]));
  return {
    site: apex,
    sites,
    files: new Set(Object.keys(all)),
    read: (rel) => all[rel],
    toml: tomlFor(apex, routes),
    rootToml: tomlFor(apex, routes),
    tomlName: "netlify.toml",
    publicFiles: new Set(["logo.png", "llms.txt", "robots.txt"]),
    dates: { apex: { pages: dated(["/", "/about", "/thanks", ...extraRoutes]) } },
    css: `.a{--nrdyn-scan-lib:1}`,
    styleSheets: SHEETS,
    codeFiles: ["lib/site.ts"],
    markerFolders: ["lib"],
    plantedMarkers: new Set(["lib"]),
    ...over,
  };
}

/** A small hidden training site that passes every check. */
function hiddenCtx(over = {}) {
  const pages = {
    "index.html": page({ robots: "noindex, nofollow", links: ["/rhcsa", "https://nrdyn.com/about"], images: ["/og-training.png"] }),
    "rhcsa.html": page({
      robots: "noindex, nofollow",
      links: ["/"],
      jsonLd: { "@graph": [
        { "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/" },
        { "@id": "https://training.nrdyn.com/rhcsa#webpage", publisher: { "@id": "https://nrdyn.com/#organization" } },
      ] },
    }),
    "404.html": page({ robots: "noindex" }),
    "_not-found.html": page({ robots: "noindex" }),
  };
  const other = {
    "og-training.png": "",
    "robots.txt": "User-agent: *\nAllow: /\n",
    "_headers": "/*\n  X-Robots-Tag: noindex\n",
  };
  const all = { ...pages, ...other };
  const routes = ["/", "/rhcsa"];
  return {
    site: training,
    sites: [apex, training],
    files: new Set(Object.keys(all)),
    read: (rel) => all[rel],
    toml: tomlFor(training, routes),
    rootToml: { headers: HEADERS },
    tomlName: "sites/training/netlify.toml",
    publicFiles: new Set(["og-training.png"]),
    dates: { training: { pages: { "/": { date: "2026-01-02", source: "a", from: "git" }, "/*": { date: "2026-01-02", source: "b", from: "git" } } } },
    css: "",
    styleSheets: SHEETS,
    codeFiles: [],
    markerFolders: [],
    plantedMarkers: new Set(),
    ...over,
  };
}

const errorsOf = (ctx) => checkSite(ctx).errors;
const fails = (ctx, pattern) => {
  const errors = errorsOf(ctx);
  assert.ok(errors.some((e) => pattern.test(e)), `expected an error matching ${pattern}, got:\n  ${errors.join("\n  ") || "(none)"}`);
};

test("a correct live site and a correct hidden site pass", () => {
  assert.deepEqual(errorsOf(liveCtx()), []);
  assert.deepEqual(errorsOf(hiddenCtx()), []);
});

test("a broken internal link fails", () => {
  fails(liveCtx({ pages: { "index.html": page({ canonical: "https://nrdyn.com", links: ["/abuot"] }) } }), /\/abuot does not resolve/);
  fails(liveCtx({ pages: { "index.html": page({ canonical: "https://nrdyn.com", links: ["https://nrdyn.com/nowhere"] }) } }), /nowhere does not resolve/);
});

test("a link to a section the page does not have fails, on this page and on another", () => {
  const home = (links) => liveCtx({ pages: { "index.html": page({ robots: "index, follow", canonical: "https://nrdyn.com", links, ids: ["faq", "a&b"] }) } });
  assert.deepEqual(errorsOf(home(["#faq", "/#faq", "https://nrdyn.com/#faq", "#", "#top", "#a&b", "/logo.png#x"])), []);
  fails(home(["#pricing"]), /^index\.html: links to #pricing, but index\.html has no element with id="pricing"$/);
  fails(home(["/about#faq"]), /^index\.html: links to \/about#faq, but about\.html has no element with id="faq"$/);
  // named in a script or in an attribute's text, not on an element
  const named = '<html><head><meta name="robots" content="index"/><link rel="canonical" href="https://nrdyn.com"/></head><body><a href="#x">x</a><script>const s = \'<p id="x">\';</script></body></html>';
  fails(liveCtx({ pages: { "index.html": named } }), /links to #x, but index\.html has no element/);
});

test("a missing image, or one from another address, fails", () => {
  fails(liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about", images: ["/missing.webp"] }) } }), /missing\.webp does not resolve/);
  fails(hiddenCtx({ read: (rel) => (rel === "index.html" ? page({ robots: "noindex", images: ["https://nrdyn.com/logo.png"] }) : hiddenCtx().read(rel)) }), /CSP/);
});

test("a wrong or missing canonical fails; a hidden site's canonical fails", () => {
  fails(liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/contact" }) } }), /canonical is https:\/\/nrdyn\.com\/contact/);
  fails(liveCtx({ pages: { "about.html": page({}) } }), /no canonical/);
  fails(hiddenCtx({ read: (rel) => (rel === "rhcsa.html" ? page({ robots: "noindex", canonical: "https://training.nrdyn.com/rhcsa" }) : hiddenCtx().read(rel)) }), /no canonical/);
  // home with and without its final slash is the same address
  assert.deepEqual(errorsOf(liveCtx({ pages: { "index.html": page({ canonical: "https://nrdyn.com/" }) } })), []);
});

test("noindex: required on every hidden page, refused on a live site's indexable pages", () => {
  fails(hiddenCtx({ read: (rel) => (rel === "rhcsa.html" ? page({ robots: "index, follow" }) : hiddenCtx().read(rel)) }), /has no noindex/);
  fails(liveCtx({ pages: { "about.html": page({ robots: "noindex", canonical: "https://nrdyn.com/about" }) } }), /noindex on a page of a live site/);
  fails(liveCtx({ pages: { "404.html": page({}) } }), /not-found page must be noindex/);
});

test("a hidden site's crawl files: robots must let crawlers in, no sitemap", () => {
  const base = hiddenCtx();
  fails({ ...base, read: (rel) => (rel === "robots.txt" ? "User-agent: *\nDisallow: /\n" : base.read(rel)) }, /let every crawler in|disallows/);
  fails({ ...base, files: new Set([...base.files, "sitemap.xml"]), read: (rel) => (rel === "sitemap.xml" ? "" : base.read(rel)) }, /must not publish/);
  fails({ ...base, files: new Set([...base.files].filter((f) => f !== "_headers")) }, /X-Robots-Tag/);
});

test("a file in out/ that neither public/ nor the build explains fails", () => {
  const base = liveCtx();
  assert.deepEqual(errorsOf({ ...base, files: new Set([...base.files, "about.txt", "about/__next._full.txt", "_next/static/a.js"]) }), []);
  fails({ ...base, files: new Set([...base.files, "static/llms.txt"]) }, /neither from sites\/apex\/public nor from the build: static\/llms\.txt/);
});

test("a structured-data reference to a node the page does not define fails", () => {
  const jsonLd = { "@graph": [{ "@id": "https://nrdyn.com/about#webpage", about: { "@id": "https://nrdyn.com/#organization" } }] };
  fails(liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about", jsonLd }) } }), /refers to https:\/\/nrdyn\.com\/#organization/);
});

test("malformed JSON-LD, %-escapes, character references and URLs are reported with their page, and the rest still runs", () => {
  const about = page({ canonical: "https://nrdyn.com/about", links: ["/contact%E0%A4%A", "/about&#99999999;"] })
    .replace("</body>", '<script type="application/ld+json">{,</script></body>');
  const base = liveCtx({ pages: { "about.html": about, "index.html": page({ canonical: "https://nrdyn.com", links: ["/abuot"] }) } });
  const ctx = {
    ...base,
    read: (rel) => (rel === "sitemap.xml" ? "<urlset><url><loc>https://nrdyn.com/</loc></url><url><loc>not a url</loc></url></urlset>" : base.read(rel)),
    toml: { ...base.toml, redirects: [...base.toml.redirects, { from: "/old", to: "https://", status: 301 }] },
  };
  const errors = errorsOf(ctx).join("\n"); // throws, and fails the test, if any of these stops the check
  assert.match(errors, /^about\.html: JSON-LD block 1 is not valid JSON \(.+\)$/m);
  assert.match(errors, /^about\.html: link \/contact%E0%A4%A has a malformed %-escape$/m);
  assert.match(errors, /^about\.html: link \/about\uFFFD does not resolve/m);
  assert.match(errors, /^sitemap\.xml lists "not a url", which cannot be read as a URL$/m);
  assert.match(errors, /^netlify\.toml forwards \/old to "https:\/\/", which cannot be read as a URL$/m);
  assert.match(errors, /^index\.html: link \/abuot does not resolve/m);
  // across sites: a link to a live site with a malformed %-escape
  const sites = [apex, { ...training, status: "live" }];
  const from = liveCtx({ sites, pages: { "about.html": page({ canonical: "https://nrdyn.com/about", links: ["https://training.nrdyn.com/%E0%A4%A"] }) } });
  const target = { ...hiddenCtx(), site: sites[1], sites };
  const cross = checkCross([{ ...from, ...checkSite(from) }, { ...target, crossRefs: [] }], sites).join("\n");
  assert.match(cross, /nrdyn\.com: about\.html uses https:\/\/training\.nrdyn\.com\/%E0%A4%A, which has a malformed %-escape/);
});

test("a page without a date from git fails", () => {
  const ctx = liveCtx();
  ctx.dates.apex.pages["/about"] = { date: "2026-12-19", source: "about.tsx", from: "today, dev server only" };
  fails(ctx, /git supplied no date/);
  delete ctx.dates.apex.pages["/about"];
  fails(ctx, /no page date for \/about/);
});

test("a folder Tailwind does not scan fails, and so does a folder without its marker", () => {
  fails(liveCtx({ markerFolders: ["lib", "sites/apex/app"], plantedMarkers: new Set(["lib", "sites/apex/app"]) }), /does not scan sites\/apex\/app/);
  fails(liveCtx({ markerFolders: ["lib", "hooks"], css: `{${markerName("lib")}:1}{${markerName("hooks")}:1}`, plantedMarkers: new Set(["lib"]) }), /hooks\/ holds code but no Tailwind scan marker/);
});

test("Tailwind's @source rules must take in every file of code, at every depth", () => {
  const sheet = (...rules) => [{ file: SOURCE_SHEET, text: `/* @source "../ignored/*.tsx"; in a comment */\n${rules.join("\n")}\n@source inline("transform");` }];
  const files = ["components/root-layout.tsx", "components/ui/button.tsx", "sites/apex/app/layout.tsx", "sites/apex/app/about/page.tsx", "sites/training/app/[slug]/page.tsx"];
  const errorsFor = (styleSheets, codeFiles = files) => {
    const errors = [];
    checkTailwindSources({ styleSheets, codeFiles }, (m) => errors.push(m));
    return errors;
  };
  const good = ['@source "../components/**/*.{ts,tsx}";', '@source "../sites/*/app/**/*.{ts,tsx}";'];
  assert.deepEqual(errorsFor(sheet(...good)), []);

  // a rule that stops at one level: the build passes, the subfolders' classes vanish
  const shallowComponents = errorsFor(sheet('@source "../components/*.{ts,tsx}";', good[1])).join("\n");
  assert.match(shallowComponents, /@source "\.\.\/components\/\*\.\{ts,tsx\}" takes in only the files directly in components\/, not its subfolders: write "\.\.\/components\/\*\*\/\*\.\{ts,tsx\}"/);
  assert.match(shallowComponents, /components\/ui\/: no @source rule .* takes in button\.tsx/);
  assert.doesNotMatch(shallowComponents, /^components\/: /m); // the files it does take in
  const shallowApp = errorsFor(sheet(good[0], '@source "../sites/*/app/*.{ts,tsx}";')).join("\n");
  assert.match(shallowApp, /sites\/apex\/app\/about\/: no @source rule/);
  assert.match(shallowApp, /sites\/training\/app\/\[slug\]\/: no @source rule/);
  assert.doesNotMatch(shallowApp, /^sites\/apex\/app\/: /m);
  // a folder no rule names, or a kind of file the rule leaves out
  assert.match(errorsFor(sheet(good[0])).join("\n"), /sites\/apex\/app\/: no @source rule .* takes in layout\.tsx/);
  assert.match(errorsFor(sheet(...good), [...files, "components/legacy.jsx"]).join("\n"), /components\/: no @source rule .* takes in legacy\.jsx/);
  // forms the check cannot read stop the build rather than pass
  for (const rule of ['@source not "../components/ui/**/*.tsx";', '@source "../sites/*/app";', '@source "../../elsewhere/**/*.tsx";']) {
    assert.match(errorsFor(sheet(...good, rule)).join("\n"), /is not of the form/, rule);
  }
  assert.match(errorsFor([...sheet(...good), { file: "styles/pages.css", text: '@source "../hooks/**/*.ts";' }]).join("\n"), /keep every @source rule in styles\/globals\.css/);
  assert.match(errorsFor([]).join("\n"), /styles\/globals\.css was not read/);
  // and the whole site check stops on it
  fails(liveCtx({ codeFiles: ["lib/site.ts", "lib/extra/more.ts"], styleSheets: [{ file: SOURCE_SHEET, text: '@source "../lib/*.{ts,tsx}";' }] }), /lib\/extra\/: no @source rule/);
});

test("the repository's own @source rules take in every file of code", () => {
  const styleSheets = fs.readdirSync(path.join(ROOT, "styles")).filter((f) => f.endsWith(".css"))
    .map((f) => ({ file: `styles/${f}`, text: fs.readFileSync(path.join(ROOT, "styles", f), "utf8") }));
  const files = codeFiles();
  assert.ok(files.includes("components/ui/button.tsx") && files.includes("sites/training/app/[slug]/page.tsx"), files.join(", "));
  assert.ok(!files.some((f) => /\.config\.(ts|mjs)$|\.d\.ts$/.test(f)), "config and declaration files are not code a page renders");
  const errors = [];
  checkTailwindSources({ styleSheets, codeFiles: files }, (m) => errors.push(m));
  assert.deepEqual(errors, []);
});

test("a file of code directly in the root or in sites/<id>/ is in no @source rule, and must move into a scanned folder", () => {
  // A page can import such a file, so its class names count, but no rule of
  // the form "../<folder>/**/*.{ts,tsx}" can take it in.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "nrdyn-code-files-"));
  try {
    for (const rel of [
      // left out: config files, declarations, and files that are not code
      "eslint.config.mjs", "postcss.config.mjs", "next-env.d.ts", "tsconfig.json",
      "sites/apex/next.config.ts", "sites/apex/next-env.d.ts", "sites/training/next.config.mjs", "sites/training/vitest.config.ts",
      // code
      "promo.tsx", "components/nav.tsx", "sites/apex/promo.tsx", "sites/apex/app/page.tsx", "sites/training/banner.jsx",
    ]) {
      fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
      fs.writeFileSync(path.join(root, rel), "");
    }
    const files = codeFiles(root);
    assert.deepEqual(files, ["components/nav.tsx", "promo.tsx", "sites/apex/app/page.tsx", "sites/apex/promo.tsx", "sites/training/banner.jsx"]);
    const styleSheets = [{ file: SOURCE_SHEET, text: '@source "../components/**/*.{ts,tsx}";\n@source "../sites/*/app/**/*.{ts,tsx}";' }];
    const errors = [];
    checkTailwindSources({ styleSheets, codeFiles: files }, (m) => errors.push(m));
    const unread = "so Tailwind does not read its class names: move it into a scanned folder";
    assert.deepEqual(errors, [
      `promo.tsx: no @source rule in styles/globals.css takes in a file in the repository root, ${unread} (components/, sites/*/app/)`,
      `sites/apex/promo.tsx: no @source rule in styles/globals.css takes in a file directly in sites/apex/, ${unread} (components/, sites/*/app/)`,
      `sites/training/banner.jsx: no @source rule in styles/globals.css takes in a file directly in sites/training/, ${unread}`,
    ]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
  // and the whole site check stops on it
  fails(liveCtx({ codeFiles: ["lib/site.ts", "sites/apex/promo.tsx"] }), /^sites\/apex\/promo\.tsx: no @source rule .* directly in sites\/apex\/, .* move it into a scanned folder \(lib\/\)$/);
});

test("netlify.toml: build-skip rule, 404 rules and .html forwards are required", () => {
  const ctx = liveCtx();
  fails({ ...ctx, toml: tomlFor(apex, ["/", "/about", "/thanks"], { folders: ["sites/apex"] }) }, /must list sites\/training/);
  fails({ ...ctx, toml: { ...ctx.toml, redirects: ctx.toml.redirects.filter((r) => r.from !== "/_not-found") } }, /no 404 rule for \/_not-found/);
  fails({ ...ctx, toml: { ...ctx.toml, redirects: ctx.toml.redirects.filter((r) => r.from !== "/about.html") } }, /no 301 from \/about\.html/);
  // about.html exists, so an unforced rule would never fire
  const unforced = ctx.toml.redirects.map(({ force, ...r }) => (r.from === "/about.html" ? r : { ...r, force }));
  fails({ ...ctx, toml: { ...ctx.toml, redirects: unforced } }, /301 from \/about\.html to \/about needs force = true/);
  const h = hiddenCtx();
  fails({ ...h, toml: { ...h.toml, headers: [] } }, /\[\[headers\]\] differ/);
});

// After the switch: training is live, nrdyn.com forwards its old addresses there.
const liveTraining = { ...training, status: "live" };

function switchedTrainingCtx(extraPages = {}) {
  const base = hiddenCtx();
  const pages = {
    "index.html": page({ robots: "index, follow", canonical: "https://training.nrdyn.com" }),
    "rhcsa.html": page({ robots: "index, follow", canonical: "https://training.nrdyn.com/rhcsa" }),
    "404.html": page({ robots: "noindex" }),
    "_not-found.html": page({ robots: "noindex" }),
    "llms.txt": "", "llms-full.txt": "", "og-training.png": "",
    "robots.txt": "User-agent: *\nAllow: /\nSitemap: https://training.nrdyn.com/sitemap.xml\n",
    "sitemap.xml": "<loc>https://training.nrdyn.com/</loc><loc>https://training.nrdyn.com/rhcsa</loc>",
    ...extraPages,
  };
  return {
    ...base,
    site: liveTraining,
    sites: [apex, liveTraining],
    files: new Set(Object.keys(pages).filter((k) => pages[k] !== undefined)),
    read: (rel) => pages[rel],
    toml: tomlFor(liveTraining, ["/", "/rhcsa"]),
    publicFiles: new Set(["llms.txt", "og-training.png"]), // its robots.txt is written by the build
  };
}

test("every old address that forwards to a live site has a page there", () => {
  assert.deepEqual(errorsOf(switchedTrainingCtx()), []);
  fails(switchedTrainingCtx({ "rhcsa.html": undefined }), /nrdyn\.com\/training\/rhcsa forwards to training\.nrdyn\.com\/rhcsa, which has no page/);
  fails(switchedTrainingCtx({ "index.html": undefined }), /nrdyn\.com\/training forwards to training\.nrdyn\.com\/, which has no page/);
  fails(switchedTrainingCtx({ "og-training.png": undefined }), /nrdyn\.com\/og-training\.png forwards to training\.nrdyn\.com\/og-training\.png, which does not exist/);
});

test("a live site forwards its netlify.app addresses; a hidden one is looked at there", () => {
  const ctx = switchedTrainingCtx();
  fails({ ...ctx, toml: { ...ctx.toml, redirects: ctx.toml.redirects.filter((r) => !r.from.includes("//main--")) } }, /no forced 301 from https:\/\/main--nrdyn-training\.netlify\.app\/\* to https:\/\/training\.nrdyn\.com\/:splat/);
  assert.ok(!hiddenCtx().toml.redirects.some((r) => r.from.includes("netlify.app")));
});

test("nrdyn.com's _redirects is what the list asks for, and no other site has one", () => {
  const sites = [apex, liveTraining];
  const switched = liveCtx({ sites });
  assert.deepEqual(errorsOf(switched), []);
  const without = new Set([...switched.files].filter((f) => f !== "_redirects"));
  fails({ ...switched, files: without }, /^_redirects is not the one lib\/sites\.json asks for/);
  fails({ ...switched, read: (rel) => (rel === "_redirects" ? "/training  https://elsewhere.example/  301!\n" : switched.read(rel)) }, /^_redirects is not the one/);
  const other = switchedTrainingCtx();
  fails({ ...other, files: new Set([...other.files, "_redirects"]), read: (rel) => (rel === "_redirects" ? "/x /y\n" : other.read(rel)) }, /^_redirects: training\.nrdyn\.com must not have one/);
});

test("llms.txt gives only addresses that exist, on this site and on the others", () => {
  const sites = [apex, liveTraining];
  const saying = (text) => { const base = liveCtx({ sites }); return { ...base, read: (rel) => (rel === "llms.txt" ? text : base.read(rel)) }; };
  // an address that has moved away still forwards, but this file must give the new one
  fails(saying("[Training](https://nrdyn.com/training): courses."), /^llms\.txt gives https:\/\/nrdyn\.com\/training, which is not a page or file of nrdyn\.com$/);
  const build = (ctx) => ({ ...ctx, ...checkSite(ctx) });
  assert.deepEqual(checkCross([build(saying("https://training.nrdyn.com/rhcsa.")), build(switchedTrainingCtx())], sites), []);
  assert.match(checkCross([build(saying("https://training.nrdyn.com/rhcs")), build(switchedTrainingCtx())], sites).join("\n"), /nrdyn\.com: llms\.txt uses https:\/\/training\.nrdyn\.com\/rhcs, which is not a page/);
});

/** Where the generated rules send a path: Netlify's first match, a final "/" ignored, capitals not. */
function landing(rules, pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  for (const { from, to } of rules) {
    if (from === path) return to;
    if (from.endsWith("/*") && path.startsWith(from.slice(0, -1))) return to.replace(":splat", path.slice(from.length - 1));
  }
  return null;
}

test("every address nrdyn.com served for the four businesses forwards to its new address in one step", () => {
  // Written out by hand on purpose. These were public, so the test must not
  // change when lib/sites.json does.
  const pages = {
    "/custom-ai-solutions": "https://ai.nrdyn.com/",
    "/training": "https://training.nrdyn.com/",
    "/training/nvidia-agentic-ai": "https://training.nrdyn.com/nvidia-agentic-ai",
    "/training/rhcsa": "https://training.nrdyn.com/rhcsa",
    "/training/rhce": "https://training.nrdyn.com/rhce",
    "/training/ansible": "https://training.nrdyn.com/ansible",
    "/training/ccna": "https://training.nrdyn.com/ccna",
    "/training/aws-saa": "https://training.nrdyn.com/aws-saa",
    "/training/gcp": "https://training.nrdyn.com/gcp",
    "/digital-marketing": "https://marketing.nrdyn.com/",
    "/products": "https://products.nrdyn.com/",
    "/aldyn": "https://products.nrdyn.com/",
  };
  const files = {
    "ai.nrdyn.com": ["og-custom-ai.png"], "training.nrdyn.com": ["og-training.png"], "marketing.nrdyn.com": ["og-marketing.png"],
    "products.nrdyn.com": [
      "og-aldyn.png", "aldyn-laptop-overview.webp", "aldyn-shot-cases.webp", "aldyn-shot-deadlines.webp", "aldyn-shot-defense.webp", "aldyn-shot-inbox.webp",
      "fasih-icon.webp", "fasih-phone-dictionary.webp", "fasih-phone-library.webp", "fasih-phone-today.webp",
      "goaldyn-icon.webp", "goaldyn-phone-focus.webp", "goaldyn-phone-habits.webp", "goaldyn-phone-tasks.webp",
    ],
  };
  const rules = forwards();
  for (const [old, address] of Object.entries(pages)) {
    for (const form of [old, `${old}/`, `${old}.html`, old.toUpperCase()]) assert.equal(landing(rules, form), address, form);
  }
  for (const [host, names] of Object.entries(files)) for (const name of names) assert.equal(landing(rules, `/${name}`), `https://${host}/${name}`);
  for (const form of ["/Training", "/Digital-Marketing", "/Digital-Marketing.html", "/Custom-AI-Solutions", "/Custom-Ai-Solutions", "/Products", "/Aldyn"]) {
    assert.equal(landing(rules, form), pages[form.toLowerCase().replace(".html", "")], form);
  }
  // below /training/, what no rule names goes along unchanged: the new site answers it
  assert.equal(landing(rules, "/training/RHCSA"), "https://training.nrdyn.com/RHCSA");
  assert.equal(landing(rules, "/Training/a/b"), "https://training.nrdyn.com/a/b");
  // nrdyn.com's own addresses stay, and so does what only looks like an old one
  for (const own of ["/", "/about", "/contact", "/privacy", "/thanks", "/index.html", "/aldyn-mark.webp", "/logo.png", "/llms.txt", "/robots.txt", "/trainings", "/products/x", "/digital-marketing/x"]) {
    assert.equal(landing(rules, own), null, own);
  }
});

test("forwards: only live sites, pages before folders, no address twice", () => {
  assert.deepEqual(forwards([apex, training]), []); // hidden: nrdyn.com still serves its pages
  assert.equal(redirectsFile([apex, training]), "");
  const from = forwards([apex, liveTraining]).map((r) => r.from);
  assert.ok(from.indexOf("/training/*") > from.indexOf("/training/rhcsa.html"), "a folder's rule must come after the pages below it");
  assert.equal(new Set(from).size, from.length);
  assert.deepEqual(spellings("/custom-ai-solutions"), ["/custom-ai-solutions", "/Custom-Ai-Solutions", "/Custom-AI-Solutions", "/CUSTOM-AI-SOLUTIONS"]);
  assert.deepEqual(spellings("/training/aws-saa"), ["/training/aws-saa", "/Training/Aws-Saa", "/TRAINING/AWS-SAA"]);
  const twice = { ...ai, status: "live", legacy: [{ from: "/training", to: "/" }] };
  assert.throws(() => forwards([apex, twice, liveTraining]), /\/training is an old address of both ai and training/);
});

test("no forward to another address starts from a page the site still has", () => {
  const forward = { from: "/training/*", to: "https://training.nrdyn.com/:splat", status: 301, force: true };
  const withCourse = liveCtx({ sites: [apex, liveTraining], pages: { "training/rhcsa.html": page({ canonical: "https://nrdyn.com/training/rhcsa" }) }, routes: ["/training/rhcsa"] });
  fails({ ...withCourse, toml: { ...withCourse.toml, redirects: [...withCourse.toml.redirects, forward] } }, /forwards \/training\/\* to https:\/\/training\.nrdyn\.com/);
  // the same mistake without any rule: training is live, nrdyn.com still borrows its pages
  fails(withCourse, /training\.nrdyn\.com is live, so nrdyn\.com\/training\/\* forwards there/);
  // or still serves a file that moved with them
  const base = liveCtx({ sites: [apex, liveTraining] });
  fails({ ...base, files: new Set([...base.files, "og-training.png"]), publicFiles: new Set([...base.publicFiles, "og-training.png"]) }, /nrdyn\.com\/og-training\.png forwards there, but nrdyn\.com still has a page or file at it/);
});

test("a forward within the site must lead to a page or file it has", () => {
  const ctx = liveCtx();
  const left = { from: "/old.html", to: "/old", status: 301, force: true };
  fails({ ...ctx, toml: { ...ctx.toml, redirects: [...ctx.toml.redirects, left] } }, /^netlify\.toml forwards \/old\.html to \/old, which is not a page or file of nrdyn\.com$/);
});

test("a site's own check stops a link to, or any mention of, a hidden address", () => {
  // nrdyn.com is built alone on Netlify, so this cannot wait for --cross
  const link = liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about", links: ["https://training.nrdyn.com/rhcsa"] }) } });
  fails(link, /about\.html: links to https:\/\/training\.nrdyn\.com\/rhcsa, but training\.nrdyn\.com is hidden/);
  const mention = liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about" }) + "see training.nrdyn.com" } });
  fails(mention, /about\.html mentions training\.nrdyn\.com, which is hidden/);
  const inScript = liveCtx({ files: new Set([...liveCtx().files, "_next/static/chunks/a.js"]), read: (rel) => (rel.endsWith(".js") ? 'x="https://training.nrdyn.com"' : liveCtx().read(rel)) });
  fails(inScript, /_next\/static\/chunks\/a\.js mentions training\.nrdyn\.com/);
  // a hidden site names its own address in its metadata, but no other hidden one
  const h = hiddenCtx({ sites: [apex, training, ai] });
  assert.deepEqual(errorsOf(h), []);
  fails({ ...h, read: (rel) => (rel === "index.html" ? h.read(rel) + "ai.nrdyn.com" : h.read(rel)) }, /index\.html mentions ai\.nrdyn\.com/);
});

test('a hidden address whose "/" or ":" in front is escaped fails, and the problem shows how it is written', () => {
  // a share link on nrdyn.com carries the address %-escaped in its query
  const share = "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Ftraining.nrdyn.com%2Frhcsa";
  const shared = liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about", links: [share] }) } });
  assert.deepEqual(errorsOf(shared), ["about.html mentions training.nrdyn.com, which is hidden (found as %2Ftraining.nrdyn.com)"]);
  // in lower case, and through the escapes of a script or of JSON
  const inScript = (text) => {
    const base = liveCtx();
    return { ...base, files: new Set([...base.files, "_next/static/chunks/a.js"]), read: (rel) => (rel === "_next/static/chunks/a.js" ? text : base.read(rel)) };
  };
  for (const [text, form] of [
    ['u="https%3a%2f%2ftraining.nrdyn.com"', "%2ftraining.nrdyn.com"],
    ['u="https:\\u002F\\u002Ftraining.nrdyn.com"', "\\u002Ftraining.nrdyn.com"],
    ['u="https:\\x2f\\x2ftraining.nrdyn.com"', "\\x2ftraining.nrdyn.com"],
    ['{"url":"https:\\/\\/training.nrdyn.com\\/rhcsa"}', "\\/training.nrdyn.com"],
  ]) {
    assert.deepEqual(errorsOf(inScript(text)), [`_next/static/chunks/a.js mentions training.nrdyn.com, which is hidden (found as ${form})`], text);
  }
  // a hidden site names no other hidden address that way, but may name its own
  const h = hiddenCtx({ sites: [apex, training, ai] });
  const naming = (text) => ({ ...h, read: (rel) => (rel === "index.html" ? h.read(rel) + text : h.read(rel)) });
  fails(naming("https%3A%2F%2Fai.nrdyn.com"), /^index\.html mentions ai\.nrdyn\.com, which is hidden \(found as %2Fai\.nrdyn\.com\)$/);
  assert.deepEqual(errorsOf(naming("https%3A%2F%2Ftraining.nrdyn.com")), []);
});

test("a subdomain of a hidden address fails, as a link and as a mention", () => {
  // no certificate either, and nrdyn.com's HSTS (includeSubDomains) covers it
  const link = liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about", links: ["https://www.training.nrdyn.com/rhcsa"] }) } });
  assert.deepEqual(errorsOf(link), [
    "about.html: links to https://www.training.nrdyn.com/rhcsa, but www.training.nrdyn.com is a subdomain of training.nrdyn.com, which is hidden: nothing may link to it yet",
    "about.html mentions training.nrdyn.com, which is hidden (found as www.training.nrdyn.com)",
  ]);
  // escaped and in capitals, in a payload
  const base = liveCtx();
  const payload = { ...base, files: new Set([...base.files, "about.txt"]), read: (rel) => (rel === "about.txt" ? '"href":"https%3A%2F%2FWWW.Training.NRDYN.com"' : base.read(rel)) };
  assert.deepEqual(errorsOf(payload), ["about.txt mentions training.nrdyn.com, which is hidden (found as %2FWWW.Training.NRDYN.com)"]);
  // a hidden site may not link to a subdomain of its own address either
  const h = hiddenCtx();
  const own = { ...h, read: (rel) => (rel === "index.html" ? page({ robots: "noindex", links: ["https://www.training.nrdyn.com/"] }) : h.read(rel)) };
  fails(own, /^index\.html: links to https:\/\/www\.training\.nrdyn\.com\/, but www\.training\.nrdyn\.com is a subdomain of training\.nrdyn\.com, which is hidden/);
});

test("names that only end like a hidden address pass, and only the hidden address is reported", () => {
  const nearMisses = [
    // live addresses that nrdyn.com links to today
    "https://aldyn.nrdyn.com/", "https://goaldyn.nrdyn.com/", "https://fasih.nrdyn.com/",
    // longer names that end the same way are other addresses, escaped or not
    "https://mytraining.nrdyn.com/", "https://my-training.nrdyn.com/", "https://openai.nrdyn.com/",
    "https://x.com/share?u=https%3A%2F%2Fmy-training.nrdyn.com", "https://x.com/share?u=https:\\u002F\\u002Fopenai.nrdyn.com",
    // an escape without its "%" or "\" is part of a longer name
    "https://x.com/box2Ftraining.nrdyn.com", "https://x.com/u002Fai.nrdyn.com",
  ];
  const ctx = liveCtx({
    sites: [apex, training, ai],
    pages: { "about.html": page({ canonical: "https://nrdyn.com/about", links: [...nearMisses, "https://x.com/share?u=https%3A%2F%2Fai.nrdyn.com"] }) },
    toml: tomlFor(apex, ["/", "/about", "/thanks"], { folders: ["sites/apex", "sites/training", "sites/ai"] }),
  });
  assert.deepEqual(errorsOf(ctx), ["about.html mentions ai.nrdyn.com, which is hidden (found as %2Fai.nrdyn.com)"]);
});

test("across sites: links land on real pages, and hidden addresses appear nowhere", () => {
  const build = (ctx) => ({ ...ctx, ...checkSite(ctx) });
  const sites = [apex, training];
  assert.deepEqual(checkCross([build(liveCtx()), build(hiddenCtx())], sites), []);

  const toHidden = liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about", links: ["https://training.nrdyn.com/rhcsa"] }) } });
  assert.match(checkCross([build(toHidden), build(hiddenCtx())], sites).join("\n"), /links to https:\/\/training\.nrdyn\.com\/rhcsa, on hidden/);

  const h = hiddenCtx();
  const brokenCross = { ...h, read: (rel) => (rel === "index.html" ? page({ robots: "noindex", links: ["https://nrdyn.com/nowhere"] }) : h.read(rel)) };
  assert.match(checkCross([build(liveCtx()), build(brokenCross)], sites).join("\n"), /nrdyn\.com\/nowhere, which is not a page/);

  const sections = { ...h, read: (rel) => (rel === "index.html" ? page({ robots: "noindex", links: ["https://nrdyn.com/#faq", "https://nrdyn.com/#nowhere"] }) : h.read(rel)) };
  assert.deepEqual(checkCross([build(liveCtx()), build(sections)], sites), [
    'training.nrdyn.com: index.html links to https://nrdyn.com/#nowhere, but index.html on nrdyn.com has no element with id="nowhere"',
  ]);

  const mentions = liveCtx({ pages: { "about.html": page({ canonical: "https://nrdyn.com/about" }) + "see training.nrdyn.com" } });
  assert.match(checkCross([build(mentions), build(hiddenCtx())], sites).join("\n"), /mentions training\.nrdyn\.com/);
});

test("the repository's netlify.toml files read cleanly and carry the tested build-skip rule", () => {
  const root = readToml(path.join(ROOT, "netlify.toml"));
  // The folders come from lib/sites.json, as in checkNetlify, so a site added
  // with scripts/new-site.mjs needs no change here. nrdyn.com's rule lists its
  // own folder and every hidden site's (it borrows their pages and files), in
  // any order; a live site's folder may stay listed (an extra rebuild is harmless).
  const [prefix] = ignoreRule(["\u0000"]).split("\u0000");
  const suffix = " || false";
  const rule = root.build.ignore;
  const listed = rule.startsWith(prefix) && rule.endsWith(suffix) ? rule.slice(prefix.length, -suffix.length).split(" ") : [];
  assert.equal(rule, ignoreRule(listed), "the root build.ignore is not the tested build-skip rule");
  const siteFolders = SITES.map((s) => `sites/${s.id}`);
  assert.deepEqual(listed.filter((f) => !siteFolders.includes(f)), [], "the root build-skip rule lists a folder that is no site's");
  const needed = ["sites/apex", ...SITES.filter((s) => s.status === "hidden").map((s) => `sites/${s.id}`)];
  assert.deepEqual(needed.filter((f) => !listed.includes(f)), [], "the root build-skip rule must list nrdyn.com's folder and every hidden site's");
  for (const site of SITES.filter((s) => s.id !== "apex")) {
    const toml = readToml(netlifyTomlPath(site.id));
    assert.equal(toml.build.ignore, ignoreRule([`sites/${site.id}`]), site.id);
    assert.deepEqual(toml.headers, root.headers, site.id);
  }
});
