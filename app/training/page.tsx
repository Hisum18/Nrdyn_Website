import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { CourseGrid } from "@/components/training/course-grid";
import { COURSES } from "@/lib/courses";
import { HeroBanner } from "@/components/ui/hero-banner";
import { accentVars, accent2For } from "@/lib/theme";
import { ProximityTable, ProximityRow } from "@/components/ui/proximity-table";
import {
  buildMetadata,
  JsonLd,
  graph,
  organizationNode,
  webSiteNode,
  webPageNode,
  breadcrumbNode,
  itemListNode,
  faqNode,
  ORG_ID,
  SITE,
} from "@/lib/seo";

const ACCENT = "#9AA86A";

/* Retargeted at the category. This used to read "Nrdyn — RHCSA, CCNA, AWS &
   NVIDIA AI Certification Training", which put the hub in direct competition
   with the seven pages it links to for the exact queries those pages are the
   better answer to. The hub's job is now the choice between them. */
const SEO = {
  title: "IT Certification Training in AI, Cloud, Linux & Networking — Nrdyn",
  description:
    "Seven hands-on IT certification tracks from Nrdyn, taught by working engineers. Compare prep time and pick the right one for where you are.",
  path: "/training",
};

export const metadata = buildMetadata({
  ...SEO,
  keywords:
    "RHCSA certification training, RHCE training course, Red Hat Ansible training, CCNA certification training, NVIDIA-Certified Professional: Agentic AI (NCP-AAI) certification, AWS Solutions Architect Associate course, GCP certification training, AI and DevOps training",
  ogDescription:
    "Seven hands-on certification tracks across AI, cloud, Linux, and networking — compare them and pick the right one.",
  twitterDescription: "Hands-on certification training taught by working engineers.",
  ogImage: "/og-training.png",
  ogImageAlt: "Nrdyn Training & Certifications",
});

/* Course nodes carry no `offers`. Google's Course Info enhancement requires
   price and priceCurrency; there is no public pricing, and a priceless Offer
   earns a "Missing field price" error rather than the enhancement — worse than
   its absence. Without offers these stay fully eligible for the Course
   carousel, which needs only name plus the description/provider/url already
   here. The day real prices exist, adding offers here lights up all seven at
   once. */
const COURSE_NODES = COURSES.map((c) => ({
  "@type": "Course",
  name: c.detail?.schema.name ?? c.title,
  description: c.detail?.schema.description ?? c.summary,
  /* A course with its own page is named by that URL. Without one it falls back
     to the anchor, which is what all seven used to do — and which asked Google
     to treat seven fragments of a single URL as seven distinct courses. */
  url: c.detail ? `${SITE}/training/${c.id}` : `${SITE}/training#${c.id}`,
  provider: { "@id": ORG_ID },
  ...(c.detail
    ? {
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: ["online", "onsite"],
          courseWorkload: c.detail.schema.workload,
        },
      }
    : {}),
}));

/* `detail` is dropped here deliberately — see the note in course-grid.tsx.
   Client-component props are serialised into this page's HTML, so handing over
   the full Course objects would republish every child page's copy on the hub. */
const COURSE_CARDS = COURSES.map(({ detail, ...c }) => ({
  ...c,
  href: detail ? `/training/${c.id}` : undefined,
}));

const SERVICE_DESCRIPTION =
  "Nrdyn's academy delivers hands-on certification prep across Red Hat (RHCSA EX200, RHCE EX294, Ansible), Cisco (CCNA 200-301), NVIDIA (NVIDIA-Certified Professional: Agentic AI, NCP-AAI), AWS (Solutions Architect Associate SAA-C03), and Google Cloud, taught by working engineers.";


/* Every question here used to be cert-specific — "What is the best RHCSA
   training course?", "How long does it take to get CCNA certified?" — which
   put the child pages' own target queries on the hub, competing with them.
   Each of those moved onto the page it belongs to (lib/courses.ts, where the
   visible copy and the JSON-LD both read from one array). What is left is what
   only the hub can answer: the choice between the seven. */
const FAQS = [
  {
    q: "Which IT certification should I start with?",
    a: "It depends on where you already are. If you administer Linux, start with RHCSA. If you are new to infrastructure altogether, CCNA gives you the networking foundation everything else assumes. If you work with cloud already, go straight to AWS Solutions Architect Associate or the Google Cloud track. If you build with models and want the operational half, the NVIDIA Agentic AI track is the one. Tell us your starting point and we will say honestly which fits.",
  },
  {
    q: "How long does certification training take?",
    a: "The seven tracks run from roughly 24 hours of instruction and labs for Ansible up to about 60 for CCNA, and typical preparation runs four to twelve weeks alongside a job. The comparison table above gives the prep time and intended audience for each certification side by side.",
  },
  {
    q: "Are the courses online or in person?",
    a: "Both. Every track is delivered live online or onsite, with self-paced lab time between sessions. Onsite and private-cohort delivery can be run against your own environment, which is usually where the labs earn the most.",
  },
  {
    q: "Can you train a whole team at once?",
    a: "Yes. Private cohorts are the common case — a team takes one track together, or splits across two so the networking and cloud sides progress in parallel. Tell us the team size and the goal and we will recommend a track, or a combination, and hold the seats.",
  },
  {
    q: "Do I need to buy hardware or a cloud account to follow the labs?",
    a: "No. Every track runs its labs on provisioned environments — virtual network topologies for CCNA, live systems for the Red Hat tracks, cloud projects for AWS and GCP, and GPU environments for the NVIDIA track. Working in your own environment is an option, not a requirement.",
  },
];

const jsonLd = graph(
  organizationNode(),
  webSiteNode(),
  webPageNode({
    ...SEO,
    name: SEO.title,
    description: SERVICE_DESCRIPTION,
    aboutId: `${SITE}/training#service`,
    hasBreadcrumb: true,
  }),
  breadcrumbNode(SEO.path, [{ name: "Training & Certifications", path: "/training" }]),
  {
    "@type": "Service",
    "@id": `${SITE}/training#service`,
    name: "Training & Certifications",
    serviceType: "IT certification training",
    url: `${SITE}/training`,
    description: SERVICE_DESCRIPTION,
    provider: { "@id": ORG_ID },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Washington, D.C. metropolitan area" },
      { "@type": "Country", name: "United States" },
    ],
  },
  itemListNode(SEO.path, "Certification courses", COURSE_NODES),
  faqNode(SEO.path, FAQS),
);

/* Grouped the way 21st.dev's comparison-3 groups its rows, and named with the
   same four labels as the filter pills above the course grid — the table is
   the second view of that list, so a reader who has just filtered by "Red Hat"
   should find the same word here. */
const CERT_GROUPS = [
  {
    name: "Red Hat",
    certs: [
      { name: "RHCSA (EX200)", prep: "4–6 weeks", audience: "New Linux administrators" },
      { name: "RHCE (EX294)", prep: "5–7 weeks", audience: "Admins moving to automation" },
    ],
  },
  {
    name: "Networking",
    certs: [
      { name: "CCNA (200-301)", prep: "8–12 weeks", audience: "Networking beginners" },
    ],
  },
  {
    name: "AI",
    certs: [
      { name: "Agentic AI (NCP-AAI)", prep: "4–6 weeks", audience: "AI & ML engineers" },
    ],
  },
  {
    name: "Cloud",
    certs: [
      { name: "AWS SAA (SAA-C03)", prep: "6–8 weeks", audience: "Cloud architects" },
      { name: "GCP (ACE / PCA)", prep: "6–10 weeks", audience: "Google Cloud teams" },
    ],
  },
];

/* The proximity highlight tracks one flat list of rows, so each
   certification needs its position across all four groups, not within its
   own. Group header rows are deliberately absent: they take no index, so
   the highlight never lands on a "RED HAT" band. */
const CERT_ROW_INDEX = new Map(
  CERT_GROUPS.flatMap((g) => g.certs).map((c, i) => [c.name, i] as const),
);

export default function TrainingPage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={jsonLd} />
      <PageEffects />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Enroll" ctaHref="#courses" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <HeroBanner
          extraClassName="training-hero"
          title={
            <>
              Get certified in <span className="accent">AI, cloud &amp; DevOps.</span>
            </>
          }
          description="Nrdyn's academy offers hands-on certification training for RHCSA, RHCE, Ansible, CCNA, NVIDIA Agentic AI (NCP-AAI), AWS Solutions Architect, and GCP. Taught by working engineers, built around exam-style labs, and aimed at skills you can use the next day."
          primaryText="Browse certifications"
          primaryHref="#courses"
          secondaryText="Enroll your team"
          secondaryHref="/contact"
          scrollCueHref="#courses"
          scrollCueLabel="Scroll to certifications"
        />

        {/* The grid carried only an aria-label, so the document outline jumped
            from the h1 straight to the cards' h3s with nothing in between.
            A real h2 restores the level for screen readers and for anything
            parsing the page structure; it stays visually hidden because the
            section already reads clearly on screen without a title. */}
        <section id="courses" aria-labelledby="courses-heading">
          <h2 id="courses-heading" className="sr-only">
            Certification courses
          </h2>
          <CourseGrid courses={COURSE_CARDS} />
        </section>

        <section className="compare">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">Choosing a path</div>
              <h2>How long each certification takes</h2>
            </div>
            <p className="lede">
              A quick comparison of typical prep time and who each certification is
              for.
            </p>
          </div>
          <ProximityTable className="compare-table-wrap reveal">
            <table className="compare-table" aria-describedby="cert-table-note">
              <thead>
                <tr>
                  <th scope="col">Certification</th>
                  <th scope="col">Typical prep</th>
                  <th scope="col">Best for</th>
                </tr>
              </thead>
              {CERT_GROUPS.map((group) => (
                <tbody key={group.name}>
                  <tr className="compare-group">
                    <th scope="colgroup" colSpan={3}>
                      {group.name}
                    </th>
                  </tr>
                  {group.certs.map((cert) => (
                    <ProximityRow key={cert.name} index={CERT_ROW_INDEX.get(cert.name)}>
                      <th scope="row">{cert.name}</th>
                      <td>{cert.prep}</td>
                      <td>{cert.audience}</td>
                    </ProximityRow>
                  ))}
                </tbody>
              ))}
            </table>
          </ProximityTable>
          <p className="compare-note reveal" id="cert-table-note">
            Typical preparation time and audience by certification.
          </p>
        </section>

        <section id="faq" className="faq">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2>Questions from learners</h2>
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
          <h2 className="reveal">Certify your team</h2>
          <p className="reveal">
            Tell us your goals and team size. We&apos;ll recommend a track, or a
            combination, and hold the seats.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href="/contact" className="btn btn-primary">
              Enroll now <span className="arrow">→</span>
            </Link>
            <Link href="/custom-ai-solutions" className="btn btn-ghost">
              See AI services
            </Link>
          </div>
        </section>
      </main>

      <Footer showFaqLink />
    </div>
  );
}
