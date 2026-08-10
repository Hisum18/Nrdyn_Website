import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { PageEffects } from "@/components/page-effects";
import { accentVars } from "@/lib/theme";
import { buildMetadata, JsonLd } from "@/lib/seo";

const ACCENT = "#C98A5E";

export const metadata = buildMetadata({
  title: "Thank you — Nrdyn",
  description: "Your message has been sent to Nrdyn. We will respond shortly.",
  path: "/thanks",
  ogDescription: "Your message has been sent to Nrdyn. We will respond shortly.",
  twitterTitle: "Thank you",
  twitterDescription: "Your message has been sent to Nrdyn. We will respond shortly.",
  robots: "noindex, follow",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/", logo: "https://nrdyn.com/logo.png", email: "info@nrdyn.com" },
    { "@type": "WebSite", "@id": "https://nrdyn.com/#website", url: "https://nrdyn.com/", name: "Nrdyn", publisher: { "@id": "https://nrdyn.com/#organization" } },
    {
      "@type": "WebPage",
      "@id": "https://nrdyn.com/thanks#webpage",
      url: "https://nrdyn.com/thanks",
      name: "Thank you",
      description: "Your message has been sent to Nrdyn. We will respond shortly.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/#organization" },
      inLanguage: "en",
    },
  ],
};

export default function ThanksPage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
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
            <Link href="/" className="btn btn-primary">
              Back to home <span className="arrow">→</span>
            </Link>
            <Link href="/training" className="btn btn-ghost">
              Browse training
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
