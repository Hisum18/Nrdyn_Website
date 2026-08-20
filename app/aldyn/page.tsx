import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { HeroBanner } from "@/components/ui/hero-banner";
import { accentVars, accent2For } from "@/lib/theme";
import { CardGlow } from "@/components/ui/card-glow";
import { Versus, type VersusRow } from "@/components/ui/versus";
import { buildMetadata, JsonLd } from "@/lib/seo";

const ACCENT = "#6E8FA8";

export const metadata = buildMetadata({
  title: "Aldyn by Nrdyn — AI IRS Tax Audit & Case Software",
  description:
    "Aldyn is AI software for IRS tax audits: case management, a cross-check that reviews your tax attorney's work, connected AI email across inboxes, and automatic deadline tracking.",
  keywords:
    "IRS tax audit software, IRS audit case management software, tax audit defense software, AI tax audit assistant, software to review my tax attorney's work, AI email management for tax cases, tax deadline tracking software",
  path: "/aldyn",
  ogDescription:
    "AI software for IRS audits: case management, attorney-work cross-check, connected AI email, and automatic deadline tracking.",
  twitterDescription: "AI software for IRS audits: case management, attorney cross-check, AI email, and deadline tracking.",
  ogImage: "/og-aldyn.png",
  ogImageAlt: "Aldyn — AI IRS audit software by Nrdyn",
});

const orgGraph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/" },
    {
      "@type": "WebPage",
      "@id": "https://nrdyn.com/aldyn#webpage",
      url: "https://nrdyn.com/aldyn",
      name: "Aldyn by Nrdyn — AI IRS Tax Audit & Case Software",
      description:
        "Aldyn is AI software for IRS tax audits: AI case management, a cross-check that reviews a tax attorney's work, connected AI email across multiple inboxes, and deadlines auto-created from email on a tracking dashboard.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/aldyn#software" },
      publisher: { "@id": "https://nrdyn.com/#organization" },
      dateModified: "2026-08-05",
      inLanguage: "en-US",
    },
  ],
};

const softwareGraph = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": "https://nrdyn.com/aldyn#software",
  name: "Aldyn",
  alternateName: "Aldyn by Nrdyn",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Tax Audit Case Management Software",
  operatingSystem: "Web",
  url: "https://nrdyn.com/aldyn",
  publisher: { "@type": "Organization", name: "Nrdyn", url: "https://nrdyn.com/" },
  description:
    "Aldyn is AI software for IRS tax audits. It manages audit cases, cross-checks your tax attorney's work, runs connected AI email across inboxes, and automatically creates and tracks deadlines from incoming messages.",
  offers: { "@type": "Offer", category: "Paid", availability: "https://schema.org/InStock", description: "Contact Nrdyn for Aldyn pricing and a demo." },
  featureList: [
    "AI IRS-audit case management",
    "Cross-check of your tax attorney's work",
    "Connected multi-inbox AI email with auto-tagging and summarization",
    "Chat with your inbox",
    "Automatic deadline creation from emails",
    "Deadline tracking dashboard",
  ],
};

const faqGraph = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://nrdyn.com/aldyn#faq",
  isPartOf: { "@id": "https://nrdyn.com/aldyn#webpage" },
  mainEntity: [
    {
      "@type": "Question",
      name: "What is Aldyn?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Aldyn is AI software for IRS tax audits, built by Nrdyn. It manages audit cases, cross-checks your tax attorney's work, runs connected AI email across your inboxes, and automatically creates and tracks deadlines — for business owners facing audits and the firms that represent them.",
      },
    },
    {
      "@type": "Question",
      name: "How does Aldyn help with an IRS audit?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Aldyn centralizes your IRS audit as a managed case: it organizes documents and correspondence, summarizes what's happening, surfaces required actions, and creates deadlines automatically from incoming emails so nothing is missed during the audit.",
      },
    },
    {
      "@type": "Question",
      name: "What does Aldyn's cross-check actually do?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Aldyn cross-checks the documents and correspondence on your case and reports gaps and inconsistencies it finds, so you can raise them with your representation. It is an independent second read of the file, not a legal opinion and not a substitute for professional advice.",
      },
    },
    {
      "@type": "Question",
      name: "What can Aldyn's AI do with my email?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Aldyn connects multiple inboxes and applies AI to auto-tag and summarize messages, let you chat with your inbox to find anything instantly, and automatically extract dates to create deadlines on a tracking dashboard.",
      },
    },
  ],
};

const FAQS = [
  {
    q: "What is Aldyn?",
    a: "Aldyn is AI software for IRS tax audits, built by Nrdyn. It manages audit cases, cross-checks your tax attorney's work, runs connected AI email across your inboxes, and automatically creates and tracks deadlines — for business owners facing audits and the firms that represent them.",
  },
  {
    q: "How does Aldyn help with an IRS audit?",
    a: "Aldyn centralizes your IRS audit as a managed case: it organizes documents and correspondence, summarizes what's happening, surfaces required actions, and creates deadlines automatically from incoming emails so nothing is missed during the audit.",
  },
  {
    q: "What does Aldyn's cross-check actually do?",
    a: "Aldyn cross-checks the documents and correspondence on your case and reports gaps and inconsistencies it finds, so you can raise them with your representation. It is an independent second read of the file, not a legal opinion and not a substitute for professional advice.",
  },
  {
    q: "What can Aldyn's AI do with my email?",
    a: "Aldyn connects multiple inboxes and applies AI to auto-tag and summarize messages, let you chat with your inbox to find anything instantly, and automatically extract dates to create deadlines on a tracking dashboard.",
  },
];

const COMPARE_ROWS: VersusRow[] = [
  {
    label: "Case organization",
    them: "Folders and email threads",
    us: "One managed case",
  },
  {
    label: "Checking attorney work",
    them: "Reviewed by you, unaided",
    us: "AI cross-check & flags",
  },
  {
    label: "Finding an old message",
    them: "Search by keyword",
    us: "Chat with your inbox",
  },
  {
    label: "Tracking deadlines",
    them: "Entered by hand",
    us: "Auto-created & tracked",
  },
  {
    label: "Knowing case status",
    them: "Re-read the file",
    us: "AI summary on demand",
  },
];

export default function AldynPage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={orgGraph} />
      <JsonLd data={softwareGraph} />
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
            Aldyn — AI IRS audit software by Nrdyn
          </h2>
          <p>
            Aldyn manages IRS audit cases, cross-checks your tax attorney&apos;s work,
            runs connected AI email, and tracks deadlines automatically. Email
            info@nrdyn.com for a demo.
          </p>
        </div>
      </noscript>

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Get a demo" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        {/* Aldyn's own mark, not Nrdyn's. The nav carries the parent brand on
            every page; this is the one page with a product of its own, and the
            badge chip was sitting empty. No text beside it — the headline
            already opens with the product name. */}
        <HeroBanner
          badgeIcon={
            /* eslint-disable-next-line @next/next/no-img-element --
               next/image optimizes nothing here: next.config sets
               images.unoptimized for the static export, so it would add a
               component wrapper around a 44px decorative PNG and buy nothing.
               Dimensions are set explicitly, which is the only thing
               next/image would have contributed. */
            <img
              src="/aldyn-mark.png"
              alt=""
              width={44}
              height={44}
              className="aldyn-mark"
              aria-hidden="true"
            />
          }
          title={
            <>
              Aldyn: <span className="accent">AI software</span> for IRS tax audits.
            </>
          }
          description="Aldyn is AI software that manages your IRS audit end to end: organising the case, cross-checking your tax attorney's work, running connected AI email across your inboxes, and creating deadlines automatically so nothing slips while the stakes are highest."
          primaryText="Get a demo"
          primaryHref="/contact"
          secondaryText="See features"
          secondaryHref="#features"
          scrollCueHref="#features"
          scrollCueLabel="Scroll to features"
          media={
            /* Alpha-cut phone frames, so drop-shadow follows each silhouette's
               rounded corners rather than boxing it. Decorative: the hero
               already states what the product is in the h1 and lede, and the
               UI inside is far below reading size at this scale — so the
               wrapper carries aria-hidden and these get empty alt rather than
               three descriptions a screen reader would have to sit through.

               eager, not lazy: they are above the fold, and lazy would let the
               hero paint with a hole in it. */
            <div className="hero-phones">
              {[
                ["overview", "aldyn-phone-overview.png"],
                ["deadlines", "aldyn-phone-deadlines.png"],
                ["mail", "aldyn-phone-mail.png"],
              ].map(([key, file]) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img key={key} src={`/${file}`} alt="" width={295} height={620} />
              ))}
            </div>
          }
        />

        {/* See the note on Training's course grid: aria-label alone left the
            outline jumping h1 -> h3 across the four feature cards. */}
        <section id="features" className="feature-list" aria-labelledby="features-heading">
          <h2 id="features-heading" className="sr-only">
            Aldyn features
          </h2>
          <article className="feature-card reveal">
            <CardGlow />
            <div className="feature-text">
              <div className="feature-eyebrow">Case management</div>
              <h3>Your entire IRS audit, in one managed case.</h3>
              <p className="feature-lead">Aldyn turns a chaotic audit into a single managed case.</p>
              <p className="feature-body">
                Documents, correspondence, and actions live in one place. Aldyn&apos;s
                AI summarizes where the case stands, surfaces what the IRS is asking
                for, and keeps a clear timeline, so you and your representation always
                know the next move.
              </p>
            </div>
            {/* Real product UI, replacing the abstract line art that used to sit
                here. These are region crops of the app's own dark-mode capture
                set, not scaled-down full windows: the slot is ~458 CSS px, so a
                whole 2880px screenshot would render body text near 5px and read
                as texture rather than software. Each crop is kept under ~1000px
                wide so it lands close to 1:1 on a 2x display.

                Plain <img> for the same reason as the badge mark above — the
                export is unoptimized, so next/image would only have contributed
                the explicit dimensions, which are set here anyway. */}
            <div className="feature-vis feature-vis--shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/aldyn-shot-cases.png"
                alt="Aldyn's case list, with each IRS notice tracked as its own case: CP504 Final Notice of Intent to Levy, CP2000 Underreported Income, and Form 4564 IDR."
                width={979}
                height={612}
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>

          <article className="feature-card reveal">
            <CardGlow />
            <div className="feature-text">
              <div className="feature-eyebrow">Attorney cross-check</div>
              <h3>An independent second read of your case file.</h3>
              <p className="feature-lead">
                Aldyn reads the work product on your case and surfaces what&apos;s
                missing or inconsistent.
              </p>
              <p className="feature-body">
                Aldyn cross-checks filings and correspondence against the record, then
                explains in plain language what it found: gaps, inconsistencies, and
                questions worth raising. An independent second read of your own case
                file, so you can ask better questions of your representation.
              </p>
            </div>
            <div className="feature-vis feature-vis--shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/aldyn-shot-defense.png"
                alt="Aldyn's Defense check panel, which runs a case's scope and tax-law analysis against a mail thread and reports what it flagged."
                width={1534}
                height={959}
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>

          <article className="feature-card reveal">
            <CardGlow />
            <div className="feature-text">
              <div className="feature-eyebrow">Connected AI email</div>
              <h3>Every inbox summarised, and searchable by chat.</h3>
              <p className="feature-lead">Aldyn connects your inboxes and lets you chat with your email.</p>
              <p className="feature-body">
                Connect multiple accounts and Aldyn auto-tags and summarizes every
                message, then lets you chat with your inbox to find any document,
                date, or thread instantly, without digging back through months of
                audit correspondence.
              </p>
            </div>
            <div className="feature-vis feature-vis--shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/aldyn-shot-inbox.png"
                alt="Aldyn's mail view, with Inbox and Sent filters and threads auto-tagged by taxpayer entity, related IRS case, and filing status."
                width={1238}
                height={774}
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>

          <article className="feature-card reveal">
            <CardGlow />
            <div className="feature-text">
              <div className="feature-eyebrow">Automatic deadlines</div>
              <h3>Deadlines created from your email, tracked for you.</h3>
              <p className="feature-lead">
                Aldyn reads incoming email and auto-creates deadlines on a tracking
                dashboard.
              </p>
              <p className="feature-body">
                When the IRS or your attorney sets a date, Aldyn extracts it
                automatically and publishes it to a deadline dashboard, with
                reminders, so a date buried in a thread doesn&apos;t slip past you.
                Always confirm extracted dates against the original notice.
              </p>
            </div>
            <div className="feature-vis feature-vis--shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/aldyn-shot-deadlines.png"
                alt="Aldyn's deadline list, each item carrying its entity, attorney, final date, and a priority badge such as critical or urgent."
                width={950}
                height={594}
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>
        </section>

        <section className="compare">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">Why Aldyn</div>
              <h2>What changes when software runs the audit</h2>
            </div>
            <p className="lede">
              The same case, managed in one place instead of scattered across
              folders, threads and calendars.
            </p>
          </div>
          <div className="reveal">
            <Versus
              themTitle="Manual / spreadsheets"
              usTitle="With Aldyn"
              cta={{ href: "/contact", label: "Get a demo" }}
              note="The same five audit tasks, handled manually and in Aldyn."
              rows={COMPARE_ROWS}
            />
          </div>
        </section>

        <section id="faq" className="faq">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2>Questions from owners and firms</h2>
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
          <h2 className="reveal">See it on your own case</h2>
          <p className="reveal">
            Book a walkthrough and we&apos;ll show you how Aldyn organises a case,
            reads the correspondence, and tracks the dates.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href="/contact" className="btn btn-primary">
              Get a demo <span className="arrow">→</span>
            </Link>
            <Link href="/" className="btn btn-ghost">
              Back to Nrdyn
            </Link>
          </div>
        </section>
      </main>

      <Footer
        showFaqLink
        disclaimer="Aldyn is software. Nrdyn is not a law firm, a certified public accountant, or an enrolled agent, and does not represent taxpayers before the Internal Revenue Service. Aldyn's summaries, document reviews, and cross-check findings are automated analyses provided for information only. They are not legal, tax, or accounting advice, they do not replace professional representation, and using Aldyn creates no attorney-client or practitioner-client relationship. Deadlines identified automatically from correspondence should always be verified against the original notice. Consult a qualified tax professional before acting on anything Aldyn reports."
      />
    </div>
  );
}
