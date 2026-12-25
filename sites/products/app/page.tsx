import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { HeroBanner } from "@/components/ui/hero-banner";
import { accentVars, accent2For } from "@/lib/theme";
import { CardGlow } from "@/components/ui/card-glow";
import { Versus, type VersusRow } from "@/components/ui/versus";
import {
  buildMetadata,
  JsonLd,
  graph,
  organizationNode,
  webSiteNode,
  webPageNode,
  breadcrumbNode,
  faqNode,
  itemListNode,
  ORG_ID,
  SITE,
} from "@/lib/seo";
import { ownPath, siteHref } from "@/lib/site";

const ACCENT = "#6E8FA8";

/* This page used to be /aldyn, about one product. It now covers three, so the
   page-level title and description had to broaden to match — Aldyn keeps its
   own heading and copy below, unchanged, but the <title> a search result shows
   can no longer name only one of the three things this URL is about. */
const SEO = {
  title: "Nrdyn Products — Aldyn, Goaldyn & Fasih",
  description:
    "What Nrdyn builds: Aldyn, AI software for IRS tax audits, and two free iOS apps — Goaldyn for tasks and habits, and Fasih for Arabic vocabulary.",
  path: ownPath("products", "/"),
  ogImage: "/og-products.png",
  ogImageAlt: "Nrdyn products: Aldyn, Goaldyn and Fasih",
};

export const metadata = buildMetadata({
  ...SEO,
  keywords:
    "IRS tax audit software, IRS audit case management software, Goaldyn app, task and habit tracker app, Fasih app, Classical Arabic vocabulary app, spaced repetition Arabic",
  ogDescription:
    "Aldyn, AI software for IRS tax audits, plus two free iOS apps: Goaldyn and Fasih.",
  twitterDescription:
    "Aldyn (tax audit software), Goaldyn (tasks & habits), and Fasih (Arabic vocabulary) — Nrdyn's products.",
});

const ALDYN_DESCRIPTION =
  "Aldyn is AI software for IRS tax audits. It manages audit cases, cross-checks your tax attorney's work, runs connected AI email across inboxes, and automatically creates and tracks deadlines from incoming messages.";

/* No `offers` on Aldyn: it carried category and availability but never a
   price, which yields a "Missing field price" error rather than a software
   rich result — and there is no public Aldyn pricing to state. Goaldyn and
   Fasih are genuinely free, so their nodes below state a real $0 offer
   instead — the honest version of the same field. */
const ALDYN_NODE = {
  "@type": "SoftwareApplication",
  "@id": `${SITE}${SEO.path}#aldyn`,
  name: "Aldyn",
  alternateName: "Aldyn by Nrdyn",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Tax Audit Case Management Software",
  operatingSystem: "Web",
  url: `${SITE}${SEO.path}`,
  publisher: { "@id": ORG_ID },
  description: ALDYN_DESCRIPTION,
  featureList: [
    "AI IRS-audit case management",
    "Cross-check of your tax attorney's work",
    "Connected multi-inbox AI email with auto-tagging and summarization",
    "Chat with your inbox",
    "Automatic deadline creation from emails",
    "Deadline tracking dashboard",
  ],
};

/* Real App Store facts only — pulled from each app's own listing, nothing
   added. Ratings are omitted deliberately: Goaldyn has none yet and Fasih has
   two, and a count that small is not a signal worth publishing either way. */
const GOALDYN_NODE = {
  "@type": "SoftwareApplication",
  "@id": `${SITE}${SEO.path}#goaldyn`,
  name: "Goaldyn",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "iOS",
  url: "https://goaldyn.nrdyn.com/",
  downloadUrl: "https://apps.apple.com/us/app/goaldyn/id6793334193",
  publisher: { "@id": ORG_ID },
  description:
    "Goaldyn is a calm, private planner for iPhone that brings tasks, habits, focus sessions, and goals into one place. No account, no ads, no tracking — everything stays on the device.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "Task management with natural-language quick-add and voice dictation",
    "Habit tracking with flexible schedules, streaks, and consistency stats",
    "Pomodoro-style focus timer with Dynamic Island and Lock Screen countdown",
    "Day, week, and month calendar with two-way Apple Calendar sync",
    "Eisenhower Matrix prioritization",
    "Goal tracking with custom targets and units",
  ],
};

const FASIH_NODE = {
  "@type": "SoftwareApplication",
  "@id": `${SITE}${SEO.path}#fasih`,
  name: "Fasih",
  alternateName: "Fasih: Memorize Classical Vocab",
  applicationCategory: "EducationalApplication",
  operatingSystem: "iOS",
  url: "https://fasih.nrdyn.com/",
  downloadUrl:
    "https://apps.apple.com/us/app/fasih-memorize-classical-vocab/id6793274429",
  publisher: { "@id": ORG_ID },
  description:
    "Fasih is a Classical Arabic (Fus-ha) vocabulary trainer for iPhone: 1,107 fully-vocalized dictionary entries scheduled by an FSRS spaced-repetition engine. Fully offline, no account.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "1,100+ fully-vocalized Classical Arabic dictionary entries across 21 categories",
    "FSRS spaced-repetition scheduling, on-device",
    "Full dictionary entries: meanings, plural/singular, verb forms, synonyms, antonyms",
    "Three example sentences per word, with full tashkeel and English translation",
    "Import custom word lists from Excel; export all data as JSON",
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
  {
    q: "Does Nrdyn make any apps?",
    a: "Yes — two, both free on the App Store. Goaldyn is a private task, habit, and focus planner that keeps everything on your iPhone with no account. Fasih is a Classical Arabic vocabulary trainer built on spaced repetition, fully offline. Neither collects data or shows ads.",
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
  breadcrumbNode(SEO.path, [{ name: "Products", path: SEO.path }]),
  itemListNode(SEO.path, "Nrdyn products", [ALDYN_NODE, GOALDYN_NODE, FASIH_NODE]),
  faqNode(SEO.path, FAQS),
);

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

export default function ProductsPage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Get a demo" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        {/* Genuinely a "products" hero now, not Aldyn's with a label stuck on
            it: the headline introduces all three by naming the company that
            makes them rather than any one of them, the badge carries all
            three icons, and the phones are three equals in a row rather than
            one flagship with two companions either side of it. Aldyn keeps
            first position in the reading order and the first section below
            the fold — it's still the most substantial of the three — but
            nothing about the hero's size or brightness singles it out
            anymore. */}
        <HeroBanner
          badgeIcon={
            /* Three marks, not one: Aldyn's own (a raster crystal, not an app
               icon — it has no App Store listing) alongside Goaldyn's and
               Fasih's real App Store icons. Left un-rounded/rounded to match
               what each actually is, rather than forcing three different
               kinds of asset into one uniform tile shape. */
            <div className="products-badge-icons">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/aldyn-mark.webp" alt="" width={32} height={32} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/goaldyn-icon.webp"
                alt=""
                width={32}
                height={32}
                style={{ borderRadius: "22%" }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fasih-icon.webp"
                alt=""
                width={32}
                height={32}
                style={{ borderRadius: "22%" }}
              />
            </div>
          }
          title={
            <>
              Products, made by <span className="accent">Nrdyn.</span>
            </>
          }
          description="Nrdyn builds more than one thing. Aldyn is AI software for IRS tax audits; Goaldyn and Fasih are free iOS apps for tasks and habits, and for Classical Arabic vocabulary. All three below, starting with Aldyn."
          primaryText="Get a demo"
          primaryHref={siteHref("apex", "/contact")}
          secondaryText="Explore all three"
          secondaryHref="#features"
          scrollCueHref="#features"
          scrollCueLabel="Scroll to Aldyn"
          media={
            /* Three products, standing separately rather than fanned and
               overlapped — three products shown as equals reads oddly if one
               is still styled as the subject and two as its companions. Left
               to right follows the page's own scroll order: Aldyn, then
               Goaldyn, then Fasih.

               Aldyn is the one exception to "phone": it's web software with
               no mobile app, so showing it in a phone frame would claim a
               product that doesn't exist. It gets a laptop frame instead —
               same bezel color and cut-silhouette treatment as the phones,
               just a wider device — built around the same mail-view
               screenshot as the "Connected AI email" feature card, since it's
               the one shot that shows the app's full sidebar-and-content
               shell rather than a single panel.

               Alpha-cut device frames, so drop-shadow follows each
               silhouette's rounded corners rather than boxing it. Decorative:
               the hero already states what these are in the h1 and lede, and
               the UI inside is far below reading size at this scale — so the
               wrapper carries aria-hidden and these get empty alt rather than
               three descriptions a screen reader would have to sit through.

               eager, not lazy: they are above the fold, and lazy would let the
               hero paint with a hole in it. */
            <div className="hero-phones-flat">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/aldyn-laptop-overview.webp"
                alt=""
                width={1398}
                height={852}
                className="device-laptop"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/goaldyn-phone-tasks.webp" alt="" width={295} height={620} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/fasih-phone-today.webp" alt="" width={295} height={620} />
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
                src="/aldyn-shot-cases.webp"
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
                src="/aldyn-shot-defense.webp"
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
                src="/aldyn-shot-inbox.webp"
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
                src="/aldyn-shot-deadlines.webp"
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
              cta={{ href: siteHref("apex", "/contact"), label: "Get a demo" }}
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
            {FAQS.slice(0, 4).map((item, i) => (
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

        {/* Two more products, each an App Store listing rather than a service
            with its own demo — so the section is proportionate to that: one
            intro paragraph, one compact card, a fact strip, and a link to the
            actual listing. No comparison table and no dedicated FAQ, because
            there is no competitor being displaced and nothing here that the
            App Store page doesn't already answer.

            Three feature cards apiece used to sit here — one full-width row
            per screenshot. A whole-device portrait screenshot boxed at 88% of
            a 4:3 pane left real empty margin either side of it, and three of
            those in a row was most of this page's scroll. One card holding
            all three features as a short list, with the phones themselves
            doing the showing rather than a paragraph per screenshot, says the
            same things in a fifth of the height. */}
        <section id="goaldyn" className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/goaldyn-icon.webp"
                  alt=""
                  width={20}
                  height={20}
                  style={{ borderRadius: "22%" }}
                />
                iOS App &middot; Free
              </div>
              <h2>Goaldyn</h2>
            </div>
            <p className="lede">
              A calm, private planner that brings tasks, habits, focus sessions, and
              goals into one place — everything stored on your iPhone.
            </p>
          </div>

          <article className="feature-card reveal">
            <CardGlow />
            <div className="feature-text">
              <div className="svc-body">
                <ul>
                  <li>
                    <b>Tasks.</b> Quick-add with natural language or a voice button.
                    Lists, tags, priorities, subtasks, and swipe to complete.
                  </li>
                  <li>
                    <b>Habits.</b> Flexible schedules, streaks, and consistency stats
                    over 7, 30, 90 days, or all time.
                  </li>
                  <li>
                    <b>Focus.</b> A Pomodoro timer with a live countdown in the
                    Dynamic Island and on the Lock Screen.
                  </li>
                </ul>
              </div>
            </div>
            <div className="mini-phones">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/goaldyn-phone-habits.webp"
                alt="Goaldyn's habits screen, showing today's completion and a weekly streak grid."
                width={295}
                height={620}
                loading="lazy"
                decoding="async"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/goaldyn-phone-focus.webp"
                alt="Goaldyn's focus timer mid-session, counting down with pause, reset, and extend controls."
                width={295}
                height={620}
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>

          <div className="cert-facts reveal">
            <span>
              <b>Platform:</b> iOS 17+
            </span>
            <span>
              <b>Price:</b> Free
            </span>
            <span>
              <b>Privacy:</b> No account, no ads, no tracking
            </span>
          </div>
          <p className="reveal" style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a
              href="https://apps.apple.com/us/app/goaldyn/id6793334193"
              className="btn btn-primary"
              target="_blank"
              rel="noopener"
            >
              Get Goaldyn on the App Store <span className="arrow">→</span>
            </a>
            <a href="https://goaldyn.nrdyn.com/" className="btn btn-ghost">
              Visit the Goaldyn site
            </a>
          </p>
        </section>

        <section id="fasih" className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow" style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/fasih-icon.webp"
                  alt=""
                  width={20}
                  height={20}
                  style={{ borderRadius: "22%" }}
                />
                iOS App &middot; Free
              </div>
              <h2>Fasih</h2>
            </div>
            <p className="lede">
              Not a flashcard app — a Classical Arabic lexicon trainer. 1,107
              fully-vocalized dictionary entries, scheduled on-device by spaced
              repetition.
            </p>
          </div>

          <article className="feature-card reveal">
            <CardGlow />
            <div className="feature-text">
              <div className="svc-body">
                <ul>
                  <li>
                    <b>Daily review.</b> A few minutes a day, scheduled by FSRS
                    spaced repetition. A forgiving streak auto-freezes on missed
                    days instead of punishing you.
                  </li>
                  <li>
                    <b>Full dictionary entries.</b> Meanings, plural/singular,
                    verb forms, synonyms, antonyms, root letters, and three
                    example sentences per word with tashkeel.
                  </li>
                  <li>
                    <b>1,100+ words, 21 categories.</b> Worship, family, verbs,
                    nature, food, and more. Import your own lists from Excel.
                  </li>
                </ul>
              </div>
            </div>
            <div className="mini-phones">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fasih-phone-dictionary.webp"
                alt="Fasih's dictionary entry for the word salah (prayer): its meanings, plural form, synonyms, root, and example sentences with translations."
                width={295}
                height={620}
                loading="lazy"
                decoding="async"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fasih-phone-library.webp"
                alt="Fasih's library screen listing categories with word counts, including Worship & Faith and Essential Verbs."
                width={295}
                height={620}
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>

          <div className="cert-facts reveal">
            <span>
              <b>Platform:</b> iOS 15+
            </span>
            <span>
              <b>Price:</b> Free
            </span>
            <span>
              <b>Privacy:</b> 100% offline, no account
            </span>
          </div>
          <p className="reveal" style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a
              href="https://apps.apple.com/us/app/fasih-memorize-classical-vocab/id6793274429"
              className="btn btn-primary"
              target="_blank"
              rel="noopener"
            >
              Get Fasih on the App Store <span className="arrow">→</span>
            </a>
            <a href="https://fasih.nrdyn.com/" className="btn btn-ghost">
              Visit the Fasih site
            </a>
          </p>
        </section>

        <section className="faq" style={{ paddingTop: 0 }}>
          <div className="faq-list reveal">
            <details key={FAQS[4].q} className="faq-item">
              <summary>
                {FAQS[4].q} <span className="faq-plus" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">
                <p>{FAQS[4].a}</p>
              </div>
            </details>
          </div>
        </section>

        <section className="cta">
          <h2 className="reveal">See it on your own case</h2>
          <p className="reveal">
            Book a walkthrough and we&apos;ll show you how Aldyn organises a case,
            reads the correspondence, and tracks the dates.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href={siteHref("apex", "/contact")} className="btn btn-primary">
              Get a demo <span className="arrow">→</span>
            </Link>
            <a href="https://aldyn.nrdyn.com/" className="btn btn-ghost">
              Visit the Aldyn site
            </a>
            <Link href={siteHref("apex", "/")} className="btn btn-ghost">
              Back to Nrdyn
            </Link>
          </div>
        </section>
      </main>

      <Footer
        showFaqLink
        disclaimer="Aldyn is software. Nrdyn is not a law firm, a certified public accountant, or an enrolled agent, and does not represent taxpayers before the Internal Revenue Service. Aldyn's summaries, document reviews, and cross-check findings are automated analyses provided for information only. They are not legal, tax, or accounting advice, they do not replace professional representation, and using Aldyn creates no attorney-client or practitioner-client relationship. Deadlines identified automatically from correspondence should always be verified against the original notice. Consult a qualified tax professional before acting on anything Aldyn reports. Goaldyn and Fasih are separate, unrelated apps: general-purpose productivity and vocabulary tools, not audit or professional software, and this disclaimer does not apply to them."
      />
    </div>
  );
}
