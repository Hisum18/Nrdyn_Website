import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { Steps } from "@/sites/apex/components/steps";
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

// Slate blue, the counterweight to the brand's terracotta: on the recruiting
// pages terracotta is the employer's side and this is the candidate's.
const ACCENT = "#8FA8C4";

const SEO = {
  title: "Looking for Work? Send Your Résumé to Nrdyn",
  description:
    "Send Nrdyn your résumé and say what you want to do next. It is free, and nothing goes to an employer until you say yes.",
  path: "/candidates",
};

export const metadata = buildMetadata(SEO);

// Résumés arrive by email, at this address: the site itself takes no files.
const MAILBOX = "info@nrdyn.com";
const MAIL_LINES = [
  "The kind of work you want next",
  "Where you can work: on site, hybrid or remote",
  "When you could start",
];
const MAILTO = `mailto:${MAILBOX}?subject=${encodeURIComponent("Résumé: ")}&body=${encodeURIComponent(
  `${MAIL_LINES.map((line) => `${line}:\n\n`).join("")}My résumé is attached.\n`,
)}`;

const STEPS = [
  {
    title: "Send your résumé",
    text: "By email, with a few lines about what you want to do next.",
  },
  {
    title: "Hear about the job",
    text: "When one fits, we call you: who the employer is, what the work is and what it pays.",
  },
  {
    title: "Say yes or no",
    text: "Only if you say yes do we send your résumé to that employer. Then we help you prepare for the interview.",
  },
];

// Promises to candidates. The privacy page makes the last two as well: keep them the same.
const FAQS = [
  {
    q: "Does it cost anything?",
    a: "No. The employer pays our fee. We never charge anyone for finding them a job.",
  },
  {
    q: "Who sees my résumé?",
    a: "The people who recruit at Nrdyn. An employer sees it only after you say yes to that job.",
  },
  {
    q: "How long do you keep it?",
    a: "For as long as you want us to look for you. Email us and we delete it.",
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
  breadcrumbNode(SEO.path, [{ name: "For candidates", path: SEO.path }]),
  faqNode(SEO.path, FAQS),
);

export default function CandidatesPage() {
  return (
    <div className="rec" style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Send résumé" ctaHref="#send" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <section className="side-hero side-hero--mail">
          <div className="side-hero-copy">
            <p className="side-hero-label hero-intro hero-intro-1">For candidates</p>
            <h1 className="hero-intro hero-intro-2">Let’s find your next job.</h1>
            <p className="lede hero-intro hero-intro-3">
              Send us your résumé and tell us what you want to do next. It&apos;s free,
              and nothing goes to an employer until you say yes.
            </p>
          </div>

          {/* What to write, laid out as the email it becomes. The button opens it, filled in. */}
          <div id="send" className="mail hero-intro hero-intro-4">
            <dl>
              <div>
                <dt>To</dt>
                <dd>{MAILBOX}</dd>
              </div>
              <div>
                <dt>Subject</dt>
                <dd>
                  Résumé: <span>your name</span>
                </dd>
              </div>
            </dl>
            <ul>
              {MAIL_LINES.map((line) => (
                <li key={line}>{line}</li>
              ))}
              <li>Your résumé, attached as a PDF or Word file</li>
            </ul>
            <a href={MAILTO} className="btn btn-primary">
              Write this email <span className="arrow">→</span>
            </a>
            <p className="form-note">
              Please leave out your photo, date of birth, Social Security number and
              past salary. We don&apos;t need them.
            </p>
          </div>
        </section>

        <section id="how" className="rec-split">
          <div className="rec-split-head reveal">
            <h2>What happens next</h2>
            <p>You decide at every step.</p>
          </div>
          <Steps items={STEPS} />
        </section>

        <section id="faq" className="faq">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <h2>Good to know</h2>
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
          <p className="equal reveal">
            We consider people for what they can do. Nrdyn does not discriminate on the
            basis of race, color, religion, sex, pregnancy, sexual orientation, gender
            identity, national origin, age, disability, genetic information, veteran
            status or any other characteristic protected by law.
          </p>
        </section>

        <section className="cta">
          <h2 className="reveal">Send us your résumé</h2>
          <p className="reveal">A person reads it, and it goes no further without your yes.</p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <a href={MAILTO} className="btn btn-primary">
              Write the email <span className="arrow">→</span>
            </a>
          </div>
        </section>
      </main>

      <Footer showFaqLink />
    </div>
  );
}
