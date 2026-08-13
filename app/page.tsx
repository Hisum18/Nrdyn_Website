import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { accentVars, accent2For } from "@/lib/theme";
import { CardGlow } from "@/components/ui/card-glow";
import { buildMetadata, JsonLd } from "@/lib/seo";

const ACCENT = "#C98A5E";

export const metadata = buildMetadata({
  title: "Nrdyn — Custom AI, Training, Marketing & Aldyn Software",
  description:
    "Nrdyn is one company with four divisions: custom AI solutions, AI/DevOps/cloud training and certifications, a digital marketing agency, and the Aldyn IRS-audit software.",
  keywords:
    "Nrdyn, custom AI solutions for business, enterprise AI consulting company, AI infrastructure company, agentic AI development company, AI training, digital marketing agency, Aldyn",
  path: "/",
  ogDescription:
    "One company, four divisions: custom AI solutions, training & certifications, digital marketing, and the Aldyn IRS-audit software product.",
});

const organizationGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://nrdyn.com/#organization",
      name: "Nrdyn",
      alternateName: ["NRDYN"],
      url: "https://nrdyn.com/",
      logo: {
        "@type": "ImageObject",
        "@id": "https://nrdyn.com/#logo",
        url: "https://nrdyn.com/logo.png",
        width: 512,
        height: 512,
        caption: "Nrdyn",
      },
      image: { "@id": "https://nrdyn.com/#logo" },
      description:
        "Nrdyn is a company that provides custom AI solutions, AI/DevOps/cloud training and certifications, digital marketing, and the Aldyn software product.",
      foundingDate: "2024",
      email: "info@nrdyn.com",
      areaServed: { "@type": "Place", name: "Worldwide" },
      sameAs: ["https://github.com/aldyn-nrdyn"],
      contactPoint: {
        "@type": "ContactPoint",
        email: "info@nrdyn.com",
        contactType: "sales",
        availableLanguage: ["English"],
      },
      knowsAbout: [
        "Custom AI Agents",
        "Agentic AI Development",
        "AI Infrastructure",
        "System Engineering",
        "Network Engineering",
        "AI Observability",
        "Cloud Consulting",
        "DevOps Training",
        "Red Hat Certification",
        "Cisco CCNA",
        "AWS Certification",
        "Digital Marketing",
        "SEO",
        "IRS Audit Software",
      ],
      department: [
        { "@id": "https://nrdyn.com/custom-ai-solutions#service" },
        { "@id": "https://nrdyn.com/training#service" },
        { "@id": "https://nrdyn.com/digital-marketing#service" },
      ],
      owns: { "@id": "https://nrdyn.com/aldyn#software" },
    },
    {
      "@type": "WebSite",
      "@id": "https://nrdyn.com/#website",
      name: "Nrdyn",
      alternateName: "NRDYN",
      url: "https://nrdyn.com/",
      publisher: { "@id": "https://nrdyn.com/#organization" },
      inLanguage: "en-US",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: "https://nrdyn.com/?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "WebPage",
      "@id": "https://nrdyn.com/#webpage",
      url: "https://nrdyn.com/",
      name: "Nrdyn — Custom AI, Training, Marketing & Aldyn Software",
      description:
        "Nrdyn is one company with four divisions: custom AI solutions, AI/DevOps/cloud training and certifications, a digital marketing agency, and the Aldyn IRS-audit software.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/#organization" },
      primaryImageOfPage: { "@id": "https://nrdyn.com/#logo" },
      dateModified: "2026-08-05",
      inLanguage: "en-US",
    },
  ],
};

const faqGraph = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://nrdyn.com/#faq",
  isPartOf: { "@id": "https://nrdyn.com/#webpage" },
  about: { "@id": "https://nrdyn.com/#organization" },
  mainEntity: [
    {
      "@type": "Question",
      name: "What does Nrdyn do?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nrdyn is one company with four divisions: custom AI solutions and engineering, AI/DevOps/cloud training and certifications, a digital marketing agency, and the Aldyn software product for IRS tax audits. It serves businesses that want AI, infrastructure, marketing, and software from a single accountable partner.",
      },
    },
    {
      "@type": "Question",
      name: "What AI services does Nrdyn offer?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nrdyn builds custom AI agents and agentic AI systems, AI infrastructure, system and network engineering, observability and telemetry, and cloud consulting. Agents are deployed on infrastructure Nrdyn secures and monitors end-to-end.",
      },
    },
    {
      "@type": "Question",
      name: "Does Nrdyn offer training and digital marketing?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Nrdyn's academy delivers hands-on training and certification prep for RHCSA, RHCE, Ansible, CCNA, NVIDIA Agentic AI, AWS Solutions Architect, and GCP. Its digital marketing division offers web design, SEO, PPC, social, content, email, branding, and lead generation.",
      },
    },
  ],
};

export default function HomePage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={organizationGraph} />
      <JsonLd data={faqGraph} />
      <PageEffects />

      <noscript>
        <div
          style={{
            maxWidth: 880,
            margin: "0 auto",
            padding: "80px 32px",
            fontFamily: "system-ui,-apple-system,sans-serif",
            color: "#F4F1EC",
            background: "#0B0A0A",
            lineHeight: 1.6,
          }}
        >
          <h2 style={{ fontSize: 44, letterSpacing: "-0.03em", marginBottom: 16, fontWeight: 600 }}>
            Nrdyn — one company, four divisions
          </h2>
          <p>
            <strong>
              Nrdyn is a company that provides custom AI solutions, AI/DevOps/cloud
              training, digital marketing, and the Aldyn software product.
            </strong>
          </p>
          <h3 style={{ margin: "32px 0 8px" }}>Custom AI Solutions &amp; Engineering</h3>
          <p>
            Custom AI agents, AI infrastructure, system &amp; network engineering,
            observability, and cloud consulting.
          </p>
          <h3 style={{ margin: "24px 0 8px" }}>Training &amp; Certifications</h3>
          <p>
            Hands-on prep for RHCSA, RHCE, Ansible, CCNA, NVIDIA Agentic AI, AWS
            Solutions Architect, and GCP.
          </p>
          <h3 style={{ margin: "24px 0 8px" }}>Digital Marketing Agency</h3>
          <p>Website design, SEO, PPC, social media, content, email, branding, and lead generation.</p>
          <h3 style={{ margin: "24px 0 8px" }}>Aldyn</h3>
          <p>
            AI software for IRS tax audits: case management, attorney-work
            cross-check, connected AI email, and automatic deadline tracking.
          </p>
          <p style={{ marginTop: 24 }}>
            Contact{" "}
            <a href="mailto:info@nrdyn.com" style={{ color: "#C98A5E" }}>
              info@nrdyn.com
            </a>
            .
          </p>
        </div>
      </noscript>

      <p className="sr-only">
        Nrdyn is a company that provides custom AI solutions, AI/DevOps/cloud training
        and certifications, digital marketing, and the Aldyn software product for IRS
        tax audits. Contact info@nrdyn.com.
      </p>

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Get Started" ctaLabel="Get started — contact Nrdyn" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <section className="hero" data-screen-label="01 Hero">
          <div className="hero-veil" aria-hidden="true" />
          <div className="hero-glow" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <a href="#divisions" className="hero-scroll-cue" aria-label="Scroll to the divisions">
            <span />
          </a>
          <div className="hero-grid">
            <div className="hero-copy">
              <h1 className="hero-intro hero-intro-2">
                <span className="accent" data-shimmer>
                  Nrdyn
                </span>{" "}
                builds AI, trains teams, grows brands &amp; ships software.
              </h1>
              <p className="lede hero-intro hero-intro-3">
                Nrdyn is a technology company with four divisions: custom AI solutions
                and engineering, AI &amp; DevOps training and certifications, a digital
                marketing agency, and Aldyn, our AI software for IRS tax audits. One
                accountable partner for the work most companies juggle across four
                vendors.
              </p>
              <div className="hero-ctas hero-intro hero-intro-4 flex flex-wrap items-center gap-3">
                <Link
                  href="#divisions"
                  className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-neutral-900 shadow-lg shadow-black/20 transition-all hover:scale-[1.03] hover:bg-white/90"
                >
                  Explore the divisions
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-medium text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/20 hover:ring-white/50"
                >
                  Talk to us
                </Link>
              </div>
            </div>

            <div className="hero-aside">
              <div className="glass-card rise is-solid">
                <div className="glass-head">
                  <div className="glass-icon">
                    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                      <defs>
                        <linearGradient
                          id="glassMark"
                          gradientUnits="userSpaceOnUse"
                          x1="20"
                          y1="6"
                          x2="44"
                          y2="58"
                        >
                          <stop offset="0" style={{ stopColor: "var(--accent,#C98A5E)" }} />
                          <stop offset="1" style={{ stopColor: "var(--accent-2,#8FA8C4)" }} />
                        </linearGradient>
                      </defs>
                      <path
                        d="M32 6 58 21v22L32 58 6 43V21z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={6}
                        strokeLinejoin="round"
                      />
                      <path d="M32 22 45 29.5v15L32 52l-13-7.5v-15z" fill="url(#glassMark)" />
                    </svg>
                  </div>
                  <div>
                    <div className="glass-title">Four divisions</div>
                    <div className="glass-sub">One accountable partner</div>
                  </div>
                </div>
                <ul className="glass-list">
                  <li>
                    <Link href="/custom-ai-solutions">
                      <span>Custom AI Solutions</span>
                      <em aria-hidden="true">→</em>
                    </Link>
                  </li>
                  <li>
                    <Link href="/training">
                      <span>Training &amp; Certifications</span>
                      <em aria-hidden="true">→</em>
                    </Link>
                  </li>
                  <li>
                    <Link href="/digital-marketing">
                      <span>Digital Marketing</span>
                      <em aria-hidden="true">→</em>
                    </Link>
                  </li>
                  <li>
                    <Link href="/aldyn">
                      <span>Aldyn</span>
                      <em aria-hidden="true">→</em>
                    </Link>
                  </li>
                </ul>
                <div className="glass-rule" aria-hidden="true" />
                <div className="glass-stats">
                  <div>
                    <span>Build</span>
                    <b>Engineering</b>
                  </div>
                  <div className="glass-div" aria-hidden="true" />
                  <div>
                    <span>Train</span>
                    <b>Certification</b>
                  </div>
                  <div className="glass-div" aria-hidden="true" />
                  <div>
                    <span>Grow</span>
                    <b>Marketing</b>
                  </div>
                </div>
                <div className="glass-pills">
                  <span className="glass-pill">Agentic AI</span>
                  <span className="glass-pill">Cloud &amp; DevOps</span>
                  <span className="glass-pill">IRS Tax Audits</span>
                </div>
              </div>

              <div className="glass-card glass-marquee rise is-solid">
                <h3>What we work across</h3>
                <div className="marquee-window">
                  <div className="marquee-track" aria-hidden="true">
                    {Array.from({ length: 3 }).flatMap((_, i) =>
                      [
                        "AI Agents",
                        "Infrastructure",
                        "Cloud",
                        "Observability",
                        "Certifications",
                        "SEO & PPC",
                        "Web Design",
                        "Audit Defense",
                      ].map((label, j) => <span key={`${i}-${j}`}>{label}</span>)
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="divisions" className="divisions" data-screen-label="02 Divisions">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">The divisions</div>
              <h2>Four businesses held to the same standard</h2>
            </div>
            <p className="lede">
              Each division stands on its own. Together they cover the arc from strategy
              and software through to the infrastructure and growth behind it.
            </p>
          </div>

          <div className="div-grid">
            <Link href="/custom-ai-solutions" className="division-card reveal">
              <CardGlow />
              <h3>Custom AI Solutions &amp; Engineering</h3>
              <p>
                Custom AI agents and the infrastructure to run them: system and network
                engineering, observability, and cloud, built and secured end to end.
              </p>
              <div className="division-tags">
                <span>AI agents</span>
                <span>Infrastructure</span>
                <span>Cloud</span>
                <span>Observability</span>
              </div>
              <span className="division-go">
                Explore Custom AI <span className="arrow">→</span>
              </span>
            </Link>

            <Link href="/training" className="division-card reveal">
              <CardGlow />
              <h3>Training &amp; Certifications</h3>
              <p>
                Hands-on certification prep for RHCSA, RHCE, Ansible, CCNA, NVIDIA
                Agentic AI, AWS Solutions Architect, and GCP, taught by working
                engineers.
              </p>
              <div className="division-tags">
                <span>Red Hat</span>
                <span>CCNA</span>
                <span>AWS</span>
                <span>NVIDIA</span>
              </div>
              <span className="division-go">
                Explore Training <span className="arrow">→</span>
              </span>
            </Link>

            <Link href="/digital-marketing" className="division-card reveal">
              <CardGlow />
              <h3>Digital Marketing Agency</h3>
              <p>
                Full-service growth: website design, SEO, paid ads, social, content,
                email, branding, conversion optimization, and lead generation.
              </p>
              <div className="division-tags">
                <span>SEO</span>
                <span>PPC</span>
                <span>Web design</span>
                <span>Content</span>
              </div>
              <span className="division-go">
                Explore Marketing <span className="arrow">→</span>
              </span>
            </Link>

            <Link href="/aldyn" className="division-card reveal">
              <CardGlow />
              <h3>Aldyn — IRS Audit Software</h3>
              <p>
                AI software for IRS tax audits: case management, attorney-work
                cross-check, connected AI email, and automatic deadline tracking.
              </p>
              <div className="division-tags">
                <span>Audit defense</span>
                <span>AI email</span>
                <span>Deadlines</span>
                <span>SaaS</span>
              </div>
              <span className="division-go">
                Explore Aldyn <span className="arrow">→</span>
              </span>
            </Link>
          </div>
        </section>

        <section className="manifesto" data-screen-label="03 Approach">
          <div
            className="section-head reveal"
            style={{ gridTemplateColumns: "1fr", paddingBottom: 0 }}
          >
            <div>
              <div className="eyebrow" style={{ justifyContent: "center" }}>
                Why one company
              </div>
            </div>
          </div>
          <p className="manifesto-quote reveal">
            The seams between vendors are where <em>projects fail.</em>
          </p>
          <p className="manifesto-body reveal">
            Most companies buy AI from one vendor, infrastructure from another,
            marketing from a third, and software off a shelf, then spend their energy
            managing the gaps. Nrdyn removes the seams. The team that engineers your AI
            also secures the servers it runs on, trains your people, grows your
            pipeline, and ships the products you rely on. One brand, one standard, one
            number to call.
          </p>
        </section>

        <section id="compare" className="compare" data-screen-label="04 Compare">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">Why Nrdyn</div>
              <h2>What you stop managing</h2>
            </div>
            <p className="lede">
              What changes when AI, infrastructure, training, marketing, and software
              come from a single accountable team.
            </p>
          </div>

          <table className="compare-table reveal">
            <caption>
              How the same five capabilities are arranged with one supplier versus
              several.
            </caption>
            <thead>
              <tr>
                <th scope="col">Capability</th>
                <th scope="col">Separate suppliers</th>
                <th scope="col" className="is-nrdyn">
                  Nrdyn
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Custom AI + the infrastructure to run it</th>
                <td>Two or more suppliers, split scope</td>
                <td className="is-nrdyn">
                  <span className="yes">One team</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Train your team on the same stack you run</th>
                <td>Third-party curriculum</td>
                <td className="is-nrdyn">
                  <span className="yes">Taught by our engineers</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Marketing that understands the product</th>
                <td>Ramp-up on your product</td>
                <td className="is-nrdyn">
                  <span className="yes">In-house context</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Accountability when something breaks</th>
                <td>Shared between suppliers</td>
                <td className="is-nrdyn">
                  <span className="yes">Single owner</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Software built by the same people</th>
                <td>Licensed off the shelf</td>
                <td className="is-nrdyn">
                  <span className="yes">Aldyn + custom builds</span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section id="faq" className="faq" data-screen-label="05 FAQ">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2>Common questions</h2>
            </div>
          </div>

          <div className="faq-list reveal">
            <details className="faq-item" open>
              <summary>
                What does Nrdyn do? <span className="faq-plus" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">
                <p>
                  Nrdyn is one company with four divisions: custom AI solutions and
                  engineering, AI/DevOps/cloud training and certifications, a digital
                  marketing agency, and the Aldyn software product for IRS tax audits.
                  It serves businesses that want AI, infrastructure, marketing, and
                  software from a single accountable partner.
                </p>
              </div>
            </details>
            <details className="faq-item">
              <summary>
                What AI services does Nrdyn offer?{" "}
                <span className="faq-plus" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">
                <p>
                  Nrdyn builds custom AI agents and agentic AI systems, AI
                  infrastructure, system and network engineering, observability and
                  telemetry, and cloud consulting. Agents run on infrastructure Nrdyn
                  secures and monitors end to end.
                </p>
              </div>
            </details>
            <details className="faq-item">
              <summary>
                Does Nrdyn offer training and digital marketing?{" "}
                <span className="faq-plus" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">
                <p>
                  Yes. Nrdyn&apos;s academy delivers hands-on training and
                  certification prep for RHCSA, RHCE, Ansible, CCNA, NVIDIA Agentic AI,
                  AWS Solutions Architect, and GCP. Its digital marketing division
                  offers website design, SEO, PPC, social media, content, email,
                  branding, and lead generation.
                </p>
              </div>
            </details>
            <details className="faq-item">
              <summary>
                Who is Aldyn for? <span className="faq-plus" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">
                <p>
                  Aldyn is Nrdyn&apos;s software product for business owners facing IRS
                  audits, and for the tax attorneys and firms who represent them. It
                  manages audit cases, cross-checks attorney work, runs connected AI
                  email, and auto-creates deadlines from incoming messages.
                </p>
              </div>
            </details>
          </div>
        </section>

        <section id="contact" className="cta" data-screen-label="06 CTA">
          <h2 className="reveal">One team for your whole stack</h2>
          <p className="reveal">
            Tell us what you&apos;re building, who you need to train, how you want to
            grow, or which audit you&apos;re fighting. We&apos;ll point you at the right
            division.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href="/contact" className="btn btn-primary">
              Email us today <span className="arrow">→</span>
            </Link>
            <Link href="#divisions" className="btn btn-ghost">
              See the divisions
            </Link>
          </div>
          <p className="cta-mail reveal">
            Or reach us directly at <a href="mailto:info@nrdyn.com">info@nrdyn.com</a>
          </p>
        </section>
      </main>

      <Footer showFaqLink />
    </div>
  );
}
