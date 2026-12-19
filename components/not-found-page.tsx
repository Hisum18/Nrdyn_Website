import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { PageEffects } from "@/components/page-effects";
import { accentVars } from "@/lib/theme";
import { buildMetadata } from "@/lib/seo";
import { CURRENT, siteHref } from "@/lib/site";

/* Every site's not-found page: each sites/<id>/app/not-found.tsx re-exports
   this file. Its words are nrdyn.com's on every site, as on every other page
   of a hidden site; only its home link is that site's own home. */

const ACCENT = "#C98A5E";

export const metadata = buildMetadata({
  title: "Page not found — Nrdyn",
  description: "That page does not exist on nrdyn.com.",
  path: "/404",
  ogDescription: "That page does not exist on nrdyn.com.",
  twitterTitle: "Page not found",
  twitterDescription: "That page does not exist on nrdyn.com.",
  // Next emits its own <meta name="robots" content="noindex"> for not-found;
  // a string here produced a second, contradictory tag. `follow` is the
  // default, so standing down changes nothing a crawler sees.
  noRobots: true,
  noCanonical: true,
});

export default function NotFound() {
  return (
    <div style={accentVars(ACCENT)}>
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav />

      <main id="main">
        <div className="notfound">
          <h1>Page not found.</h1>
          <p>
            That URL doesn&apos;t exist on nrdyn.com. It may have moved, or the link
            that sent you here may be out of date.
          </p>
          <div className="notfound-links">
            <Link href={siteHref(CURRENT.id, "/")} className="btn btn-primary">
              Back to home <span className="arrow">→</span>
            </Link>
            <Link href={siteHref("apex", "/contact")} className="btn btn-ghost">
              Contact us
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
