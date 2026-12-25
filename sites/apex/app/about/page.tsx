import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { accentVars, accent2For } from "@/lib/theme";
import {
  buildMetadata,
  breadcrumbNode,
  graph,
  JsonLd,
  organizationNode,
  webPageNode,
  webSiteNode,
  ORG_ID,
} from "@/lib/seo";
import { siteHref } from "@/lib/site";

/* The homepage's accent, deliberately. This page is about the company rather
   than one of its divisions, so it belongs to the same ground the homepage
   stands on — taking a division's colour would say it belongs to that
   division. */
const ACCENT = "#C98A5E";

const SEO = {
  title: "About Nrdyn — One Company, Five Businesses in Annandale, VA",
  description:
    "Nrdyn is one company with five businesses: recruiting, custom AI, certification training, digital marketing and software products. Founded 2024.",
  path: "/about",
};

export const metadata = buildMetadata({
  ...SEO,
  keywords:
    "about Nrdyn, Nrdyn company, AI company Annandale Virginia, Northern Virginia AI consulting, Nrdyn divisions",
  ogDescription:
    "One company with five businesses: recruiting, custom AI, training, marketing and software products. Based in Annandale, Virginia.",
  twitterTitle: "About Nrdyn",
  twitterDescription: "One company, five businesses. Based in Annandale, Virginia.",
});

const jsonLd = graph(
  organizationNode(),
  webSiteNode(),
  {
    ...webPageNode({
      path: SEO.path,
      name: "About Nrdyn",
      description: SEO.description,
      type: "AboutPage",
      hasBreadcrumb: true,
    }),
    /* The one page on the site whose subject *is* the organization. mainEntity
       says that outright, which is a stronger signal than `about` alone and is
       exactly what an AboutPage is for. */
    mainEntity: { "@id": ORG_ID },
  },
  breadcrumbNode(SEO.path, [{ name: "About", path: "/about" }]),
);

const DIVISIONS = [
  {
    site: "apex",
    badge: "Recruiting",
    title: "Recruiting",
    body: "We find, screen and introduce people worth interviewing: permanent hires, contract staff and executive search.",
  },
  {
    site: "ai",
    badge: "Engineering",
    title: "Custom AI Solutions & Engineering",
    body: "Custom AI agents and the infrastructure to run them — AI infrastructure, system and network engineering, observability and telemetry, and cloud consulting. Agents are deployed on infrastructure we secure end to end, rather than handed over and left to someone else.",
  },
  {
    site: "training",
    badge: "Academy",
    title: "Training & Certifications",
    body: "Hands-on certification training across Red Hat, Cisco, NVIDIA, AWS, and Google Cloud, taught by working engineers and built around exam-style labs. Seven tracks, each with its own page and its own syllabus.",
  },
  {
    site: "marketing",
    badge: "Agency",
    title: "Digital Marketing",
    body: "Website design, SEO, paid ads, social, content, email, branding, conversion optimization, analytics, and lead generation — measured on pipeline rather than on impressions.",
  },
  {
    site: "products",
    badge: "Software",
    title: "Products",
    body: "Aldyn, AI software for IRS tax audits — case management, an attorney-work cross-check, connected AI email, and automatic deadlines. Plus two free iOS apps: Goaldyn, a task and habit planner, and Fasih, a Classical Arabic vocabulary trainer.",
  },
];

const BASICS = [
  { label: "Founded", value: "2024" },
  { label: "Based in", value: "Annandale, Virginia" },
  { label: "Serving", value: "Nationwide" },
  { label: "Businesses", value: "Five" },
];

export default function AboutPage() {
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
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <header className="page-hero">
          <div className="eyebrow hero-intro hero-intro-1">About</div>
          <h1 className="hero-intro hero-intro-2">
            One company, <span className="accent">five businesses.</span>
          </h1>
          <p className="lede hero-intro hero-intro-3">
            Nrdyn finds people worth hiring, builds AI systems, trains the people
            who run them, grows the businesses that depend on them, and ships
            software of its own.
          </p>
        </header>

        <div className="cert-facts hero-intro hero-intro-4">
          {BASICS.map((b) => (
            <span key={b.label}>
              <b>{b.label}:</b> {b.value}
            </span>
          ))}
        </div>

        <section className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">What we do</div>
              <h2>The five businesses</h2>
            </div>
            <p className="lede">
              Each one stands on its own. The point is that they don&apos;t have to.
            </p>
          </div>
          {/* Not numbered. These are five parts of one company, not five steps
              in a process, and an ordinal would assert a sequence that isn't
              there. The badge carries the distinction instead. */}
          <div className="svc-index-wrap">
            <ul className="svc-index svc-index--pairs reveal">
              {DIVISIONS.map((d) => (
                <li key={d.site} className="svc-index-row">
                  <span className="svc-index-badge">{d.badge}</span>
                  <div className="svc-index-body">
                    <h3>
                      <Link href={siteHref(d.site, "/")}>{d.title}</Link>
                    </h3>
                    <p>{d.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* The same argument the homepage makes, which is the actual reason the
            company is shaped this way — so the page a visitor lands on to ask
            "who are these people" should make it too. */}
        <section className="manifesto">
          <p className="manifesto-quote reveal">
            The seams between vendors are where <em>projects fail.</em>
          </p>
          <p className="manifesto-body reveal">
            Most companies buy AI from one vendor, infrastructure from another,
            marketing from a third, and software off a shelf, then spend their
            energy managing the gaps between them. Every handoff is a place for
            accountability to go missing. Nrdyn is organised the other way round:
            the team that engineers your AI also secures the servers it runs on,
            trains your people, grows your pipeline, and ships the products you
            rely on.
          </p>
        </section>

        <section className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">Where we are</div>
              <h2>Annandale, Virginia</h2>
            </div>
          </div>
          <div className="svc-list">
            <article className="svc-row svc-row--brief reveal">
              <div className="svc-head">
                <h3>Northern Virginia, and wherever the work is</h3>
              </div>
              <div className="svc-body">
                <p>
                  Nrdyn is based in Annandale, Virginia. Training runs live online
                  or onsite, and engineering and marketing engagements run remotely
                  across the United States.
                </p>
                <p>
                  If you are local, onsite delivery against your own environment is
                  usually where a training cohort earns the most — the interesting
                  problems are always the ones specific to a place.
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="cta">
          <h2 className="reveal">Start a conversation</h2>
          <p className="reveal">
            Tell us who you need, what you&apos;re building, who needs training, or what you want
            to grow. The people who handle it will answer.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href={siteHref("apex", "/contact")} className="btn btn-primary">
              Get in touch <span className="arrow">→</span>
            </Link>
            <Link href={siteHref("training", "/")} className="btn btn-ghost">
              Browse certifications
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
