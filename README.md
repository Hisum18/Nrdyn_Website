# Nrdyn_Website

Company website for **Nrdyn** — one company, four divisions: custom AI solutions
and engineering, training and certifications, digital marketing, and software
products (Aldyn, Goaldyn and Fasih).

Live site: <https://nrdyn.com>

One repository builds five static sites, one per address, from shared code:

| Site        | Address               | Status | Folder            | Netlify project   | Dev port |
| ----------- | --------------------- | ------ | ----------------- | ----------------- | -------- |
| `apex`      | nrdyn.com             | live   | `sites/apex`      | `nrdyn`           | 3000     |
| `ai`        | ai.nrdyn.com          | hidden | `sites/ai`        | `nrdyn-ai`        | 3001     |
| `training`  | training.nrdyn.com    | hidden | `sites/training`  | `nrdyn-training`  | 3002     |
| `marketing` | marketing.nrdyn.com   | hidden | `sites/marketing` | `nrdyn-marketing` | 3003     |
| `products`  | products.nrdyn.com    | hidden | `sites/products`  | `nrdyn-products`  | 3004     |

`lib/sites.json` is the one list of them; everything else reads it.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui. Every site is a
separate Next project exported as static HTML (`output: "export"`): no
backend, and an address can only ever serve its own pages.

The hand-authored design system (`styles/styles.css`, `styles/pages.css`,
`styles/training.css`) is imported into `styles/globals.css` alongside
Tailwind, so every page's look carries over unchanged; Tailwind utilities and
shadcn components (`components/ui`) are available on top of it.

## Commands

```bash
npm ci                        # install exactly the locked versions
npm run dev                   # nrdyn.com on http://localhost:3000
npm run dev -- training       # one other site, on its own port (table above)
npm run build                 # build nrdyn.com into sites/apex/out (what Netlify runs)
npm run build -- training     # build one other site into sites/training/out
npm run build:all             # all five, a type check of every file, then the cross-site checks (what CI runs)
npm run lint
npm test                      # the checks' own tests (also part of build:all)
```

Always build through these: `next build sites/<id>` alone skips the page
dates, the public folder and the checks. Building and the dev server need
Python 3 (set `PYTHON` to use another interpreter); building also needs a full
git clone (page dates come from git history; a shallow clone stops the build).

The first `npm run dev` or `npm run build` writes `lib/page-dates.json`
(git-ignored), which `lib/seo.tsx` imports. Until then, in a fresh clone, an
editor or a bare `tsc` reports that file missing.

Each site is its own Next project, so Next reads `.env` files from
`sites/<id>/`, never from the repository root. To override one of the
variables in `.env.example` locally, put it in `sites/<id>/.env.local` (one
per site; git ignores it), or export it in the shell before `npm run dev` or
`npm run build`. A `.env` or `.env.local` in the root is ignored. Netlify's
environment variables are not affected: every build gets them as its process
environment.

## Layout

```
components/ hooks/ lib/ styles/   shared by every site; imports use @/ (the repository root)
  lib/sites.json                  the sites: name, address, status, Netlify project, bar label, menu, old paths
  lib/site.ts                     the site being built, and how pages link across sites
  lib/seo.tsx                     metadata, JSON-LD and page dates, per site
  components/nav.tsx              the top of every page: the bar of businesses, and the site's own menu
  components/root-layout.tsx      the root layout of every site
  components/not-found-page.tsx   the not-found page of every site
public-shared/                    files every site serves at the same path (icons, logo, share card)
sites/<id>/
  app/                            that site's pages (app/layout.tsx and app/not-found.tsx re-export the shared ones)
  files/                          files only that site serves
  next.config.ts, tsconfig.json   the site's Next project
  netlify.toml                    its Netlify config (nrdyn.com's is the root netlify.toml)
  public/, out/, .next/           generated, git-ignored
scripts/                          build, dev, check, new-site, the SEO generator
tools/make-og.py                  remakes the share cards
```

Pages exist once, in their business's folder:

| Page                      | Source                                  | On nrdyn.com                            |
| ------------------------- | --------------------------------------- | --------------------------------------- |
| home                      | `sites/apex/app/page.tsx`               | `/`                                     |
| about, contact, privacy, thanks | `sites/apex/app/<page>/page.tsx`  | `/about`, `/contact`, `/privacy`, `/thanks` |
| custom AI home            | `sites/ai/app/page.tsx`                 | `/custom-ai-solutions` (borrowed)       |
| training home             | `sites/training/app/page.tsx`           | `/training` (borrowed)                  |
| each certification        | `sites/training/app/[slug]/page.tsx`, from `sites/training/lib/courses.ts` | `/training/<slug>` (borrowed) |
| marketing home            | `sites/marketing/app/page.tsx`          | `/digital-marketing` (borrowed)         |
| products home             | `sites/products/app/page.tsx`           | `/products` (borrowed)                  |
| not found                 | `components/not-found-page.tsx`         | `404.html`                              |

## Statuses, and how borrowing works

A **live** site is served and indexed on its own address. Only nrdyn.com is
live today.

A **hidden** site builds and deploys on its own address, but every page says
`noindex` (meta tag and `X-Robots-Tag` header), it has no canonical tags, no
sitemap and no llms files, and nothing links to it. Its `robots.txt` lets
crawlers in, or they could never read the noindex.

While a site is hidden, nrdyn.com keeps serving its pages at their old
addresses by **borrowing** them: a two-line file per page in `sites/apex/app/`,
for example `sites/apex/app/training/page.tsx`:

```tsx
// sites/apex/app/training/page.tsx. Borrowed until training.nrdyn.com is live; deleted at the switch.
export { default, metadata } from "@/sites/training/app/page";
```

A borrowed page is the business's own page, compiled into the nrdyn.com build.
Its links and addresses come out right because every link goes through
`lib/site.ts`:

- `ownPath(business, path)`: the path a page has in the build being made.
  `ownPath("training", "/rhcsa")` is `/rhcsa` in the training build and
  `/training/rhcsa` in the nrdyn.com build, read from the site's `legacy` list
  in `lib/sites.json`.
- `siteHref(business, path)`: the href to use. In the same build, a plain
  path. To another live site, `https://<host><path>`. To a hidden site, its
  nrdyn.com address: hidden sites are never linked to.
- `absOn(business, path)`: the public address, the same in every build (used
  where a record must read the same everywhere, such as the Organization).

So nrdyn.com's pages keep the text, links, metadata, structured data, page
dates and SEO files they had before the split. Two things did change there:
the stylesheet has one small marker rule per folder of code (see Styles), and
the scripts and data Next.js sends for client-side navigation carry the same
links and words in a new shape. On a hidden site, links to nrdyn.com pages and
to other hidden businesses point at nrdyn.com.

nrdyn.com also serves a hidden site's `files/` (its pages use them). The build
stops if two sources offer the same path with different contents.

## Fields of lib/sites.json

- `id`: the site's folder, `sites/<id>`, and the name the commands take
  (`npm run build -- <id>`). Lowercase letters, digits and dashes, starting
  with a letter. `apex` is nrdyn.com, and the code knows it by that id.
- `name`: the site's name in `og:site_name`, in the WebSite record of its
  structured data, and on the first line of a live site's `llms-full.txt`.
- `alternateName` (optional): a second name for that WebSite record. Only
  nrdyn.com has one, `NRDYN`.
- `host`: the site's address, without `https://`. The checks keep a hidden
  site's host, and any subdomain of it, out of every other site's files.
- `netlifyProject`: the Netlify project that deploys the site. On Netlify the
  build stops unless `SITE_NAME` is this name and `URL` is `https://<host>` or
  `https://<netlifyProject>.netlify.app`.
- `status`: `live` or `hidden` (see above).
- `devPort`: the port `npm run dev -- <id>` serves on.
- `menu`: the site's own menu, below the bar: `{ "label": "About", "path":
  "/about" }`, a page of the site or a section of its home page (`/#faq`).
  Every page of the site carries it, and the checks stop the build when a page
  or section it names does not exist.
- `barLabel`, `footerLabel` (optional): the site's entry in the bar of
  businesses at the top of every page (on a phone, under "More from Nrdyn" in
  the menu), and in the footer's Divisions column, on every site, in the order
  of this list. nrdyn.com has no `footerLabel`: the footer's Company column
  links to it. The entry links to the site's home through `siteHref`: for a live
  site, `https://<host>/`; for a hidden one, its nrdyn.com address, the `from`
  of its `legacy` entry whose `to` is `/`. If a hidden site with a label has no
  such entry, `lib/site.ts` throws and the build of every other site stops. If
  nrdyn.com has no page at that address (a borrowed one), nrdyn.com's link
  check stops its build.
- `legacy`: the site's old nrdyn.com paths, only ever added to. An entry is
  one path, `{ "from": "/training", "to": "/" }`, or everything below one,
  `{ "from": "/training/*", "to": "/:splat" }`. While the site is hidden,
  nrdyn.com serves its pages there: a page's address is the `from` of the first
  one-path entry whose `to` is the page's path, or else comes from the first
  `/*` entry. Once the site is live, nrdyn.com forwards these paths to it (the
  switch adds the forwards). The checks then require a page on the site for
  every old path, and no page left on nrdyn.com at any of them.

## Adding a site

```bash
node scripts/new-site.mjs events events.nrdyn.com
```

writes `sites/events/` (Next config, tsconfig, layout, not-found, placeholder
page, `netlify.toml`, `files/`) and prints the `lib/sites.json` entry to add
and the remaining steps: list `sites/events` in the root `netlify.toml`
build-skip rule, add a dev-server entry, commit, build, and create the Netlify
project (Base directory empty, Package directory `sites/events`).

## The switch (making a hidden site live)

A later change makes a site live, once its domain and certificate work on its
Netlify project. For a site such as training, that change:

1. sets `"status": "live"` in `lib/sites.json`, which brings back its
   canonical tags, sitemap and llms files and drops the noindex;
2. adds the site's own `robots.txt` (with its sitemap) and `llms.txt` to
   `sites/training/files/`;
3. deletes the borrowed files in `sites/apex/app/training/`, and adds
   forwards in the root `netlify.toml` from the old addresses
   (`/training`, `/training/*`) to `https://training.nrdyn.com/...`.

The checks enforce the rest: a live site's old addresses must each have a page
on it, nrdyn.com may not still have a page where it forwards, and links from
nrdyn.com then go to the new address automatically.

## Builds and deploys

`scripts/build.mjs <id>` runs, in order:

1. on Netlify only, a check that this Netlify project is the one for the site
   (`SITE_NAME` and `URL`), which catches a wrong Package directory;
2. `scripts/build-seo.py dates`: each page's date, from
   `git log -1 --follow --diff-filter=AM` on the file its content comes from,
   written to `lib/page-dates.json`. No date, or a shallow clone, stops the build;
3. the public folder, `sites/<id>/public`, from `public-shared/`, the site's
   `files/` and (for nrdyn.com) every hidden site's `files/`;
4. `next build sites/<id>`;
5. `scripts/build-seo.py seo <id>`: for a live site, `sitemap.xml` and
   `llms-full.txt` scraped from the built HTML; for a hidden one, its
   `robots.txt` and `_headers`;
6. `scripts/check.mjs <id>`: links (with the section they name), images and
   structured data resolve inside the site, canonical and noindex match the
   status, nothing links to a hidden address or a subdomain of one (and a live
   site names none at all, not even with its "/" or ":" escaped, as in a share
   link), every output file is accounted for, old addresses and forwards are
   consistent, Tailwind reads every file of code, every page has its git date,
   and the site's `netlify.toml` is complete. `npm run build:all` then
   type-checks every file (each `next build` checks only what its site
   imports) and checks that the links between sites land on pages and sections
   that exist.

Netlify: the existing project `nrdyn` builds from the repository root with the
root `netlify.toml` (`npm run build`, publishing `sites/apex/out`). Each other
site gets its own project whose Package directory is `sites/<id>`, reading
`sites/<id>/netlify.toml`. Each config's `ignore` rule skips a build when a
push changes nothing that site is built from; nrdyn.com's lists all five site
folders because it borrows from the hidden ones.

Each new project (`nrdyn-ai`, `nrdyn-training`, `nrdyn-marketing`,
`nrdyn-products`) must build from a branch that has its
`sites/<id>/netlify.toml`, such as `main` once the site split is merged. Then
its first build reads that file and runs `npm run build -- <id>`, and the
project check in `scripts/build.mjs` makes sure it builds the right site. A
project created against an older `main` has no such file to read: it builds
and publishes a copy of nrdyn.com at `nrdyn-<id>.netlify.app`. If one was
created earlier, check that its first deploy log shows the command
`npm run build -- <id>`.

Netlify adds its Next.js adapter to these projects by itself. It is not in
`package.json`, so it is not pinned, and a build can pick up a newer version.
On the first deploy of each new project, read the adapter's lines in the
build log and note its version, then check that the deploy serves the site's
pages, `404.html`, `robots.txt` and, while the site is hidden, the
`X-Robots-Tag: noindex` header from `_headers`. If the adapter rejects the
layout, setting `NETLIFY_NEXT_PLUGIN_SKIP=true` on that project makes Netlify
publish `sites/<id>/out` as it is.

Canonical URLs are extensionless (`/training`, not `/training.html`); Netlify
serves `training.html` at that path by default, and every `netlify.toml` has
`.html` → extensionless forwards for each of its pages.

## Styles

Tailwind scans only the files the `@source` rules in `styles/globals.css`
name. Each rule takes in one folder at every depth, in the form
`@source "../components/**/*.{ts,tsx}";` (a `*` may stand for a whole folder
name, as in `../sites/*/app/**/*.{ts,tsx}`). The checks fail when a rule has
another form (`../components/*.{ts,tsx}` stops at the first level, and
Tailwind builds without a warning while the classes used only in a subfolder
vanish), or when a file of code is in no rule. A file of code directly in
`sites/<id>/` or in the repository root is in none, since every rule names a
folder: keep it in a scanned folder. Only config files such as
`next.config.ts` and `eslint.config.mjs` stay there. Each top folder of code
also holds a marker class in a comment (for example
`[--nrdyn-scan-sites-apex-app:1]` in `sites/apex/app/layout.tsx`), and the
checks fail when one is missing or did not reach the stylesheet, which proves
Tailwind really reads each folder. So a new folder cannot silently lose its
styles.

## When a build fails

- Inside `next/font/google` (for example "next/font/google queries have
  exactly one entry"): a failed font download can leave a bad cache behind,
  and a plain retry fails the same way. Delete `sites/<id>/.next` and build
  again.
- "left over from the single-site layout": a checkout from before the split
  still has `.next/` or `out/` in the repository root. Delete them. Every site
  now builds into `sites/<id>/`, and Netlify's Next.js adapter would take an
  old root `.next` for the build and publish the old `out/`.

## When the dev server fails

- Every page answers 500, and the server's output repeats "next/font/google
  queries have exactly one entry": Next's font loader failed while the server
  started. It happens now and then, not every time. Stop the server and start
  it again. If that does not help, stop it, delete `sites/<id>/.next` and
  start it again.
