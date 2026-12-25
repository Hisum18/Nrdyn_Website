#!/usr/bin/env python3
"""Compose the Open Graph cards, og-*.png, into the folders their sites serve.

These used to be opaque binaries with no way to remake them, which is how they
ended up carrying a retired logo and a certification name the rest of the site
had already corrected. This script is the missing half.

WHAT EACH CARD IS
  Each page's own WebGL hero background, desaturated, under a left-to-right
  scrim, with the Nrdyn lockup and that page's real <h1> over the top. The
  headlines are copied from the pages, not written here — if a hero headline
  changes, change it in HEADLINES below to match. (Products' <h1> names no
  product, so its second line does. nrdyn.com's home turns four headlines over;
  its card carries the first, which is the page's <h1>.)

WHY IT IS BUILT THIS WAY
  There is no image library on this machine (no Pillow, no ImageMagick, no
  rsvg) and installing one for five files is a poor trade. So the card is
  composed as SVG and rendered with two tools macOS already has:

    qlmanage  renders the SVG, but only ever emits a *square* thumbnail
    sips      crops, but only from the centre

  Working with both constraints rather than against them: the artwork is drawn
  into the centred 630-tall band of a 1200x1200 canvas, qlmanage renders that
  square 1:1, and sips crops the band straight back out. No scaling, so every
  coordinate below lands exactly where it is written. Trying to render a
  1200x630 SVG directly does not work — qlmanage scales it to fill a square and
  clips the sides.

BEFORE RUNNING: capture the backgrounds
  The backgrounds are live WebGL, so they have to be photographed, not
  exported. With `npm run dev` up, for each page in PAGES:

    1. open the page
    2. document.body.style.visibility = 'hidden'
       document.querySelector('.hero-aurora').style.visibility = 'visible'
    3. screenshot the top 1456x764 of the viewport (that is 1200:630)
    4. save it to BG_DIR as <slug>.jpg (or .png — either is picked up)

  Any capture at roughly 1.9:1 works; it is scaled to fit with
  preserveAspectRatio="slice".

  Prefer JPEG. These are blurred gradients that then get desaturated and
  buried under a scrim, so nothing survives that could show a JPEG artifact,
  and lossless PNG captures of them ran 440KB each against 50KB — 2.1MB of
  repo for five source images is a bad trade for a difference no one can see.

USAGE
  python3 tools/make-og.py            # writes each card into its site's folder
  python3 tools/make-og.py --dry      # writes to a temp dir instead

  The home card is shared by every site (public-shared/); each other card
  belongs to the site whose page uses it (sites/<id>/files/), and nrdyn.com
  serves it too while that site is hidden.
"""
import base64
import pathlib
import re
import struct
import subprocess
import sys
import tempfile

ROOT   = pathlib.Path(__file__).resolve().parent.parent
SHARED = ROOT / "public-shared"
BG_DIR = ROOT / "tools" / "og-backgrounds"

W, H = 1200, 630
BAND = (1200 - H) // 2          # 285 — top of the centred band on the square canvas
LOCK_H = 300                    # lockup height; its own box is 614x707
LOCK_W = round(614 / 707 * LOCK_H)
TEXT_X = 86 + LOCK_W + 56       # text column, clear of the lockup

# slug -> (folder, output filename, headline line 1, headline line 2)
# Lines are each page's <h1>, broken where the page breaks it.
HEADLINES = {
    "home":       ("public-shared",          "og-image.png",      "Excellent people",           "you can count on."),
    "custom-ai":  ("sites/ai/files",         "og-custom-ai.png",  "Custom AI agents,",          "engineered end-to-end."),
    "training":   ("sites/training/files",   "og-training.png",   "Get certified in",           "AI, cloud & DevOps."),
    "marketing":  ("sites/marketing/files",  "og-marketing.png",  "A digital marketing agency", "that drives growth."),
    "products":   ("sites/products/files",   "og-products.png",   "Products, made by Nrdyn.",   "Aldyn, Goaldyn & Fasih."),
}

# og-aldyn.png, beside og-products.png, is the card of the old /aldyn page. No
# page uses it any more, and it is no longer made here; it stays because links
# shared back then still show it.


def lockup():
    """The lockup, inlined and recoloured pure white.

    Cream (--fg) is right on the site's near-black ground but loses contrast
    against mid-grey, which is most of a desaturated shader. Its mask id is
    renamed so it cannot collide with anything else in the composed document.
    """
    src = (SHARED / "lockup.svg").read_text()
    vb = re.search(r'viewBox="([^"]+)"', src).group(1)
    inner = (re.sub(r"^<svg[^>]*>|</svg>$", "", src).strip()
             .replace('id="nrdyn-lockup"', 'id="lk"')
             .replace("url(#nrdyn-lockup)", "url(#lk)")
             .replace("#F4F1EC", "#FFFFFF"))
    return vb, inner


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def find_bg(slug):
    """Backgrounds may be .jpg or .png; JPEG is preferred (see the docstring)."""
    for ext in (".jpg", ".jpeg", ".png"):
        p = BG_DIR / f"{slug}{ext}"
        if p.exists():
            return p
    return None


def compose(bg_path, line1, line2, lock_vb, lock_inner):
    mime = "image/png" if bg_path.suffix == ".png" else "image/jpeg"
    b64 = base64.b64encode(bg_path.read_bytes()).decode()
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
<defs>
  <filter id="gray"><feColorMatrix type="saturate" values="0"/></filter>
  <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#000" stop-opacity="0.86"/>
    <stop offset="0.55" stop-color="#000" stop-opacity="0.62"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.42"/>
  </linearGradient>
</defs>
<rect width="1200" height="1200" fill="#000"/>
<g transform="translate(0,{BAND})">
  <image href="data:{mime};base64,{b64}" x="0" y="0" width="{W}" height="{H}"
         preserveAspectRatio="xMidYMid slice" filter="url(#gray)"/>
  <rect width="{W}" height="{H}" fill="url(#scrim)"/>
  <svg x="86" y="{(H - LOCK_H) // 2}" width="{LOCK_W}" height="{LOCK_H}" viewBox="{lock_vb}">{lock_inner}</svg>
  <text x="{TEXT_X}" y="292" font-family="Helvetica Neue" font-size="44" font-weight="600" fill="#FFFFFF" letter-spacing="-1">{esc(line1)}</text>
  <text x="{TEXT_X}" y="344" font-family="Helvetica Neue" font-size="44" font-weight="600" fill="#FFFFFF" letter-spacing="-1" opacity="0.66">{esc(line2)}</text>
  <text x="{TEXT_X + 2}" y="404" font-family="Menlo" font-size="19" fill="#FFFFFF" opacity="0.5" letter-spacing="3">NRDYN.COM</text>
</g>
</svg>'''


def main():
    dry = "--dry" in sys.argv
    dry_dir = pathlib.Path(tempfile.mkdtemp(prefix="og-")) if dry else None
    lock_vb, lock_inner = lockup()

    missing = [s for s in HEADLINES if find_bg(s) is None]
    if missing:
        sys.exit(f"missing backgrounds in {BG_DIR}: {', '.join(missing)}\n"
                 f"see the capture steps in this file's docstring")

    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        for slug, (folder, name, l1, l2) in HEADLINES.items():
            out_dir = dry_dir or ROOT / folder
            svg = tmp / f"{slug}.svg"
            svg.write_text(compose(find_bg(slug), l1, l2, lock_vb, lock_inner))
            subprocess.run(["qlmanage", "-t", "-s", "1200", "-o", str(tmp), str(svg)],
                           capture_output=True, check=False)
            square = tmp / f"{slug}.svg.png"
            if not square.exists():
                sys.exit(f"qlmanage produced nothing for {slug}")
            subprocess.run(["sips", "-c", str(H), str(W), str(square),
                            "--out", str(out_dir / name)], capture_output=True, check=False)
            data = (out_dir / name).read_bytes()
            w, h = struct.unpack(">II", data[16:24])
            flag = "" if (w, h) == (W, H) else "  ** WRONG SIZE **"
            print(f"  {str(out_dir / name):52s} {w}x{h}  {len(data) // 1024:>4d} KB{flag}")

    if dry_dir:
        print(f"\nwrote to {dry_dir}")


if __name__ == "__main__":
    main()
