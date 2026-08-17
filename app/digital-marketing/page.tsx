import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { HeroBanner } from "@/components/ui/hero-banner";
import { accentVars, accent2For, coolThemeVars } from "@/lib/theme";
import { buildMetadata, JsonLd } from "@/lib/seo";

const ACCENT = "#7FA9D9";

export const metadata = buildMetadata({
  title: "Nrdyn — Digital Marketing Agency: SEO, PPC & Web Design",
  description:
    "Nrdyn's digital marketing agency offers website design, SEO, PPC and paid ads, social media, content, email marketing, branding, conversion optimization, analytics, and lead generation.",
  keywords:
    "digital marketing agency, website design services, social media marketing services, ad campaign management, PPC management, SEO services, content marketing services, email marketing services, branding services, lead generation services",
  path: "/digital-marketing",
  ogDescription:
    "Full-service growth: website design, SEO, PPC, social, content, email, branding, CRO, analytics, and lead generation.",
  twitterDescription: "Full-service growth from a team that understands the product.",
  ogImage: "/og-marketing.png",
  ogImageAlt: "Nrdyn Digital Marketing Agency",
});

const orgGraph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/" },
    {
      "@type": "WebPage",
      "@id": "https://nrdyn.com/digital-marketing#webpage",
      url: "https://nrdyn.com/digital-marketing",
      name: "Nrdyn — Digital Marketing Agency: SEO, PPC & Web Design",
      description:
        "Nrdyn's digital marketing division offers website design, SEO, PPC and paid ads, social media, content marketing, email marketing, branding, conversion optimization, analytics, and lead generation.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/digital-marketing#service" },
      publisher: { "@id": "https://nrdyn.com/#organization" },
      dateModified: "2026-08-05",
      inLanguage: "en-US",
    },
    {
      "@type": "Service",
      "@id": "https://nrdyn.com/digital-marketing#service",
      name: "Digital Marketing Agency",
      serviceType: "Digital marketing agency services",
      url: "https://nrdyn.com/digital-marketing",
      description:
        "Nrdyn's digital marketing division offers website design, SEO, PPC and paid ads, social media, content marketing, email marketing, branding, conversion optimization, analytics, and lead generation.",
      provider: { "@id": "https://nrdyn.com/#organization" },
      areaServed: { "@type": "Place", name: "Worldwide" },
    },
  ],
};

const servicesGraph = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: [
    { "@type": "Service", name: "Website Design Services", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Custom website design and development built to convert, load fast, and rank." },
    { "@type": "Service", name: "SEO Services", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Technical, on-page, and content SEO to grow organic traffic and rankings." },
    { "@type": "Service", name: "PPC Management", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Paid search and paid social campaign management across Google and Meta." },
    { "@type": "Service", name: "Social Media Marketing Services", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Organic social strategy, content, and community management." },
    { "@type": "Service", name: "Content Marketing Services", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Content strategy and copywriting that earns traffic and trust." },
    { "@type": "Service", name: "Email Marketing Services", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Lifecycle email, newsletters, and automation that drive revenue." },
    { "@type": "Service", name: "Branding Services", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Brand strategy and visual identity that make you recognizable." },
    { "@type": "Service", name: "Conversion Rate Optimization", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Landing page design and CRO testing to turn traffic into customers." },
    { "@type": "Service", name: "Marketing Analytics & Reporting", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Tracking, dashboards, and reporting so every dollar is accountable." },
    { "@type": "Service", name: "Lead Generation Services", provider: { "@id": "https://nrdyn.com/#organization" }, description: "Multi-channel lead generation that fills your pipeline with qualified prospects." },
  ],
};

const faqGraph = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://nrdyn.com/digital-marketing#faq",
  isPartOf: { "@id": "https://nrdyn.com/digital-marketing#webpage" },
  mainEntity: [
    {
      "@type": "Question",
      name: "What services does Nrdyn's digital marketing agency offer?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nrdyn offers website design, SEO, PPC and paid ad management, social media marketing, content marketing and copywriting, email marketing, branding and visual identity, landing page and conversion rate optimization, marketing analytics and reporting, and lead generation.",
      },
    },
    {
      "@type": "Question",
      name: "What is the difference between SEO and PPC?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SEO earns unpaid organic rankings over time and compounds; PPC buys immediate visibility through paid ads you pay per click. Most businesses use both: Nrdyn runs PPC for fast results while SEO builds durable, lower-cost traffic.",
      },
    },
    {
      "@type": "Question",
      name: "How do I get more leads online?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Online lead generation combines a fast, conversion-focused website, SEO and content to attract demand, paid ads to accelerate it, and email plus CRO to convert. Nrdyn builds these as one connected system.",
      },
    },
    {
      "@type": "Question",
      name: "How much does a digital marketing agency cost?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Digital marketing pricing depends on scope and channels. Nrdyn scopes engagements to your goals: project-based for website design and branding, monthly retainers for SEO, PPC, and ongoing growth. Email info@nrdyn.com for a quote.",
      },
    },
  ],
};

const SERVICES = [
  { id: "web-design", badge: "Web", title: "Website design services", summary: "Custom websites built to convert, load fast, and rank. The foundation every other channel points at." },
  { id: "seo", badge: "Organic", title: "SEO services", summary: "Technical, on-page, and content SEO that grows organic traffic and compounds over time." },
  { id: "ppc", badge: "Paid", title: "PPC & ad campaign management", summary: "Paid search and paid social across Google and Meta, managed against return on ad spend." },
  { id: "social-media", badge: "Social", title: "Social media marketing", summary: "Organic social strategy, content, and community management that builds an audience." },
  { id: "content-marketing", badge: "Content", title: "Content marketing & copywriting", summary: "Content strategy and copy that earns traffic, answers buyer questions, and builds trust." },
  { id: "email-marketing", badge: "Email", title: "Email marketing services", summary: "Lifecycle email, newsletters, and automation that turn subscribers into revenue." },
  { id: "branding", badge: "Brand", title: "Branding & visual identity", summary: "Brand strategy and identity systems that make you recognizable and memorable." },
  { id: "cro", badge: "CRO", title: "Landing pages & conversion optimization", summary: "Landing page design and CRO testing that turn existing traffic into more customers." },
  { id: "analytics", badge: "Data", title: "Marketing analytics & reporting", summary: "Tracking, dashboards, and clear reporting so every marketing dollar is accountable." },
  { id: "lead-generation", badge: "Pipeline", title: "Lead generation services", summary: "Multi-channel lead generation that fills your pipeline with qualified prospects." },
];

const FAQS = [
  {
    q: "What services does Nrdyn's digital marketing agency offer?",
    a: "Nrdyn offers website design, SEO, PPC and paid ad management, social media marketing, content marketing and copywriting, email marketing, branding and visual identity, landing page and conversion rate optimization, marketing analytics and reporting, and lead generation.",
  },
  {
    q: "What is the difference between SEO and PPC?",
    a: "SEO earns unpaid organic rankings over time and compounds; PPC buys immediate visibility through paid ads you pay per click. Most businesses use both: Nrdyn runs PPC for fast results while SEO builds durable, lower-cost traffic.",
  },
  {
    q: "How do I get more leads online?",
    a: "Online lead generation combines a fast, conversion-focused website, SEO and content to attract demand, paid ads to accelerate it, and email plus CRO to convert. Nrdyn builds these as one connected system.",
  },
  {
    q: "How much does a digital marketing agency cost?",
    a: "Digital marketing pricing depends on scope and channels. Nrdyn scopes engagements to your goals: project-based for website design and branding, monthly retainers for SEO, PPC, and ongoing growth. Email info@nrdyn.com for a quote.",
  },
];

export default function DigitalMarketingPage() {
  return (
    <div style={{ ...coolThemeVars(), ...accentVars(ACCENT) }}>
      <JsonLd data={orgGraph} />
      <JsonLd data={servicesGraph} />
      <JsonLd data={faqGraph} />
      <PageEffects />

      <noscript>
        <div
          style={{
            maxWidth: 880,
            margin: "0 auto",
            padding: "80px 32px",
            fontFamily: "system-ui,sans-serif",
            color: "#F4F1EC",
            background: "#0B0A0A",
            lineHeight: 1.6,
          }}
        >
          <h2 style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em" }}>
            Digital Marketing Agency — Nrdyn
          </h2>
          <p>
            Website design, SEO, PPC, social media, content, email marketing,
            branding, conversion optimization, analytics, and lead generation. Email
            info@nrdyn.com.
          </p>
        </div>
      </noscript>

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Get Started" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <HeroBanner
          title={
            <>
              A digital marketing agency that <span className="accent">drives growth.</span>
            </>
          }
          description="Nrdyn's digital marketing agency builds growth as one connected system: website design, SEO, paid ads, social, content, email, branding, conversion optimization, analytics, and lead generation, all measured against pipeline."
          primaryText="See services"
          primaryHref="#services"
          secondaryText="Request a proposal"
          secondaryHref="/contact"
          scrollCueHref="#services"
          scrollCueLabel="Scroll to services"
        />

        <section className="logo-cloud reveal" aria-labelledby="platforms-heading">
          <h2 id="platforms-heading" className="logo-cloud-title">
            Channels we plan, run, and report on
          </h2>
          <div className="logo-cloud-group">
            <a className="logo-cloud-reveal" href="#services">
              See the services behind them <span className="arrow" aria-hidden="true">→</span>
            </a>
            <ul className="logo-grid">
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="Google">
                  <path fill="currentColor" d="M12 11v2.8h4.6a3.9 3.9 0 0 1-1.7 2.6l2.7 2.1c1.6-1.5 2.5-3.6 2.5-6.2 0-.6-.05-1.2-.16-1.7z" />
                  <path fill="currentColor" d="M12 20.5c2.3 0 4.2-.75 5.6-2l-2.7-2.1a5.1 5.1 0 0 1-7.6-2.7l-2.8 2.2A8.5 8.5 0 0 0 12 20.5" />
                  <path fill="currentColor" d="M7.3 13.7a5.1 5.1 0 0 1 0-3.3L4.5 8.2a8.5 8.5 0 0 0 0 7.7z" />
                  <path fill="currentColor" d="M12 6.9c1.3 0 2.4.45 3.3 1.3l2.4-2.4A8.5 8.5 0 0 0 4.5 8.2l2.8 2.2A5.1 5.1 0 0 1 12 6.9" />
                </svg>
              </li>
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="Meta">
                  <path fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" d="M3 15.2c0-3.7 1.9-7.7 4.3-7.7 1.4 0 2.4 1.1 3.4 2.7L12 12.4l1.3-2.2c1-1.6 2-2.7 3.4-2.7 2.4 0 4.3 4 4.3 7.7 0 1.6-.8 2.6-2.1 2.6-1.6 0-2.6-1.4-3.9-3.7L12 9.9l-3 6.2c-1.3 2.3-2.3 3.7-3.9 3.7-1.3 0-2.1-1-2.1-2.6" />
                </svg>
              </li>
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="Instagram">
                  <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" fill="none" stroke="currentColor" strokeWidth={1.9} />
                  <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth={1.9} />
                  <circle cx="17.1" cy="6.9" r="1.25" fill="currentColor" />
                </svg>
              </li>
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="LinkedIn">
                  <rect x="3" y="3" width="18" height="18" rx="3.4" fill="none" stroke="currentColor" strokeWidth={1.9} />
                  <circle cx="7.6" cy="7.7" r="1.35" fill="currentColor" />
                  <rect x="6.5" y="10.3" width="2.2" height="7.2" fill="currentColor" />
                  <path fill="currentColor" d="M11 10.3h2.1v1a3 3 0 0 1 2.6-1.2c2 0 2.8 1.2 2.8 3.4v4h-2.2v-3.6c0-1.1-.4-1.7-1.3-1.7s-1.8.6-1.8 1.9v3.4H11z" />
                </svg>
              </li>
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="YouTube">
                  <rect x="2.2" y="5.6" width="19.6" height="12.8" rx="4" fill="none" stroke="currentColor" strokeWidth={1.9} />
                  <path fill="currentColor" d="M10.3 9.3 15 12l-4.7 2.7z" />
                </svg>
              </li>
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="X">
                  <path fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" d="M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4" />
                </svg>
              </li>
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="TikTok">
                  <path fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round" d="M14 3.2v10.9a3.6 3.6 0 1 1-3.1-3.6M14 3.2a5 5 0 0 0 5 5" />
                </svg>
              </li>
              <li>
                <svg viewBox="0 0 24 24" role="img" aria-label="Google Analytics">
                  <g fill="currentColor">
                    <rect x="3.6" y="13.4" width="3.6" height="7" rx="1.8" />
                    <rect x="10.2" y="9" width="3.6" height="11.4" rx="1.8" />
                    <rect x="16.8" y="3.6" width="3.6" height="16.8" rx="1.8" />
                  </g>
                </svg>
              </li>
            </ul>
          </div>
        </section>

        {/* See the note on Training's course grid: aria-label alone left the
            outline jumping h1 -> h3 across all ten service cards. */}
        <section id="services" aria-labelledby="services-heading">
          <h2 id="services-heading" className="sr-only">
            Marketing services
          </h2>
          {/* An index, not a card grid. Ten services in identical boxes, two
              across and five rows deep, was the same shape repeated until it
              stopped carrying information — nothing on the page said which of
              these mattered or how they related. As numbered rows on hairlines
              the whole offering reads in one pass, in roughly half the height,
              and the count itself becomes the point: ten channels, one agency. */}
          <div className="svc-index-wrap">
            <ol className="svc-index reveal">
              {SERVICES.map((s, i) => (
                <li key={s.id} id={s.id} className="svc-index-row">
                  <span className="svc-index-num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="svc-index-badge">{s.badge}</span>
                  <div className="svc-index-body">
                    <h3>{s.title}</h3>
                    <p>{s.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="faq">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2>Questions prospects ask first</h2>
            </div>
          </div>
          <div className="faq-list reveal">
            {FAQS.map((item, i) => (
              <details key={item.q} className="faq-item" open={i === 0}>
                <summary>
                  {item.q} <span className="faq-plus" aria-hidden="true">+</span>
                </summary>
                <div className="faq-answer">
                  <p>{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </section>

        <section className="cta">
          <h2 className="reveal">Tell us what you&apos;re trying to grow</h2>
          <p className="reveal">
            Send us your goals and current channels. We&apos;ll come back with a plan
            tied to revenue rather than impressions.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href="/contact" className="btn btn-primary">
              Request a proposal <span className="arrow">→</span>
            </Link>
            <Link href="/aldyn" className="btn btn-ghost">
              Meet Aldyn
            </Link>
          </div>
        </section>
      </main>

      <Footer showFaqLink />
    </div>
  );
}
