#!/usr/bin/env python3
"""Page dates before a build, and the SEO files after it, for one site.

    python3 scripts/build-seo.py dates [--site <id>] [--dev]
    python3 scripts/build-seo.py seo <id>

scripts/build.mjs runs both around `next build sites/<id>`; nothing else needs
to call this by hand.

dates  Writes lib/page-dates.json (git-ignored): for every route of every site
       (sites/<id>/app/**/page.tsx), the committed date of the file the page's
       content comes from. Pages stamp it as dateModified, and `seo` below uses
       it for <lastmod>. With --site, exits non-zero when git has no date for a
       route of that site, or when the clone is shallow: a missing date stops
       the build instead of becoming today's date. --dev (used by
       scripts/dev.mjs) substitutes today's date with a warning, so a new,
       uncommitted page can still be previewed.

seo    After the build, for a live site: sitemap.xml and llms-full.txt, scraped
       from the built HTML in sites/<id>/out (that is what a crawler actually
       sees), and a check that the site ships its own llms.txt. A site without
       a robots.txt of its own gets nrdyn.com's, with its address in it, so the
       list of crawlers is kept in one place.
       For a hidden site: a robots.txt that lets crawlers in (otherwise they
       could never read the noindex on every page) and an _headers file that
       adds X-Robots-Tag: noindex to every response. Both disappear by
       themselves when the site's status becomes "live".

Runs on Python 3.9 (macOS) and 3.14 (Netlify); standard library only.
"""
import datetime
import functools
import html
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITES = json.loads((ROOT / "lib" / "sites.json").read_text(encoding="utf-8"))["sites"]
DATES_FILE = ROOT / "lib" / "page-dates.json"
ROBOTS = ROOT / "sites" / "apex" / "files" / "robots.txt"

# Sitemap order and priority, by the file each page is really built from (a
# borrowed page on nrdyn.com counts as the business's own file). A live site's
# sitemap and llms-full.txt list, in this order, every one of these files that
# it builds a page from. nrdyn.com's come out exactly as they always have; a
# build fails if a page that may be indexed is missing here.
SITEMAP = [
    ("sites/apex/app/page.tsx", "1.0"),
    ("sites/apex/app/employers/page.tsx", "0.9"),
    ("sites/apex/app/candidates/page.tsx", "0.9"),
    ("sites/ai/app/page.tsx", "0.9"),
    ("sites/training/app/page.tsx", "0.9"),
    ("sites/marketing/app/page.tsx", "0.9"),
    ("sites/products/app/page.tsx", "0.9"),
    ("sites/apex/app/about/page.tsx", "0.8"),
    ("sites/apex/app/contact/page.tsx", "0.7"),
    ("sites/apex/app/privacy/page.tsx", "0.3"),
    # One row per course page that actually built, sorted by file name. Read
    # from the build output rather than the course list on purpose: a course
    # only gets a page once its `detail` block is written, and if Next did not
    # emit it, it is not published.
    ("sites/training/app/[slug]/page.tsx", "0.8"),
]

# /thanks and the not-found pages are noindex and deliberately absent.

# Where a page's content really lives, when it is not the page file itself.
# Every course page renders from the course list and so shares its date; the
# route file only holds the layout.
DATE_SOURCES = {
    "sites/training/app/[slug]/page.tsx": "sites/training/lib/courses.ts",
}

NOT_FOUND_PAGES = ("404.html", "_not-found.html")
PER_ADDRESS_FILES = ("robots.txt", "llms.txt", "llms-full.txt", "sitemap.xml", "_headers", "_redirects")


def fail(message):
    sys.exit(f"build-seo: {message}")


def site_by_id(site_id):
    for site in SITES:
        if site["id"] == site_id:
            return site
    fail(f'unknown site "{site_id}": check lib/sites.json')


def origin(site):
    return f"https://{site['host']}"


# ─── Routes ───


def strip_comments(source):
    source = re.sub(r"/\*.*?\*/", "", source, flags=re.S)
    return re.sub(r"(^|\s)//[^\n]*", r"\1", source)


def real_file(page):
    """The file a page is really built from: a borrowed page (a file that only
    re-exports another site's page) is followed to that page."""
    seen = set()
    while True:
        code = strip_comments(page.read_text(encoding="utf-8")).strip()
        m = re.fullmatch(r'export\s*\{[^}]*\}\s*from\s*"([^"]+)"\s*;?', code)
        if not m:
            return page
        module = m.group(1)
        base = ROOT / module[2:] if module.startswith("@/") else (page.parent / module)
        target = next((base.with_name(base.name + ext) for ext in (".tsx", ".ts")
                       if base.with_name(base.name + ext).is_file()), None)
        if target is None or target in seen:
            fail(f"{page.relative_to(ROOT)} re-exports {module}, which is not a page file")
        seen.add(target)
        page = target


@functools.lru_cache(maxsize=None)
def routes(site_id):
    """Every route of a site, as {route: (page file, real file)}, with paths
    relative to the repository. A dynamic segment makes a group route, "/x/*"."""
    app = ROOT / "sites" / site_id / "app"
    found = {}
    for page in sorted(app.rglob("page.tsx")):
        parts = [p for p in page.parent.relative_to(app).parts if not p.startswith("(")]
        if any(p.startswith("[") for p in parts[:-1]):
            fail(f"{page.relative_to(ROOT)}: only the last segment of a route may be dynamic")
        if parts and parts[-1].startswith("["):
            route = "/" + "/".join(parts[:-1] + ["*"])
        else:
            route = "/" + "/".join(parts)
        found[route] = (str(page.relative_to(ROOT)), str(real_file(page).relative_to(ROOT)))
    return found


# ─── Dates ───


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)


@functools.lru_cache(maxsize=None)
def git_date(path):
    """Committed date of a file, following renames: --diff-filter=AM skips the
    commit that moved it, so a page keeps the date its content last changed."""
    r = git("log", "-1", "--follow", "--diff-filter=AM", "--format=%cs", "--", path)
    if r.returncode != 0:
        fail(f"git log failed for {path}: {r.stderr.strip()}")
    return r.stdout.strip() or None


def build_dates(check_site=None, dev=False):
    problems = []
    r = git("rev-parse", "--is-shallow-repository")
    if r.returncode != 0:
        problems.append(f"not a git checkout, so no page has a date ({r.stderr.strip()})")
    elif r.stdout.strip() == "true":
        problems.append("this clone is shallow, so git cannot see when pages last changed. "
                        "Clone with full history (actions/checkout: fetch-depth: 0).")
    if problems and not dev:
        fail(problems[0])

    today = datetime.date.today().isoformat()
    dates, missing = {}, {}
    for site in SITES:
        pages = {}
        for route, (page, real) in sorted(routes(site["id"]).items()):
            source = DATE_SOURCES.get(real, real)
            date = None if problems else git_date(source)
            entry = {"date": date, "source": source, "page": page, "from": "git"}
            if date is None:
                missing.setdefault(site["id"], []).append(f"{route} ({source})")
                if dev:
                    entry["date"] = today
                    entry["from"] = "today, dev server only"
            pages[route] = entry
        dates[site["id"]] = {"pages": pages}
    # Every site's build writes this one file, with the same content. Replaced in
    # one step, so a build that runs beside this one never reads half a file.
    partial = DATES_FILE.with_name(f"{DATES_FILE.name}.{os.getpid()}.tmp")
    partial.write_text(json.dumps(dates, indent=2) + "\n", encoding="utf-8")
    os.replace(partial, DATES_FILE)

    for site_id, routes_missing in missing.items():
        note = "using today's date in the dev server" if dev else "no committed date"
        for item in routes_missing:
            print(f"build-seo: {site_id} {item}: {note}", file=sys.stderr)
    if check_site and missing.get(check_site) and not dev:
        fail(f"git has no date for {len(missing[check_site])} page(s) of {check_site} (listed above). "
             "Commit the page first: page dates come from git history.")
    counts = ", ".join(f"{s} {len(d['pages'])}" for s, d in dates.items())
    print(f"page-dates.json  routes per site: {counts}")


# ─── SEO files ───


def page_text(out, built_path):
    """Strip a built page down to readable markdown — no nav, no chrome, no scripts."""
    src = (out / built_path).read_text(encoding="utf-8")
    body = src.split("</head>", 1)[1] if "</head>" in src else src

    # Pulled out before the footer is stripped as chrome. Aldyn's legal
    # disclaimer — not a law firm, not legal or tax advice, no attorney-client
    # relationship — is rendered in the footer and nowhere else, so stripping
    # the footer dropped it from the one file we hand to language models. The
    # page told them Aldyn "cross-checks your tax attorney's work" with none of
    # the qualifications that make the claim safe. It is not chrome; it is the
    # most load-bearing sentence on the page.
    disclaimer = ""
    found = re.search(
        r'<p[^>]*class="[^"]*footer-disclaimer[^"]*"[^>]*>(.*?)</p>', body, flags=re.S
    )
    if found:
        disclaimer = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", found.group(1)))).strip()

    # Chrome and machinery carry no meaning for a reader.
    body = re.sub(r"<(script|style|noscript|svg|nav|footer)\b.*?</\1>", "", body, flags=re.S)
    # The mobile nav panel duplicates the same links as a sibling of <nav>, not
    # a child of it, so the tag-based strip above doesn't catch it.
    body = re.sub(r'<div id="nav-panel".*?</div>', "", body, flags=re.S)
    # Purely decorative nodes are already hidden from assistive tech; hide them here too.
    body = re.sub(r"<span\b[^>]*aria-hidden=\"true\"[^>]*>.*?</span>", " ", body, flags=re.S)

    def heading(level):
        def sub(m):
            # Headings wrap their text in spans for styling, so flatten to one line.
            inner = re.sub(r"<[^>]+>", " ", m.group(1))
            inner = re.sub(r"\s+", " ", html.unescape(inner)).strip()
            return f"\n\n{'#' * level} {inner}\n"
        return sub

    for level in (1, 2, 3, 4):
        body = re.sub(rf"<h{level}\b[^>]*>(.*?)</h{level}>", heading(level), body, flags=re.S)

    body = re.sub(r"</(p|li|div|section|article)>", "\n", body)
    body = re.sub(r"<li\b[^>]*>", "- ", body)

    # Tags become a space, not nothing — otherwise adjacent inline elements fuse
    # ("01Custom AI Solutions" instead of "01 Custom AI Solutions").
    text = html.unescape(re.sub(r"<[^>]+>", " ", body))
    text = text.replace("→", "").replace("←", "")  # nav arrows
    text = "\n".join(re.sub(r"[ \t]{2,}", " ", line).strip() for line in text.splitlines())
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = text.strip()

    # Under its own heading so a model reading the page sees it as a labelled
    # part of the content rather than a trailing sentence it might drop when
    # summarising.
    if disclaimer:
        text += f"\n\n## Legal\n\n{disclaimer}"
    return text


def built_file(route):
    """/ -> index.html ; /about -> about.html ; /training/rhcsa -> training/rhcsa.html"""
    return "index.html" if route == "/" else f"{route[1:]}.html"


def is_noindex(out, built_path):
    m = re.search(r'<meta name="robots" content="([^"]*)"', (out / built_path).read_text(encoding="utf-8"))
    return bool(m and "noindex" in m.group(1))


def sitemap_rows(site, out):
    """(built file, address, priority, date) for every page the sitemap lists."""
    site_routes = routes(site["id"])
    dates = json.loads(DATES_FILE.read_text(encoding="utf-8"))[site["id"]]["pages"]
    # Pages a group's folder holds that are not the group's own: other routes, and the not-found pages.
    not_members = {built_file(r) for r in site_routes if not r.endswith("/*")} | set(NOT_FOUND_PAGES)
    rows = []
    for real, priority in SITEMAP:
        for route, (_, real_of_route) in site_routes.items():
            if real_of_route != real:
                continue
            date = dates.get(route, {}).get("date")
            if not date:
                fail(f"no date for {route}: run `build-seo.py dates` first")
            if route.endswith("/*"):
                prefix = route[:-2]
                folder = out / prefix.lstrip("/")
                members = sorted(
                    f for f in folder.glob("*.html")
                    if str(f.relative_to(out)) not in not_members
                ) if folder.is_dir() else []
                for f in members:
                    rows.append((str(f.relative_to(out)), f"{origin(site)}{prefix}/{f.stem}", priority, date))
            else:
                if not (out / built_file(route)).is_file():
                    fail(f"{route} is in the route list but {built_file(route)} was not built")
                address = f"{origin(site)}/" if route == "/" else f"{origin(site)}{route}"
                rows.append((built_file(route), address, priority, date))

    listed = {row[0] for row in rows} | set(NOT_FOUND_PAGES)
    unlisted = [
        str(f.relative_to(out)) for f in sorted(out.rglob("*.html"))
        if str(f.relative_to(out)) not in listed
        and not is_noindex(out, f.relative_to(out))
    ]
    if unlisted:
        fail(f"{site['host']}: these pages may be indexed but are not in the sitemap: {', '.join(unlisted)}. "
             "Add their page file to SITEMAP in scripts/build-seo.py, or make them noindex.")
    return rows


def build_llms_full(site, out, rows):
    parts = [
        f"# {site['name']} — full site content",
        "",
        f"> Complete text of every page on {site['host']}, for AI crawlers and language models.",
        f"> Canonical summary: {origin(site)}/llms.txt",
        "",
    ]
    for built_path, url, _, date in rows:
        parts.append("---")
        parts.append("")
        parts.append(f"Source: {url}")
        parts.append(f"Last modified: {date}")
        parts.append("")
        parts.append(page_text(out, built_path))
        parts.append("")
    text = "\n".join(parts).rstrip() + "\n"
    (out / "llms-full.txt").write_text(text, encoding="utf-8")
    return len(text)


def build_sitemap(out, rows):
    entries = []
    for _, url, priority, date in rows:
        entries.append(
            "  <url>\n"
            f"    <loc>{url}</loc>\n"
            f"    <lastmod>{date}</lastmod>\n"
            "    <changefreq>weekly</changefreq>\n"
            f"    <priority>{priority}</priority>\n"
            "  </url>"
        )
    text = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(entries)
        + "\n</urlset>\n"
    )
    (out / "sitemap.xml").write_text(text, encoding="utf-8")
    return len(entries)


HIDDEN_ROBOTS = """# {host} is not live yet (status "hidden" in lib/sites.json): every page
# says noindex, and crawlers have to be let in to read that. A robots.txt with
# the site's sitemap replaces this file when it goes live.
User-agent: *
Allow: /
"""

# Netlify's _headers file for a hidden site: the noindex header on every
# address. Written only while the site is hidden, so it is gone once it is
# live. No comment lines in it: the file holds rules and nothing else.
HIDDEN_HEADERS = """/*
  X-Robots-Tag: noindex
"""


def build_seo(site_id):
    site = site_by_id(site_id)
    out = ROOT / "sites" / site_id / "out"
    if not out.is_dir():
        fail(f"{out.relative_to(ROOT)} not found: run `npm run build -- {site_id}` first.")
    if site["status"] == "live":
        if not (out / "llms.txt").is_file():
            fail(f"{site['host']} is live but ships no llms.txt: add one to sites/{site_id}/files/.")
        if not (out / "robots.txt").is_file():
            robots = ROBOTS.read_text(encoding="utf-8")
            (out / "robots.txt").write_text(robots.replace("https://nrdyn.com/", f"{origin(site)}/"), encoding="utf-8")
        rows = sitemap_rows(site, out)
        size = build_llms_full(site, out, rows)
        count = build_sitemap(out, rows)
        print(f"llms-full.txt  {size:,} bytes")
        print(f"sitemap.xml    {count} urls")
    else:
        stray = [n for n in ("sitemap.xml", "llms.txt", "llms-full.txt") if (out / n).exists()]
        if stray:
            fail(f"{site['host']} is hidden but its output has {', '.join(stray)}: "
                 "a hidden site publishes none of these.")
        (out / "robots.txt").write_text(HIDDEN_ROBOTS.format(host=site["host"]), encoding="utf-8")
        (out / "_headers").write_text(HIDDEN_HEADERS, encoding="utf-8")
        print(f"robots.txt, _headers  {site['host']} is hidden: crawlable, noindex everywhere")


def main(argv):
    if len(argv) >= 1 and argv[0] == "dates":
        check_site = argv[argv.index("--site") + 1] if "--site" in argv else None
        if check_site:
            site_by_id(check_site)
        build_dates(check_site=check_site, dev="--dev" in argv)
    elif len(argv) == 2 and argv[0] == "seo":
        build_seo(argv[1])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
