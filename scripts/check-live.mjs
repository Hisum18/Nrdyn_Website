#!/usr/bin/env node
/*
 * Asks deployed sites for what they must answer: after publishing, or while a
 * deploy is still waiting to be published. It only reads.
 *
 *   node scripts/check-live.mjs                  every live site, at its public address
 *   node scripts/check-live.mjs training ai      only these
 *   node scripts/check-live.mjs apex=https://deploy-preview-4--nrdyn.netlify.app
 *                                                a deploy of a site, at the deploy's own address
 *
 * Each site: every page in its sitemap answers 200 with its own canonical, no
 * noindex and the security headers; its .html form forwards to it; robots.txt,
 * llms.txt and llms-full.txt are there; an address that does not exist
 * answers 404.
 *
 * nrdyn.com also: every old address in lib/sites.json answers with one 301,
 * straight to the page's new address. Where the site it leads to is asked in
 * the same run, that new address must answer 200, without another forward.
 */
import { forwards } from "./forwards.mjs";
import { SITES, siteById } from "./sites.mjs";

const AT_ONCE = 12;
const HEADERS = ["content-security-policy", "strict-transport-security", "x-content-type-options"];

function targets(args) {
  if (!args.length) return new Map(SITES.filter((s) => s.status === "live").map((s) => [s.id, `https://${s.host}`]));
  return new Map(
    args.map((arg) => {
      const [id, address] = arg.split("=");
      return [siteById(id).id, address ? new URL(address).origin : `https://${siteById(id).host}`];
    }),
  );
}

async function get(url, attempt = 1) {
  try {
    const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
    const location = r.headers.get("location");
    return { status: r.status, headers: r.headers, to: location && new URL(location, url).href, text: await r.text() };
  } catch (e) {
    if (attempt < 3) return get(url, attempt + 1);
    return { status: 0, headers: new Headers(), to: null, text: "", failed: e.cause?.code ?? e.message };
  }
}

const said = (r) => (r.failed ? `no answer (${r.failed})` : `${r.status}${r.to ? ` to ${r.to}` : ""}`);

/** Every request of one site, as functions that return a problem or nothing. */
async function questions(site, base, asked) {
  const own = `https://${site.host}`;
  const list = [];
  const expect = (path, what, test) => list.push(async () => {
    const r = await get(`${base}${path}`);
    const problem = test(r);
    return problem && `${base}${path}: ${what}, but ${problem === true ? `it answered ${said(r)}` : problem}`;
  });

  const sitemap = await get(`${base}/sitemap.xml`);
  const pages = [...sitemap.text.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => new URL(m[1]));
  if (sitemap.status !== 200 || !pages.length) list.push(async () => `${base}/sitemap.xml: should list the pages, but it answered ${said(sitemap)}`);
  for (const { href, pathname } of pages) {
    expect(pathname, "should be a page", (r) => {
      if (r.status !== 200) return true;
      const canonical = r.text.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
      if (!canonical || new URL(canonical).href !== href) return `its canonical is ${canonical ?? "missing"}, not ${href}`;
      if (/<meta name="robots" content="[^"]*noindex/.test(r.text)) return "it says noindex";
      // Netlify adds this header to every deploy that is not published, so it counts only at the public address
      if (base === own && /noindex/.test(r.headers.get("x-robots-tag") ?? "")) return "it has an X-Robots-Tag: noindex header";
      const lacking = HEADERS.filter((h) => !r.headers.has(h));
      return lacking.length ? `it has no ${lacking.join(", ")} header` : null;
    });
    const file = pathname === "/" ? "/index.html" : `${pathname}.html`;
    expect(file, `should forward to ${pathname}`, (r) => !(r.status === 301 && r.to === `${base}${pathname}`));
  }
  expect("/robots.txt", "should name the site's sitemap", (r) => !(r.status === 200 && r.text.includes(`Sitemap: ${own}/sitemap.xml`)));
  for (const file of ["/llms.txt", "/llms-full.txt"]) expect(file, "should be there", (r) => r.status !== 200);
  expect("/no-such-page", "should answer 404", (r) => r.status !== 404);

  let old = 0;
  if (site.id === "apex") {
    const landings = new Map();
    for (const rule of forwards()) {
      const [path, to] = rule.from.endsWith("/*") ? [rule.from.replace("*", "no-such-page"), rule.to.replace(":splat", "no-such-page")] : [rule.from, rule.to];
      old++;
      expect(path, `should forward to ${to}`, (r) => !(r.status === 301 && r.to === to));
      if (!rule.from.endsWith("/*") && asked.has(rule.site.id)) landings.set(to, `${asked.get(rule.site.id)}${new URL(to).pathname}`);
    }
    for (const [to, address] of landings) {
      list.push(async () => {
        const r = await get(address);
        return r.status !== 200 && `${address}: old addresses forward to ${to}, but it answered ${said(r)}`;
      });
    }
  }
  return { list, summary: `${pages.length} ${pages.length === 1 ? "page" : "pages"}${old ? `, ${old} old addresses` : ""}` };
}

const asked = targets(process.argv.slice(2));
for (const [id, base] of asked) {
  const { list, summary } = await questions(siteById(id), base, asked);
  const problems = [];
  const next = list.values();
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (const ask of next) {
      const problem = await ask();
      if (problem) problems.push(problem);
    }
  }));
  if (problems.length) process.exitCode = 1;
  console.log(`${siteById(id).host} at ${base}: ${summary}, ${problems.length ? `${problems.length} problem(s)\n  ${problems.sort().join("\n  ")}` : "all as they should be"}`);
}
