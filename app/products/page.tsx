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

const ACCENT = "#6E8FA8";

/* This page used to be /aldyn, about one product. It now covers three, so the
   page-level title and description had to broaden to match — Aldyn keeps its
   own heading and copy below, unchanged, but the <title> a search result shows
   can no longer name only one of the three things this URL is about. */
const SEO = {
  title: "Nrdyn Products — Aldyn, Goaldyn & Fasih",
  description:
    "What Nrdyn builds: Aldyn, AI software for IRS tax audits, and two free iOS apps — Goaldyn for tasks and habits, and Fasih for Arabic vocabulary.",
  path: "/products",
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
  "@id": `${SITE}/products#aldyn`,
  name: "Aldyn",
  alternateName: "Aldyn by Nrdyn",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Tax Audit Case Management Software",
  operatingSystem: "Web",
  url: `${SITE}/products`,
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
  "@id": `${SITE}/products#goaldyn`,
  name: "Goaldyn",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "iOS",
  url: `${SITE}/products#goaldyn`,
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
  "@id": `${SITE}/products#fasih`,
  name: "Fasih",
  alternateName: "Fasih: Memorize Classical Vocab",
  applicationCategory: "EducationalApplication",
  operatingSystem: "iOS",
  url: `${SITE}/products#fasih`,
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
  breadcrumbNode(SEO.path, [{ name: "Products", path: "/products" }]),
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

        {/* Unchanged from when this was the whole page: Aldyn is still this
            division's flagship, and the hero's own phone screenshots are
            Aldyn's screens specifically, so re-badging it as a generic
            "products" hero would have meant showing the wrong app in it.
            badgeLabel is the one addition — it tells a visitor arriving at
            /products that Aldyn is the first of more than one thing here,
            without changing what the hero actually says. */}
        <HeroBanner
          badgeIcon={
            /* eslint-disable-next-line @next/next/no-img-element --
               next/image optimizes nothing here: next.config sets
               images.unoptimized for the static export, so it would add a
               component wrapper around a 44px decorative PNG and buy nothing.
               Dimensions are set explicitly, which is the only thing
               next/image would have contributed. */
            <img
              src="/aldyn-mark.webp"
              alt=""
              width={44}
              height={44}
              className="aldyn-mark"
              aria-hidden="true"
            />
          }
          badgeLabel="Products"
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
                ["overview", "aldyn-phone-overview.webp"],
                ["deadlines", "aldyn-phone-deadlines.webp"],
                ["mail", "aldyn-phone-mail.webp"],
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
            intro paragraph, three real screenshots, a fact strip, and a link
            to the actual listing. No comparison table and no dedicated FAQ,
            because there is no competitor being displaced and nothing here
            that the App Store page doesn't already answer. */}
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

          <div className="feature-list" style={{ padding: 0 }}>
            <article className="feature-card reveal">
              <CardGlow />
              <div className="feature-text">
                <div className="feature-eyebrow">Tasks</div>
                <h3>Quick to add, easy to trust.</h3>
                <p className="feature-body">
                  Quick-add with natural language, or dictate a task with the voice
                  button. Organize with lists, tags, priorities, and subtasks, and
                  swipe to complete or delete.
                </p>
              </div>
              <div className="feature-vis feature-vis--phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/goaldyn-shot-tasks.webp"
                  alt="Goaldyn's task list, with quick-add, starred priorities, due dates, and a tab bar for Tasks, Habits, Calendar, Focus, and Progress."
                  width={1284}
                  height={2778}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>

            <article className="feature-card reveal">
              <CardGlow />
              <div className="feature-text">
                <div className="feature-eyebrow">Habits</div>
                <h3>Streaks that actually hold you to it.</h3>
                <p className="feature-body">
                  Flexible schedules — daily, weekly, or specific days. Streaks and
                  consistency stats over 7, 30, or 90 days, or all time, with a
                  check-in from the app or a Home Screen widget.
                </p>
              </div>
              <div className="feature-vis feature-vis--phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/goaldyn-shot-habits.webp"
                  alt="Goaldyn's habits screen, showing today's completion and a weekly streak grid for three habits."
                  width={1284}
                  height={2778}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>

            <article className="feature-card reveal">
              <CardGlow />
              <div className="feature-text">
                <div className="feature-eyebrow">Focus</div>
                <h3>A Pomodoro timer that stays out of your way.</h3>
                <p className="feature-body">
                  A clean focus timer with short and long breaks, a live countdown
                  in the Dynamic Island and on the Lock Screen, and sessions linked
                  to a task or habit so your focus time adds up automatically.
                </p>
              </div>
              <div className="feature-vis feature-vis--phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/goaldyn-shot-focus.webp"
                  alt="Goaldyn's focus timer mid-session, counting down from 25 minutes with pause, reset, and extend controls."
                  width={1284}
                  height={2778}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>
          </div>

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
          <p className="reveal" style={{ marginTop: 20 }}>
            <a
              href="https://apps.apple.com/us/app/goaldyn/id6793334193"
              className="btn btn-primary"
              target="_blank"
              rel="noopener"
            >
              Get Goaldyn on the App Store <span className="arrow">→</span>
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

          <div className="feature-list" style={{ padding: 0 }}>
            <article className="feature-card reveal">
              <CardGlow />
              <div className="feature-text">
                <div className="feature-eyebrow">Daily review</div>
                <h3>A few minutes a day, on a schedule that forgives.</h3>
                <p className="feature-body">
                  Fasih is built on what memory research shows works: retrieval
                  instead of rereading. An FSRS spaced-repetition engine brings each
                  word back right before you would forget it, and a forgiving streak
                  auto-freezes on missed days rather than punishing you.
                </p>
              </div>
              <div className="feature-vis feature-vis--phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/fasih-shot-today.webp"
                  alt="Fasih's Today screen: a 12-day streak, 14 cards due now, 4 new words available, and a Review 14 cards button."
                  width={1284}
                  height={2778}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>

            <article className="feature-card reveal">
              <CardGlow />
              <div className="feature-text">
                <div className="feature-eyebrow">Dictionary depth</div>
                <h3>Every word is a full dictionary entry.</h3>
                <p className="feature-body">
                  Meanings, singular and plural, verb forms, transitivity, synonyms,
                  antonyms, root letters, and usage notes, plus three original
                  example sentences with full tashkeel and English translation —
                  not a word-and-definition flashcard.
                </p>
              </div>
              <div className="feature-vis feature-vis--phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/fasih-shot-dictionary.webp"
                  alt="Fasih's dictionary entry for the word salah (prayer): its meanings, plural form, synonyms, root, and three example sentences with translations."
                  width={1284}
                  height={2778}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>

            <article className="feature-card reveal">
              <CardGlow />
              <div className="feature-text">
                <div className="feature-eyebrow">Library</div>
                <h3>1,100+ words across 21 everyday categories.</h3>
                <p className="feature-body">
                  Worship, family, essential verbs, nature, food, time, numbers, and
                  more — each category studied independently. Import your own word
                  lists from Excel and they become new categories with the same
                  scheduling and practice.
                </p>
              </div>
              <div className="feature-vis feature-vis--phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/fasih-shot-library.webp"
                  alt="Fasih's library screen listing categories with word counts, including Worship & Faith, Family & People, and Essential Verbs."
                  width={1284}
                  height={2778}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>
          </div>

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
          <p className="reveal" style={{ marginTop: 20 }}>
            <a
              href="https://apps.apple.com/us/app/fasih-memorize-classical-vocab/id6793274429"
              className="btn btn-primary"
              target="_blank"
              rel="noopener"
            >
              Get Fasih on the App Store <span className="arrow">→</span>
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
        disclaimer="Aldyn is software. Nrdyn is not a law firm, a certified public accountant, or an enrolled agent, and does not represent taxpayers before the Internal Revenue Service. Aldyn's summaries, document reviews, and cross-check findings are automated analyses provided for information only. They are not legal, tax, or accounting advice, they do not replace professional representation, and using Aldyn creates no attorney-client or practitioner-client relationship. Deadlines identified automatically from correspondence should always be verified against the original notice. Consult a qualified tax professional before acting on anything Aldyn reports. Goaldyn and Fasih are separate, unrelated apps: general-purpose productivity and vocabulary tools, not audit or professional software, and this disclaimer does not apply to them."
      />
    </div>
  );
}
