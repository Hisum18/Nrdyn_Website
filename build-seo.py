#!/usr/bin/env python3
"""Regenerate llms-full.txt and sitemap.xml from the built pages.

Both files drift the moment someone edits a page and forgets to update them, so
they are generated rather than hand-maintained. Content is scraped from the
static export (`out/`, produced by `next build`) rather than the .tsx sources,
since that's the actual HTML a crawler sees. `lastmod` comes from git history
on the corresponding page source instead — `out/` is a gitignored build
artifact with no history of its own.

    npm run build && python3 build-seo.py

Run it on every deploy, or wire it into a pre-commit hook.
"""
import html
import re
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent
OUT = ROOT / "out"
PUBLIC = ROOT / "public"

# built file (in out/), source file (for git lastmod), live route, sitemap priority
PAGES = [
    ("index.html", "app/page.tsx", "https://nrdyn.com/", "1.0"),
    ("custom-ai-solutions.html", "app/custom-ai-solutions/page.tsx", "https://nrdyn.com/custom-ai-solutions", "0.9"),
    ("training.html", "app/training/page.tsx", "https://nrdyn.com/training", "0.9"),
    ("digital-marketing.html", "app/digital-marketing/page.tsx", "https://nrdyn.com/digital-marketing", "0.9"),
    ("aldyn.html", "app/aldyn/page.tsx", "https://nrdyn.com/aldyn", "0.9"),
    ("about.html", "app/about/page.tsx", "https://nrdyn.com/about", "0.8"),
    ("contact.html", "app/contact/page.tsx", "https://nrdyn.com/contact", "0.7"),
    ("privacy.html", "app/privacy/page.tsx", "https://nrdyn.com/privacy", "0.3"),
]

# /thanks and /404 are noindex and deliberately absent from the sitemap.

COURSES_TS = "lib/courses.ts"


def course_slugs():
    """Slug for every course declared in lib/courses.ts.

    Used by --dates, which runs as a prebuild and therefore cannot look at out/.
    The four-space indent matches only top-level entries of the COURSES array,
    not the nested objects inside a `detail` block. A slug here with no page
    behind it just leaves an unused key in page-dates.json, which is harmless —
    the sitemap and llms-full.txt get their list from the build output instead,
    below, so nothing can reach a crawler on the strength of this regex alone.
    """
    src = (ROOT / COURSES_TS).read_text()
    return re.findall(r'^    id: "([a-z0-9-]+)",$', src, flags=re.M)


def course_pages():
    """The course pages that actually built, as (built, source, url, priority).

    Globbed from out/ rather than derived from lib/courses.ts on purpose: a
    course only gets a page when its `detail` block is written, and reading the
    build output means that predicate governs the sitemap without this script
    having to know the rule. If Next did not emit it, it is not published.
    """
    if not OUT.is_dir():
        return []
    return [
        (f"training/{f.name}", COURSES_TS, f"https://nrdyn.com/training/{f.stem}", "0.8")
        for f in sorted((OUT / "training").glob("*.html"))
    ]


def last_modified(source_path):
    """Committed date of the source file, falling back to today for uncommitted work."""
    try:
        out = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", source_path],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout.strip()
        if out:
            return out
    except (subprocess.CalledProcessError, FileNotFoundError):
        pass
    import datetime
    return datetime.date.today().isoformat()


def page_text(built_path):
    """Strip a built page down to readable markdown — no nav, no chrome, no scripts."""
    src = (OUT / built_path).read_text()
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


def build_llms_full():
    parts = [
        "# Nrdyn — full site content",
        "",
        "> Complete text of every page on nrdyn.com, for AI crawlers and language models.",
        "> Canonical summary: https://nrdyn.com/llms.txt",
        "",
    ]
    for built_path, source_path, url, _ in PAGES + course_pages():
        parts.append("---")
        parts.append("")
        parts.append(f"Source: {url}")
        parts.append(f"Last modified: {last_modified(source_path)}")
        parts.append("")
        parts.append(page_text(built_path))
        parts.append("")
    out = "\n".join(parts).rstrip() + "\n"
    # Written to both: public/ so it's committed and next dev serves it, and
    # out/ directly since next build already copied public/ before this ran —
    # without the second write, this deploy would publish yesterday's file.
    (PUBLIC / "llms-full.txt").write_text(out)
    if OUT.is_dir():
        (OUT / "llms-full.txt").write_text(out)
    return len(out)


def build_sitemap():
    rows = []
    for _, source_path, url, priority in PAGES + course_pages():
        rows.append(
            "  <url>\n"
            f"    <loc>{url}</loc>\n"
            f"    <lastmod>{last_modified(source_path)}</lastmod>\n"
            "    <changefreq>weekly</changefreq>\n"
            f"    <priority>{priority}</priority>\n"
            "  </url>"
        )
    out = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(rows)
        + "\n</urlset>\n"
    )
    (PUBLIC / "sitemap.xml").write_text(out)
    if OUT.is_dir():
        (OUT / "sitemap.xml").write_text(out)
    return len(rows)


def build_dates():
    """Write lib/page-dates.json so pages can stamp a real dateModified.

    The five content pages used to hardcode dateModified, and it drifted 12-15
    days behind the source. last_modified() already derives the true date for
    the sitemap, but this script runs after `next build` and so cannot feed the
    pages it would be correcting. Running this mode as a prebuild step closes
    that gap with the same git call rather than a second implementation.

    Deliberately not execSync'd from a server component: Netlify shallow-clones
    by default, and a file untouched within the clone depth would silently
    report today. Generating once, here, makes that failure visible in one
    place — and the committed JSON keeps `next dev` working in a git-less
    checkout.
    """
    dates = {route_path(url): last_modified(src) for _, src, url, _ in PAGES}
    # Every course page renders from lib/courses.ts, so they share its date —
    # the route file only holds the layout.
    courses_date = last_modified(COURSES_TS)
    for slug in course_slugs():
        dates[f"/training/{slug}"] = courses_date
    target = ROOT / "lib" / "page-dates.json"
    target.write_text(json.dumps(dates, indent=2, sort_keys=True) + "\n")
    return len(dates)


def route_path(url):
    """https://nrdyn.com/training -> /training ; https://nrdyn.com/ -> /"""
    tail = url.replace("https://nrdyn.com", "", 1)
    return tail or "/"


if __name__ == "__main__":
    if "--dates" in sys.argv:
        n = build_dates()
        print(f"page-dates.json {n} routes")
        sys.exit(0)
    if not OUT.is_dir():
        sys.exit("out/ not found — run `npm run build` first.")
    size = build_llms_full()
    count = build_sitemap()
    print(f"llms-full.txt  {size:,} bytes")
    print(f"sitemap.xml    {count} urls")
