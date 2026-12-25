import data from "./sites.json";

/**
 * Which site is being built, and how pages link across sites.
 *
 * Every address is its own Next.js project (sites/<id>) built from the shared
 * code in components/, lib/ and hooks/. The only thing that tells shared code
 * which site it is being compiled into is NEXT_PUBLIC_SITE_ID, which each
 * site's next.config.ts sets under `env`. Next inlines it into server and
 * client code alike, so the prerendered HTML and the browser bundle agree.
 *
 * Statuses (lib/sites.json):
 *   live    served and indexed on its own address.
 *   hidden  built and deployable on its own address, but noindex everywhere
 *           and linked from nowhere. nrdyn.com still serves its pages at their
 *           old addresses by borrowing them: two-line re-export files under
 *           sites/apex/app/, deleted when the site goes live ("the switch").
 *
 * Tailwind scan marker for lib/ (checked by scripts/check.mjs): [--nrdyn-scan-lib:1]
 */
export type SiteStatus = "live" | "hidden";

export interface Site {
  id: string;
  /** og:site_name and the WebSite node. */
  name: string;
  alternateName?: string;
  host: string;
  netlifyProject: string;
  status: SiteStatus;
  devPort: number;
  /** Label in the bar of businesses on every page (components/nav.tsx); a site without one is not in the bar. */
  barLabel?: string;
  /** The site's own menu: pages of its own, or sections of its home page ("/#faq"). */
  menu?: { label: string; path: string }[];
  /** Label in the footer's Divisions column; a site without one is not listed there. */
  footerLabel?: string;
  /** Old nrdyn.com paths of this site's pages. Only ever added to. */
  legacy: { from: string; to: string }[];
  /** Files nrdyn.com served for those pages, at the same path here. Only ever added to. */
  legacyFiles?: string[];
}

export const SITES = data.sites as Site[];

export function siteById(id: string): Site {
  const site = SITES.find((s) => s.id === id);
  if (!site) throw new Error(`[site] unknown site "${id}": check lib/sites.json`);
  return site;
}

const CURRENT_ID = process.env.NEXT_PUBLIC_SITE_ID;
if (!CURRENT_ID) {
  throw new Error(
    "[site] NEXT_PUBLIC_SITE_ID is not set. Build or run a site through scripts/build.mjs or scripts/dev.mjs, which run `next build sites/<id>` so that site's next.config.ts sets it.",
  );
}

/** The site this build makes. */
export const CURRENT: Site = siteById(CURRENT_ID);

/** nrdyn.com: the company's own site, and the one that borrows hidden sites' pages. */
export const APEX: Site = siteById("apex");

/** https://<host>, with no final slash. */
export function origin(site: Site = CURRENT): string {
  return `https://${site.host}`;
}

/** Whether this build serves a business's pages: its own site, or nrdyn.com while that business is hidden. */
export function servesPagesOf(id: string): boolean {
  return id === CURRENT.id || (CURRENT.id === APEX.id && siteById(id).status === "hidden");
}

/**
 * The nrdyn.com path of a page of `site`, read from its `legacy` list: an
 * exact entry first ("/" on training -> "/training"), then a "/*" entry
 * ("/rhcsa" -> "/training/rhcsa"). Only the path itself is looked up; a
 * ?query and a #fragment are carried over ("/?ref=x" -> "/training?ref=x").
 */
function oldPath(site: Site, path: string): string {
  const cut = path.search(/[?#]/);
  const pathname = cut === -1 ? path : path.slice(0, cut);
  const rest = cut === -1 ? "" : path.slice(cut);
  const exact = site.legacy.find((m) => !m.from.endsWith("/*") && m.to === pathname);
  if (exact) return `${exact.from}${rest}`;
  for (const m of site.legacy) {
    if (!m.from.endsWith("/*") || !m.to.endsWith(":splat")) continue;
    const toPrefix = m.to.slice(0, -":splat".length);
    if (pathname.startsWith(toPrefix) && pathname.length > toPrefix.length) {
      return `${m.from.slice(0, -1)}${pathname.slice(toPrefix.length)}${rest}`;
    }
  }
  throw new Error(`[site] ${site.id} has no old nrdyn.com address for ${path}: add one to its legacy list in lib/sites.json`);
}

/**
 * The path a business's page has in the build being made: its own path when
 * building its own site, its old nrdyn.com path when nrdyn.com borrows it.
 * ownPath("training", "/rhcsa") is "/rhcsa" in the training build and
 * "/training/rhcsa" in the apex build. A "#fragment" or "?query" on its own
 * is the page itself, in every build that serves it. Any other build does not
 * serve the page at all, which is a mistake worth stopping the build for.
 */
export function ownPath(id: string, path = "/"): string {
  if (id === CURRENT.id) return path;
  if (servesPagesOf(id)) return /^[?#]/.test(path) ? path : oldPath(siteById(id), path);
  throw new Error(
    `[site] the ${CURRENT.id} build does not serve ${id}'s pages (${id} is ${siteById(id).status}). ` +
      "If this page is borrowed by sites/apex/app/, delete the borrowed file once its site is live.",
  );
}

/**
 * href for a link to a business's page from the build being made.
 *   served by this build      a plain path (next/link navigates in place)
 *   another live site         https://<host><path>
 *   another hidden site       its old address on nrdyn.com: never a link to the hidden address
 */
export function siteHref(id: string, path = "/"): string {
  if (servesPagesOf(id)) return ownPath(id, path);
  const target = siteById(id);
  if (target.status === "live") return `${origin(target)}${path}`;
  return `${origin(APEX)}${oldPath(target, path)}`;
}

/**
 * The public address of a business's page, the same in every build: its own
 * address once live, its nrdyn.com address while hidden. For records that
 * must read identically on every site, such as the Organization's catalog.
 * A page's own URL in a build is origin() + ownPath() instead.
 */
export function absOn(id: string, path = "/"): string {
  const target = siteById(id);
  if (target.status === "live") return `${origin(target)}${path}`;
  return `${origin(APEX)}${oldPath(target, path)}`;
}
