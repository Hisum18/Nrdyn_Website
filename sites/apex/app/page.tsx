import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { CardGlow } from "@/components/ui/card-glow";
import { accentVars, accent2For } from "@/lib/theme";
import {
  buildMetadata,
  JsonLd,
  graph,
  organizationNode,
  webSiteNode,
  webPageNode,
  LOGO_ID,
} from "@/lib/seo";
import { siteById, siteHref } from "@/lib/site";
import { FlipLines } from "@/sites/apex/components/flip-lines";
import { Steps } from "@/sites/apex/components/steps";

/* The owner approved these pages on 2026-12-24. What they say about fees, about
   candidates and about résumés are promises to the public. When the way of
   working changes, change it in all five places: here, on /employers and
   /candidates, on /privacy, and in sites/apex/files/llms.txt.

   No page here names a region: the owner asked on 2026-12-24 to keep it open. */

// Terracotta is the brand's colour, and on the recruiting pages the employer's
// side. Its counterweight, slate blue, is the candidate's side.
const ACCENT = "#C98A5E";

const SEO = {
  title: "Nrdyn — Recruiting You Can Rely On",
  description:
    "Excellent people you can count on. Nrdyn finds, screens and introduces them: permanent hires, contract staff and executive search.",
  path: "/",
};

export const metadata = buildMetadata(SEO);

const jsonLd = graph(
  organizationNode(),
  webSiteNode(),
  webPageNode({
    path: SEO.path,
    name: SEO.title,
    description: SEO.description,
    primaryImageId: LOGO_ID,
  }),
);

// The headline, one line at a time, each in two halves so it breaks well. The
// owner chose all four on 2026-12-24. The first is the page's h1. The second is a
// promise about how strictly people are screened: it stays only if that is true.
const HEADLINES: [string, string][] = [
  ["Excellent people", "you can count on."],
  ["People we’d", "hire ourselves."],
  ["Recruiting you", "can rely on."],
  ["Excellent talent,", "carefully chosen."],
];

// The same three as on /employers, which says more about each.
const WAYS = [
  {
    title: "Permanent hire",
    text: "A new member of your team, on your payroll from the first day.",
    when: "the work is here to stay",
  },
  {
    title: "Contract staff",
    text: "Extra hands for a project, a busy stretch or a gap in the team.",
    when: "you need someone for months, not years",
  },
  {
    title: "Executive search",
    text: "A focused search for one senior role, handled quietly.",
    when: "the role is too important to get wrong",
  },
];

// A promise at every step: the terms come in writing before the search starts.
const STEPS = [
  {
    title: "You tell us about the role",
    text: "What the person will do, where, from when, and what you can pay. A few lines are enough.",
  },
  {
    title: "We agree the terms in writing",
    text: "How much the fee is, what it depends on and when it is due.",
  },
  {
    title: "You meet a shortlist",
    text: "We talk to people ourselves and send you only those who fit, with a note on why.",
  },
  {
    title: "You choose",
    text: "We arrange the interviews, carry the offer, and stay in touch until the first day.",
  },
];

// The candidates' side, in full on /candidates.
const PROMISES = [
  {
    title: "You never pay us",
    text: "The employer pays our fee, never the person looking for work.",
  },
  {
    title: "We ask before we share",
    text: "Your résumé goes to an employer only after you say yes to that job.",
  },
  {
    title: "You hear about the job first",
    text: "Who the employer is, what the work is and what it pays, before you decide.",
  },
];

/* The accent is the one each business's own site uses. */
const KIN = [
  {
    site: "ai",
    accent: "#C4646B",
    title: "AI Engineering",
    text: "Custom AI agents, and the infrastructure they run on.",
  },
  {
    site: "training",
    accent: "#9AA86A",
    title: "Training",
    text: "Seven certification courses, taught by working engineers.",
  },
  {
    site: "marketing",
    accent: "#7FA9D9",
    title: "Marketing",
    text: "Websites, search, ads, social media and content.",
  },
  {
    site: "products",
    accent: "#6E8FA8",
    title: "Products",
    text: "Our own software: Aldyn, Goaldyn and Fasih.",
  },
];

export default function HomePage() {
  return (
    <div className="rec" style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Hire talent" ctaHref={siteHref("apex", "/employers#enquiry")} />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <section className="rec-hero">
          <div className="rec-hero-inner">
            <div className="rec-hero-head">
              <FlipLines lines={HEADLINES} />
              <p className="lede hero-intro hero-intro-2">
                Tell us the role. We find, screen and introduce people worth
                interviewing.
              </p>
            </div>

            <div className="doors hero-intro hero-intro-3">
              <Link href={siteHref("apex", "/employers")} className="door door--employers">
                <h2>I’m hiring</h2>
                <p>Tell us who you need. You meet a shortlist, not a pile of résumés.</p>
                <span className="door-go">
                  For employers
                  <i aria-hidden="true">
                    <ArrowRight />
                  </i>
                </span>
              </Link>
              <Link href={siteHref("apex", "/candidates")} className="door door--candidates">
                <h2>I’m looking for work</h2>
                <p>Send your résumé. It costs you nothing, and we ask before we share it.</p>
                <span className="door-go">
                  For candidates
                  <i aria-hidden="true">
                    <ArrowRight />
                  </i>
                </span>
              </Link>
            </div>
          </div>
        </section>

        <section id="ways" className="rec-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <h2>Three ways to hire</h2>
            <p className="lede">
              Not sure which one you need? Describe the work and we&apos;ll tell you
              what we would do.
            </p>
          </div>
          <ul className="ways reveal">
            {WAYS.map((way) => (
              <li key={way.title} className="way">
                <h3>{way.title}</h3>
                <p>{way.text}</p>
                <p className="way-when">
                  <b>Good when</b> {way.when}.
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" className="rec-split">
          <div className="rec-split-head reveal">
            <h2>How a search works</h2>
            <p>Four steps. You know the price before we start looking.</p>
            <Link href={siteHref("apex", "/employers#enquiry")} className="btn btn-primary">
              Tell us about a role <span className="arrow">→</span>
            </Link>
          </div>
          <Steps items={STEPS} />
        </section>

        <section className="rec-section cand" aria-labelledby="cand-heading">
          <div className="cand-panel reveal">
            <div className="cand-head">
              <h2 id="cand-heading">Looking for work?</h2>
              <p>
                Send us your résumé and tell us what you want to do next. If a job
                fits, we call you.
              </p>
              <Link href={siteHref("apex", "/candidates")} className="btn btn-primary">
                For candidates <span className="arrow">→</span>
              </Link>
            </div>
            <ul className="promises">
              {PROMISES.map((promise) => (
                <li key={promise.title}>
                  <h3>{promise.title}</h3>
                  <p>{promise.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="more" className="rec-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <h2>More from Nrdyn</h2>
            <p className="lede">
              Recruiting is one of five businesses. The other four have their own
              websites.
            </p>
          </div>
          <div className="kin">
            {KIN.map((business) => (
              <Link
                key={business.site}
                href={siteHref(business.site, "/")}
                className="kin-card reveal"
                style={{ "--accent": business.accent } as CSSProperties}
              >
                <CardGlow />
                <h3>{business.title}</h3>
                <p>{business.text}</p>
                <span className="kin-go">
                  {siteById(business.site).host}
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="cta">
          <h2 className="reveal">Who do you need next?</h2>
          <p className="reveal">
            Tell us about the role, or send us your résumé. A person reads both.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href={siteHref("apex", "/employers#enquiry")} className="btn btn-primary">
              I&apos;m hiring <span className="arrow">→</span>
            </Link>
            <Link href={siteHref("apex", "/candidates")} className="btn btn-ghost">
              I&apos;m looking for work
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
