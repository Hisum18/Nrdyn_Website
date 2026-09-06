import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Versus, type VersusRow } from "@/components/ui/versus";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { accentVars, accent2For } from "@/lib/theme";
import { CardGlow } from "@/components/ui/card-glow";
import {
  buildMetadata,
  JsonLd,
  graph,
  organizationNode,
  webSiteNode,
  webPageNode,
  faqNode,
  SITE,
} from "@/lib/seo";

const ACCENT = "#C98A5E";

const SEO = {
  title: "Nrdyn — Custom AI, Training, Marketing & Aldyn Software",
  description:
    "One company, four divisions: custom AI solutions, AI/DevOps/cloud training and certifications, digital marketing, and Aldyn, Goaldyn & Fasih software.",
  path: "/",
};

/* The single source for this page's FAQ — the <details> list below and the
   FAQPage markup both render from it. They used to be written out separately
   and had drifted: three questions in the markup against four on screen, with
   "Who is Aldyn for?" missing entirely and two answers whose wording no longer
   matched. Every other page already mapped one array, and none of them drifted. */
const FAQS = [
  {
    q: "What does Nrdyn do?",
    a: "Nrdyn is one company with four divisions: custom AI solutions and engineering, AI/DevOps/cloud training and certifications, a digital marketing agency, and a growing set of software products — Aldyn for IRS tax audits, plus the free iOS apps Goaldyn and Fasih. It serves businesses that want AI, infrastructure, marketing, and software from a single accountable partner.",
  },
  {
    q: "What AI services does Nrdyn offer?",
    a: "Nrdyn builds custom AI agents and agentic AI systems, AI infrastructure, system and network engineering, observability and telemetry, and cloud consulting. Agents run on infrastructure Nrdyn secures and monitors end to end.",
  },
  {
    q: "Does Nrdyn offer training and digital marketing?",
    a: "Yes. Nrdyn's academy delivers hands-on training and certification prep for RHCSA, RHCE, Ansible, CCNA, NVIDIA Agentic AI, AWS Solutions Architect, and GCP. Its digital marketing division offers website design, SEO, PPC, social media, content, email, branding, and lead generation.",
  },
  {
    q: "Who is Aldyn for?",
    a: "Aldyn is Nrdyn's software product for business owners facing IRS audits, and for the tax attorneys and firms who represent them. It manages audit cases, cross-checks attorney work, runs connected AI email, and auto-creates deadlines from incoming messages.",
  },
  {
    q: "Does Nrdyn make any apps?",
    a: "Yes — two, both free on the App Store. Goaldyn is a private task, habit, and focus planner that keeps everything on your iPhone with no account. Fasih is a Classical Arabic vocabulary trainer built on spaced repetition, fully offline.",
  },
];

const jsonLd = graph(
  organizationNode(),
  webSiteNode(),
  webPageNode({
    path: SEO.path,
    name: SEO.title,
    description: SEO.description,
    primaryImageId: `${SITE}/#logo`,
  }),
  faqNode(SEO.path, FAQS),
);

export const metadata = buildMetadata({
  ...SEO,
  keywords:
    "Nrdyn, custom AI solutions for business, enterprise AI consulting company, AI infrastructure company, agentic AI development company, AI training, digital marketing agency, Aldyn, Goaldyn, Fasih",
  ogDescription:
    "One company, four divisions: custom AI solutions, training & certifications, digital marketing, and Aldyn, Goaldyn & Fasih.",
});

const COMPARE_ROWS: VersusRow[] = [
  {
    label: "Custom AI + the infrastructure to run it",
    them: "Two or more suppliers, split scope",
    us: "One team",
  },
  {
    label: "Train your team on the same stack you run",
    them: "Third-party curriculum",
    us: "Taught by our engineers",
  },
  {
    label: "Marketing that understands the product",
    them: "Ramp-up on your product",
    us: "In-house context",
  },
  {
    label: "Accountability when something breaks",
    them: "Shared between suppliers",
    us: "Single owner",
  },
  {
    label: "Software built by the same people",
    them: "Licensed off the shelf",
    us: "Aldyn + custom builds",
  },
];

export default function HomePage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <p className="sr-only">
        Nrdyn is a company that provides custom AI solutions, AI/DevOps/cloud training
        and certifications, digital marketing, and software products: Aldyn for IRS tax
        audits, plus the free iOS apps Goaldyn and Fasih. Contact info@nrdyn.com.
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
                marketing agency, and software products &mdash; Aldyn, our AI software
                for IRS tax audits, plus the free iOS apps Goaldyn and Fasih. One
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
                    <Link href="/products">
                      <span>Products</span>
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
            <Link href="/custom-ai-solutions" className="division-card division-card--lead reveal">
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

            <Link href="/training" className="division-card division-card--narrow reveal">
              <CardGlow />
              <h3>Training &amp; Certifications</h3>
              <p>
                Hands-on certification prep for RHCSA, RHCE, Ansible, CCNA, NVIDIA
                Agentic AI (NCP-AAI), AWS Solutions Architect, and GCP, taught by working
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

            <Link href="/digital-marketing" className="division-card division-card--half reveal">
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

            <Link href="/products" className="division-card division-card--half reveal">
              <CardGlow />
              {/* Only this division carries a mark. The other three are
                  services; this one ships products with identities of their
                  own, and the odd card out is the point. Aldyn's mark stands
                  in for the division — it's the flagship of the three. */}
              {/* eslint-disable-next-line @next/next/no-img-element --
                  next/image optimizes nothing here: next.config sets
                  images.unoptimized for the static export, so it would add a
                  component wrapper around a 44px decorative PNG and buy
                  nothing. Dimensions are set explicitly, which is the only
                  thing next/image would have contributed. */}
              <img
                src="/aldyn-mark.webp"
                alt=""
                width={44}
                height={44}
                className="division-mark"
                aria-hidden="true"
              />
              <h3>Products</h3>
              <p>
                Aldyn, our AI audit software, plus two free iOS apps: Goaldyn for
                tasks and habits, and Fasih for Classical Arabic vocabulary.
              </p>
              <div className="division-tags">
                <span>Aldyn</span>
                <span>Goaldyn</span>
                <span>Fasih</span>
                <span>iOS + Web</span>
              </div>
              <span className="division-go">
                Explore Products <span className="arrow">→</span>
              </span>
            </Link>
          </div>
        </section>

        <section className="manifesto" data-screen-label="03 Approach">
          {/* No label above the quote. "Why one company" only announced what the
              next two sentences say better, and the pull-quote lands harder
              without something small and grey in front of it. */}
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

          <div className="reveal">
            <Versus
              themTitle="Separate suppliers"
              usTitle="Nrdyn"
              cta={{ href: "/contact", label: "Email us today" }}
              note="How the same five capabilities are arranged with one supplier versus several."
              rows={COMPARE_ROWS}
            />
          </div>
        </section>

        <section id="faq" className="faq" data-screen-label="05 FAQ">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2>Common questions</h2>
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
