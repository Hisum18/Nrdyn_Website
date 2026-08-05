#!/usr/bin/env python3
"""Regenerate llms-full.txt and sitemap.xml from the pages themselves.

Both files drift the moment someone edits a page and forgets to update them, so
they are generated rather than hand-maintained. `lastmod` comes from git, which
means it reflects when a page actually changed rather than when this ran.

    python3 build-seo.py

Run it on every deploy, or wire it into a pre-commit hook.
"""
import html
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent

# file, live route, sitemap priority
PAGES = [
    ("index.html", "https://nrdyn.com/", "1.0"),
    ("custom-ai-solutions.html", "https://nrdyn.com/custom-ai-solutions", "0.9"),
    ("training.html", "https://nrdyn.com/training", "0.9"),
    ("digital-marketing.html", "https://nrdyn.com/digital-marketing", "0.9"),
    ("aldyn.html", "https://nrdyn.com/aldyn", "0.9"),
    ("contact.html", "https://nrdyn.com/contact", "0.7"),
    ("privacy.html", "https://nrdyn.com/privacy", "0.3"),
]

# /thanks and /404 are noindex and deliberately absent from the sitemap.


def last_modified(path):
    """Committed date of the file, falling back to today for uncommitted work."""
    try:
        out = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", path],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout.strip()
        if out:
            return out
    except (subprocess.CalledProcessError, FileNotFoundError):
        pass
    import datetime
    return datetime.date.today().isoformat()


def page_text(path):
    """Strip a page down to readable markdown — no nav, no chrome, no scripts."""
    src = (ROOT / path).read_text()
    body = src.split("</head>", 1)[1] if "</head>" in src else src

    # Chrome and machinery carry no meaning for a reader.
    body = re.sub(r"<(script|style|noscript|svg|nav|footer)\b.*?</\1>", "", body, flags=re.S)
    body = re.sub(r'<div class="scene-stage".*?</div>', "", body, flags=re.S)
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
    return text.strip()


def build_llms_full():
    parts = [
        "# Nrdyn — full site content",
        "",
        "> Complete text of every page on nrdyn.com, for AI crawlers and language models.",
        "> Canonical summary: https://nrdyn.com/llms.txt",
        "",
    ]
    for path, url, _ in PAGES:
        parts.append("---")
        parts.append("")
        parts.append(f"Source: {url}")
        parts.append(f"Last modified: {last_modified(path)}")
        parts.append("")
        parts.append(page_text(path))
        parts.append("")
    out = "\n".join(parts).rstrip() + "\n"
    (ROOT / "llms-full.txt").write_text(out)
    return len(out)


def build_sitemap():
    rows = []
    for path, url, priority in PAGES:
        rows.append(
            "  <url>\n"
            f"    <loc>{url}</loc>\n"
            f"    <lastmod>{last_modified(path)}</lastmod>\n"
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
    (ROOT / "sitemap.xml").write_text(out)
    return len(PAGES)


if __name__ == "__main__":
    size = build_llms_full()
    count = build_sitemap()
    print(f"llms-full.txt  {size:,} bytes")
    print(f"sitemap.xml    {count} urls")
