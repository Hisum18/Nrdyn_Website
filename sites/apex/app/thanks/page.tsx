import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { PageEffects } from "@/components/page-effects";
import { accentVars } from "@/lib/theme";
import { buildMetadata } from "@/lib/seo";
import { siteHref } from "@/lib/site";

const ACCENT = "#C98A5E";

export const metadata = buildMetadata({
  title: "Thank you — Nrdyn",
  description: "Your message has been sent to Nrdyn. We will respond shortly.",
  path: "/thanks",
  ogDescription: "Your message has been sent to Nrdyn. We will respond shortly.",
  twitterTitle: "Thank you",
  twitterDescription: "Your message has been sent to Nrdyn. We will respond shortly.",
  robots: "noindex, follow",
  // noindex, so nothing here is ever read: no self-canonical, no JSON-LD.
  noCanonical: true,
});

export default function ThanksPage() {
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
          <h1>Thank you.</h1>
          <p>
            Your message is on its way. We&apos;ll come back to you at the address
            you gave us — usually within one business day.
          </p>
          <div className="notfound-links">
            <Link href={siteHref("apex", "/")} className="btn btn-primary">
              Back to home <span className="arrow">→</span>
            </Link>
            <Link href={siteHref("training", "/")} className="btn btn-ghost">
              Browse training
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
