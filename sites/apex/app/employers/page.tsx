import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { accentVars, accent2For } from "@/lib/theme";
import {
  buildMetadata,
  breadcrumbNode,
  faqNode,
  graph,
  JsonLd,
  organizationNode,
  webPageNode,
  webSiteNode,
} from "@/lib/seo";
import { siteHref } from "@/lib/site";

const ACCENT = "#C98A5E";

const SEO = {
  title: "Hire Through Nrdyn — Recruiting for Employers",
  description:
    "Tell Nrdyn about the role: permanent hires, contract staff and executive search, with the terms in writing before we start looking.",
  path: "/employers",
};

export const metadata = buildMetadata(SEO);

// The same three as on the home page.
const SERVICES = [
  {
    id: "permanent",
    title: "Permanent hire",
    lead: "The person joins your company, on your payroll.",
    body: "We search, talk to people and send you a shortlist. You interview, and you decide.",
    bullets: ["Full-time or part-time", "On site, hybrid or remote"],
  },
  {
    id: "contract",
    title: "Contract staff",
    lead: "Someone for a set period, with a start date and an end date.",
    body: "For when there is more work than people, or work your team has not done before.",
    bullets: ["Projects and busy periods", "Cover for leave or an open role", "Keep the person on if it works out"],
  },
  {
    id: "executive",
    title: "Executive search",
    lead: "One senior role, searched for directly and in confidence.",
    body: "The people you want are usually busy in another job, so we go to them.",
    bullets: ["A written brief you approve first", "Your name shared only when you say so"],
  },
];

// The first answer is a promise about money. The third names no region on purpose (see ../page.tsx).
const FAQS = [
  {
    q: "What does it cost?",
    a: "You pay a fee; the person you hire pays nothing. The amount depends on the role and the kind of hire, and you have it in writing before we start looking.",
  },
  {
    q: "What do you need from me to start?",
    a: "What the person will do, where they will work, when you need them and a pay range. If you have a job description, send it. If you don't, a few sentences are enough.",
  },
  {
    q: "Where do you recruit?",
    a: "Wherever the work is. We don't limit ourselves to one area, and the role can be on site, hybrid or remote.",
  },
];

const jsonLd = graph(
  organizationNode(),
  webSiteNode(),
  webPageNode({
    path: SEO.path,
    name: SEO.title,
    description: SEO.description,
    hasBreadcrumb: true,
  }),
  breadcrumbNode(SEO.path, [{ name: "For employers", path: SEO.path }]),
  faqNode(SEO.path, FAQS),
);

export default function EmployersPage() {
  return (
    <div className="rec" style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Hire talent" ctaHref="#enquiry" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <section className="side-hero">
          <div className="side-hero-copy">
            <p className="side-hero-label hero-intro hero-intro-1">For employers</p>
            <h1 className="hero-intro hero-intro-2">Tell us who you need.</h1>
            <p className="lede hero-intro hero-intro-3">
              Send us the role and we&apos;ll come back with questions, terms in
              writing, and then people to meet.
            </p>
            <ul className="side-hero-facts hero-intro hero-intro-4">
              <li>Permanent hires, contract staff and executive search</li>
              <li>On site, hybrid or remote, wherever the work is</li>
              <li>Candidates never pay</li>
            </ul>
          </div>

          {/* Text only, as the plan says: no file, no salary history, no date of birth. */}
          <form
            id="enquiry"
            action={siteHref("apex", "/thanks")}
            className="contact-form hero-intro hero-intro-4"
            method="POST"
            name="employers"
            data-netlify="true"
            netlify-honeypot="bot-field"
          >
            <input type="hidden" name="form-name" value="employers" />
            <p className="hp-field" aria-hidden="true">
              <label>
                Don&apos;t fill this out if you&apos;re human:{" "}
                <input name="bot-field" tabIndex={-1} autoComplete="off" />
              </label>
            </p>
            <div className="form-row">
              <div>
                <label htmlFor="ef-name">Your name</label>
                <input id="ef-name" name="name" type="text" autoComplete="name" required />
              </div>
              <div>
                <label htmlFor="ef-email">Work email</label>
                <input id="ef-email" name="email" type="email" autoComplete="email" required />
              </div>
            </div>
            <div>
              <label htmlFor="ef-company">Company</label>
              <input id="ef-company" name="company" type="text" autoComplete="organization" required />
            </div>
            <div className="form-row">
              <div>
                <label htmlFor="ef-role">Role you&apos;re hiring for</label>
                <input id="ef-role" name="role" type="text" required />
              </div>
              <div>
                <label htmlFor="ef-location">Where the work is</label>
                <input id="ef-location" name="location" type="text" placeholder="City, or remote" required />
              </div>
            </div>
            <div>
              <label htmlFor="ef-message">What will this person do?</label>
              <textarea id="ef-message" name="message" required />
            </div>
            <button type="submit" className="btn btn-primary">
              Send the role <span className="arrow">→</span>
            </button>
            <p className="form-note">
              We use this only to answer you.{" "}
              <Link href={siteHref("apex", "/privacy")}>Privacy policy</Link>
            </p>
          </form>
        </section>

        <section className="rec-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <h2>What we can do for you</h2>
          </div>
          <div className="svc-list" style={{ marginTop: 8 }}>
            {SERVICES.map((service) => (
              <article key={service.id} id={service.id} className="svc-row reveal">
                <div className="svc-head">
                  <h3>{service.title}</h3>
                  <p className="svc-lead">{service.lead}</p>
                </div>
                <div className="svc-body">
                  <p>{service.body}</p>
                  <ul>
                    {service.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="faq">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <h2>Before you send it</h2>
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
          <h2 className="reveal">Ready to start?</h2>
          <p className="reveal">
            Send us the role, or write to us first if you&apos;d rather talk it through.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href="#enquiry" className="btn btn-primary">
              Tell us about the role <span className="arrow">→</span>
            </Link>
            <a href="mailto:info@nrdyn.com" className="btn btn-ghost">
              info@nrdyn.com
            </a>
          </div>
        </section>
      </main>

      <Footer showFaqLink />
    </div>
  );
}
