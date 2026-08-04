# Nrdyn_Website

Company website for **Nrdyn** — one company, four divisions: custom AI solutions
and engineering, training and certifications, digital marketing, and Aldyn (IRS
audit software).

Live site: <https://nrdyn.com>

## Stack

Static HTML/CSS/JS — no build step, no bundler, no dependencies to install.
Three.js drives the background scene; React + Babel (loaded from CDN) power the
in-page tweaks panel.

## Pages

| File                       | Route on live site      |
| -------------------------- | ----------------------- |
| `index.html`               | `/`                     |
| `custom-ai-solutions.html` | `/custom-ai-solutions`  |
| `training.html`            | `/training`             |
| `digital-marketing.html`   | `/digital-marketing`    |
| `aldyn.html`               | `/aldyn`                |

## Assets

- `styles.css` — global design system, layout, and the shared shell
- `pages.css` — division/sub-page styles
- `training.css` — training-page-specific styles
- `scene.js` — Three.js background scene
- `boot.js` — bootstrapping and scroll/reveal behaviour
- `tweaks-app.jsx`, `tweaks-panel.jsx` — React tweaks panel (compiled in-browser)
- `robots.txt`, `sitemap.xml` — crawler directives

## Running locally

Serve the folder over HTTP rather than opening the files via `file://`:

```bash
python3 serve.py
```

Then visit <http://localhost:8121>.

Use `serve.py` rather than `python3 -m http.server`. The stdlib server sends
`Last-Modified` but no `Cache-Control` and no `ETag`, so the browser falls back
to heuristic freshness and reuses files without revalidating — edits look like
they haven't taken and you end up debugging a page that no longer exists.
`serve.py` sends `no-store` on every response.

## A note on internal links

The deployed site mixes extensionless routes (`/training`, `/aldyn`) with
spaced filenames (`Custom AI Solutions.html`, `Digital Marketing.html`). In this
repo all pages use consistent kebab-case `.html` filenames and relative links,
so the site works when opened locally or served from any static host, including
GitHub Pages. `<link rel="canonical">` tags still point at the production URLs.

If you deploy this repo directly, either add rewrite rules to keep the clean
URLs, or let the `.html` links serve as-is.
