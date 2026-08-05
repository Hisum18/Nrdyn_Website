#!/usr/bin/env python3
"""Local dev server that refuses to let the browser cache anything.

`python3 -m http.server` sends Last-Modified but no Cache-Control and no ETag.
With no explicit directive the browser falls back to heuristic freshness — it
reuses the file without revalidating — so edits appear not to have taken and
you end up debugging a page that no longer exists. This sends no-store on every
response instead.

    python3 serve.py [port]        # defaults to 8121
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).parent


class NoCacheHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        """Resolve /training the way Netlify's pretty_urls does.

        Canonicals and the sitemap declare extensionless URLs. If those only
        work in production, local dev tests a set of URLs that does not exist
        and the 404s only show up after deploy.
        """
        local = super().translate_path(path)
        if not Path(local).exists():
            candidate = Path(local + ".html")
            if candidate.is_file():
                return str(candidate)
        return local

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def send_response(self, *args, **kwargs):
        # Drop the Last-Modified that would otherwise feed heuristic caching.
        super().send_response(*args, **kwargs)

    def send_header(self, keyword, value):
        if keyword.lower() == "last-modified":
            return
        super().send_header(keyword, value)

    def log_message(self, fmt, *args):
        # Quiet by default; 404s are still worth hearing about.
        if args and str(args[1]).startswith("4"):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8121
    handler = partial(NoCacheHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
        print(f"serving {ROOT} on http://localhost:{port}  (no-store, no stale pages)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nstopped")


if __name__ == "__main__":
    main()
