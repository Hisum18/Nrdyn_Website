#!/usr/bin/env node
// Scaffolds a new, hidden site.
//
//   node scripts/new-site.mjs <id> <host>      e.g. node scripts/new-site.mjs events events.nrdyn.com
//
// Writes sites/<id>/ (next.config.ts, tsconfig.json, app/layout.tsx,
// app/not-found.tsx, a placeholder app/page.tsx, netlify.toml, files/) and
// prints the lib/sites.json entry to add, plus the other steps it cannot do
// for you. Nothing else is changed.
import fs from "node:fs";
import path from "node:path";
import { ROOT, SITES, ignoreRule } from "./sites.mjs";

const [id, host] = process.argv.slice(2);
const usage = "usage: node scripts/new-site.mjs <id> <host>   (id: lowercase letters, digits, dashes)";
if (!id || !host) {
  console.error(usage);
  process.exit(2);
}
if (!/^[a-z][a-z0-9-]*$/.test(id) || !/^[a-z0-9]([a-z0-9-]*\.)+[a-z]{2,}$/.test(host)) {
  console.error(`not a valid id or host: ${id} ${host}\n${usage}`);
  process.exit(2);
}
if (SITES.some((s) => s.id === id || s.host === host)) {
  console.error(`lib/sites.json already has a site "${id}" or one at ${host}`);
  process.exit(1);
}
const dir = path.join(ROOT, "sites", id);
if (fs.existsSync(dir)) {
  console.error(`sites/${id} already exists`);
  process.exit(1);
}

const title = id.charAt(0).toUpperCase() + id.slice(1);
const devPort = Math.max(...SITES.map((s) => s.devPort)) + 1;
const netlifyProject = `nrdyn-${id}`;
// The security and cache headers must be nrdyn.com's, exactly (scripts/check.mjs
// compares them): copy the root netlify.toml's headers section, its last one.
const rootToml = fs.readFileSync(path.join(ROOT, "netlify.toml"), "utf8");
const headersAt = rootToml.indexOf("# ─── Headers ───");
if (headersAt < 0) {
  console.error('the root netlify.toml has no "# ─── Headers ───" section to copy');
  process.exit(1);
}
const headers = rootToml.slice(headersAt);

const files = {
  "next.config.ts": `import type { NextConfig } from "next";

/* The Next project for ${host} (site "${id}" in lib/sites.json). Build it with
   \`npm run build -- ${id}\` and run it with \`npm run dev -- ${id}\`, never with a
   bare \`next build\`: scripts/build.mjs also writes the page dates, assembles
   public/ and runs the checks.

   NEXT_PUBLIC_SITE_ID is the only thing that tells the shared code which site
   it is being compiled into. Declared under \`env\`, so Next inlines it into the
   server and client bundles alike. */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  agentRules: false,
  env: { NEXT_PUBLIC_SITE_ID: "${id}" },
};

export default nextConfig;
`,
  "tsconfig.json": `${JSON.stringify(
    {
      extends: "../../tsconfig.json",
      compilerOptions: { paths: { "@/*": ["../../*"] } },
      include: ["next-env.d.ts", "app/**/*.ts", "app/**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"],
      exclude: ["../../node_modules"],
    },
    null,
    2,
  )}\n`,
  "app/layout.tsx": `// sites/${id}/app/layout.tsx. Every site shares one root layout: components/root-layout.tsx.
// Tailwind scan marker for this folder (checked by scripts/check.mjs): [--nrdyn-scan-sites-${id}-app:1]
export { default, metadata, viewport } from "@/components/root-layout";
`,
  "app/not-found.tsx": `// sites/${id}/app/not-found.tsx. Every site shares one not-found page: components/not-found-page.tsx.
export { default, metadata } from "@/components/not-found-page";
`,
  "app/page.tsx": `import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";
import { buildMetadata } from "@/lib/seo";
import { ownPath } from "@/lib/site";

/* Placeholder home page of ${host}, written by scripts/new-site.mjs. The site
   is hidden until its status in lib/sites.json is "live", so this page is
   noindex and nothing links here. Commit it before building: every page's
   date comes from git. */
export const metadata = buildMetadata({
  title: "Nrdyn ${title}",
  description: "Nrdyn ${title}.",
  path: ownPath("${id}", "/"),
});

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="cta">
          <h1>Nrdyn ${title}</h1>
        </section>
      </main>
      <Footer />
    </>
  );
}
`,
  "files/.gitkeep": "",
  "netlify.toml": `# Deploy config for ${host} (Netlify project "${netlifyProject}"; site "${id}" in
# lib/sites.json). Netlify reads this file because the project's Package
# directory is sites/${id}. Its Base directory is empty, so the build runs at
# the repository root and every path here is relative to the root.
#
# The site is hidden: it builds and deploys, but every page says noindex, the
# build adds an X-Robots-Tag: noindex header, and nothing links to it.

# \`ignore\` skips the build when a push changes nothing this site is built
# from: shared code and top-level files rebuild it, Markdown files, .github
# and .claude do not, and of sites/ only this site's own folder counts.
[build]
  command = "npm run build -- ${id}"
  publish = "sites/${id}/out"
  ignore = ${JSON.stringify(ignoreRule([`sites/${id}`]))}

[build.processing]
  skip_processing = true

# ─── Not-found addresses ───
# As on nrdyn.com: the not-found page is built as 404.html and _not-found.html,
# and these make /404 and /_not-found answer 404 rather than 200.

[[redirects]]
  from = "/404"
  to = "/404.html"
  status = 404
  force = true

[[redirects]]
  from = "/_not-found"
  to = "/404.html"
  status = 404
  force = true

# ─── Canonical URL form: .html → extensionless ───
# One forward per page; scripts/check.mjs fails the build when one is missing.

[[redirects]]
  from = "/index.html"
  to = "/"
  status = 301
  force = true

${headers}`,
};

for (const [rel, text] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
}

const entry = { id, name: `Nrdyn ${title}`, host, netlifyProject, status: "hidden", devPort, menu: [], legacy: [] };
console.log(`Wrote sites/${id}/. Now:

1. Add this entry to "sites" in lib/sites.json:

${JSON.stringify(entry, null, 2).replace(/^/gm, "     ")}

   "menu" is the site's own menu, such as { "label": "FAQ", "path": "/#faq" }.
   Leave out barLabel and footerLabel (they put the site in every page's bar
   and footer) until its pages have an address to link to: a legacy entry plus
   a borrowed page on nrdyn.com, or status "live". A link to a hidden site
   without one stops every build.

2. Add sites/${id} to the last list in the ignore rule of the root netlify.toml,
   since nrdyn.com rebuilds when a hidden site changes. scripts/check.mjs fails
   the nrdyn.com build until it is there.
3. Add a "${id}-site" entry on port ${devPort} to .claude/launch.json, and the page to
   SITEMAP in scripts/build-seo.py before the site goes live.
4. Commit, then: npm run build -- ${id}   and   npm run dev -- ${id}
5. In Netlify: a project "${netlifyProject}" on this repository, Base directory empty,
   Package directory sites/${id}. Check its first deploy as README.md says under
   "Builds and deploys" (Netlify's Next.js adapter, the pages, the noindex header).`);
