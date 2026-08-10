# Nrdyn_Website

Company website for **Nrdyn** — one company, four divisions: custom AI solutions
and engineering, training and certifications, digital marketing, and Aldyn (IRS
audit software).

Live site: <https://nrdyn.com>

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui, exported as
static HTML (`output: "export"`) — no backend, deployed as a static site the
same way the previous plain-HTML version was.

The existing hand-authored design system (`styles/styles.css`,
`styles/pages.css`, `styles/training.css`) is imported into `app/globals.css`
alongside Tailwind, so every page's look carries over unchanged; Tailwind
utilities and shadcn components (`/components/ui`) are available on top of it
for new work, including components pulled in from 21st.dev.

## Pages

| Route                       | Source                                    |
| ---------------------------- | ------------------------------------------ |
| `/`                           | `app/page.tsx`                              |
| `/custom-ai-solutions`        | `app/custom-ai-solutions/page.tsx`          |
| `/training`                   | `app/training/page.tsx`                     |
| `/digital-marketing`          | `app/digital-marketing/page.tsx`            |
| `/aldyn`                      | `app/aldyn/page.tsx`                        |
| `/contact`                    | `app/contact/page.tsx`                      |
| `/privacy`                    | `app/privacy/page.tsx`                      |
| `/thanks`                     | `app/thanks/page.tsx`                       |
| 404 fallback                  | `app/not-found.tsx`                         |

## Structure

- `app/` — routes, one folder per page, plus the shared `layout.tsx` and `globals.css`
- `components/` — shared chrome (`nav.tsx`, `footer.tsx`), `components/ui` (shadcn), page-specific pieces (e.g. `components/training/course-grid.tsx`)
- `hooks/` — `use-reveal`, `use-shimmer` (ported from the old `boot.js`)
- `lib/` — `seo.tsx` (metadata + JSON-LD helper), `theme.ts` (per-page accent/cool-theme CSS vars)
- `styles/` — the pre-Next design system, imported wholesale into `app/globals.css`
- `public/` — static assets, `robots.txt`, `sitemap.xml`, `llms.txt`/`llms-full.txt`

## Running locally

```bash
npm install
npm run dev
```

Then visit <http://localhost:3000>.

## Building

```bash
npm run build          # static export into out/
python3 build-seo.py   # regenerate llms-full.txt and sitemap.xml from out/
```

`build-seo.py` scrapes the built HTML in `out/` (not the `.tsx` sources) since
that's what a crawler actually sees, and pulls `lastmod` from git history on
the corresponding page source. It runs automatically as part of the Netlify
build (see `netlify.toml`).

## Deploying

Netlify, configured in `netlify.toml`: `npm run build && python3 build-seo.py`,
publishing `out/`. Canonical URLs are extensionless (`/training`, not
`/training.html`); Netlify serves `out/training.html` at that path by default,
and the `.html` → extensionless redirects in `netlify.toml` catch anyone who
lands on the old form.
