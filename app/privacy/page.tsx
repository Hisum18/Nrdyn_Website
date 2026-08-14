import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { PageEffects } from "@/components/page-effects";
import { accentVars } from "@/lib/theme";
import { buildMetadata, JsonLd } from "@/lib/seo";

const ACCENT = "#C98A5E";

export const metadata = buildMetadata({
  title: "Privacy Policy — Nrdyn",
  description:
    "How Nrdyn collects, uses, and retains information from nrdyn.com, including the contact form, hosting logs, and web fonts.",
  path: "/privacy",
  ogDescription: "How nrdyn.com handles your data.",
  twitterTitle: "Privacy Policy",
  twitterDescription: "How nrdyn.com handles your data.",
  robots: "index, follow",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/", logo: "https://nrdyn.com/logo.png", email: "info@nrdyn.com" },
    { "@type": "WebSite", "@id": "https://nrdyn.com/#website", url: "https://nrdyn.com/", name: "Nrdyn", publisher: { "@id": "https://nrdyn.com/#organization" } },
    {
      "@type": "WebPage",
      "@id": "https://nrdyn.com/privacy#webpage",
      url: "https://nrdyn.com/privacy",
      name: "Privacy Policy",
      description: "How nrdyn.com handles your data.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/#organization" },
      inLanguage: "en",
    },
  ],
};

export default function PrivacyPage() {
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
        <header className="page-hero">
          <div className="eyebrow">Legal</div>
          <h1>
            Privacy <span className="accent">policy.</span>
          </h1>
          <p className="lede">
            Effective date: July 31, 2026. This policy describes how Nrdyn handles
            information collected through nrdyn.com.
          </p>
        </header>

        <div className="legal-body">
          <h2>What we collect</h2>
          <p>
            nrdyn.com is an informational website. We do not require an account, and
            we do not use advertising trackers or analytics cookies on this site.
          </p>
          <ul>
            <li>
              <strong>Contact form.</strong> If you submit our contact form, we
              receive the details you provide (name, email, company, and message). We
              use them solely to respond to your inquiry.
            </li>
            <li>
              <strong>Email.</strong> If you email info@nrdyn.com, we receive your
              email address and the contents of your message.
            </li>
            <li>
              <strong>Hosting logs.</strong> The site is hosted on Netlify, which may
              process standard technical data (such as IP addresses) in server logs
              to deliver and secure the site. See{" "}
              <a href="https://www.netlify.com/privacy/" rel="noopener">
                Netlify&apos;s privacy policy
              </a>
              .
            </li>
            <li>
              <strong>Fonts.</strong> Web fonts are served from nrdyn.com itself. They
              are downloaded when the site is built and bundled with it, so your
              browser never requests them from Google or any other font host, and no
              request carrying your IP address reaches a third party for them.
            </li>
          </ul>

          <h2>How we use information</h2>
          <p>
            We use the information you send us only to respond to your inquiry and
            carry out the engagement you request. We do not sell personal
            information.
          </p>

          <h2>Retention and your choices</h2>
          <p>
            We keep correspondence for as long as needed to handle your request and
            our business records. To ask what we hold about you, or to request
            correction or deletion, email{" "}
            <a href="mailto:info@nrdyn.com">info@nrdyn.com</a>.
          </p>

          <h2>Aldyn product data</h2>
          <p>
            The Aldyn software product handles customer case data under the
            agreement provided to Aldyn customers, separate from this website
            policy. For questions about Aldyn data handling, contact{" "}
            <a href="mailto:info@nrdyn.com">info@nrdyn.com</a>.
          </p>

          <h2>Changes</h2>
          <p>If this policy changes, we will update this page and its effective date.</p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
