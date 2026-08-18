import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { accentVars, accent2For } from "@/lib/theme";
import { buildMetadata, JsonLd } from "@/lib/seo";

// Eucalyptus, for the steadiness you want on the page where someone hands over
// their details. Not the dark green that reads as "safe" on a white page: the
// ground here is already near-black, so the accent is the light thing on top of
// it and a genuinely dark green lands at 2.5:1 — unreadable. This keeps the
// forest character (desaturated, no mint) at 6.64:1 against the ground.
const ACCENT = "#5FA383";

export const metadata = buildMetadata({
  title: "Contact Nrdyn — Custom AI, Training, Marketing & Aldyn",
  description:
    "Contact Nrdyn about a custom AI build, certification training for your team, a marketing engagement, or an Aldyn demo.",
  path: "/contact",
  ogDescription:
    "Contact Nrdyn about a custom AI build, certification training, a marketing engagement, or an Aldyn demo.",
  twitterTitle: "Contact Nrdyn",
  twitterDescription:
    "Custom AI, certification training, digital marketing, or an Aldyn demo — send a note and the right division answers.",
  robots: "index, follow, max-snippet:-1, max-image-preview:large",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/", logo: "https://nrdyn.com/logo.png", email: "info@nrdyn.com" },
    { "@type": "WebSite", "@id": "https://nrdyn.com/#website", url: "https://nrdyn.com/", name: "Nrdyn", publisher: { "@id": "https://nrdyn.com/#organization" } },
    {
      "@type": "ContactPage",
      "@id": "https://nrdyn.com/contact#webpage",
      url: "https://nrdyn.com/contact",
      name: "Contact Nrdyn",
      description: "Contact Nrdyn about a custom AI build, certification training, a marketing engagement, or an Aldyn demo.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/#organization" },
      inLanguage: "en",
    },
  ],
};

export default function ContactPage() {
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
        {/* The division pages moved to the shader background and this one was
            left on the flat ground, which is what made it read as a page from
            an older version of the site. .hero-aurora is fixed and full-page,
            so it sits behind everything without pushing the form down. */}
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        {/* Same staggered entrance the division heroes use. This page kept the
            shader background but not the animation, so arriving here from any
            other tab dropped the motion the rest of the site had just shown
            you. The form is the fourth beat rather than being left out: it is
            the point of the page and sits above the fold with the hero. */}
        <header className="page-hero">
          <div className="eyebrow hero-intro hero-intro-1">Contact</div>
          <h1 className="hero-intro hero-intro-2">
            Tell us what you&apos;re <span className="accent">building.</span>
          </h1>
          <p className="lede hero-intro hero-intro-3">
            A custom AI build, certification training for your team, a marketing
            engagement, or an Aldyn demo. Send a note and the division that handles
            it will answer.
          </p>
        </header>

        <div className="contact-wrap hero-intro hero-intro-4">
          <form
            action="/thanks"
            className="contact-form"
            method="POST"
            name="contact"
            data-netlify="true"
            netlify-honeypot="bot-field"
          >
            <input type="hidden" name="form-name" value="contact" />
            <p className="hp-field" aria-hidden="true">
              <label>
                Don&apos;t fill this out if you&apos;re human:{" "}
                <input name="bot-field" tabIndex={-1} autoComplete="off" />
              </label>
            </p>
            <div className="form-row">
              <div>
                <label htmlFor="cf-name">Name</label>
                <input id="cf-name" name="name" type="text" autoComplete="name" required />
              </div>
              <div>
                <label htmlFor="cf-email">Email</label>
                <input id="cf-email" name="email" type="email" autoComplete="email" required />
              </div>
            </div>
            <div className="form-row">
              <div>
                <label htmlFor="cf-company">
                  Company <span className="label-note">(optional)</span>
                </label>
                <input id="cf-company" name="company" type="text" autoComplete="organization" />
              </div>
              <div>
                <label htmlFor="cf-interest">I&apos;m interested in</label>
                <select id="cf-interest" name="interest">
                  <option>Custom AI Solutions</option>
                  <option>Training &amp; Certifications</option>
                  <option>Digital Marketing</option>
                  <option>Aldyn (IRS audit software)</option>
                  <option>Something else</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="cf-message">Message</label>
              <textarea id="cf-message" name="message" required />
            </div>
            <button type="submit" className="btn btn-primary">
              Send message <span className="arrow">→</span>
            </button>
          </form>
          <p className="contact-alt">
            Prefer email? Reach us directly at <a href="mailto:info@nrdyn.com">info@nrdyn.com</a>.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
