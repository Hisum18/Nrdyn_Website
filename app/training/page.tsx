import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { CourseGrid, type Course } from "@/components/training/course-grid";
import { HeroBanner } from "@/components/ui/hero-banner";
import { accentVars, accent2For } from "@/lib/theme";
import { ProximityTable, ProximityRow } from "@/components/ui/proximity-table";
import { buildMetadata, JsonLd } from "@/lib/seo";

const ACCENT = "#9AA86A";

export const metadata = buildMetadata({
  title: "Nrdyn — RHCSA, CCNA, AWS & NVIDIA AI Certification Training",
  description:
    "Hands-on certification training from Nrdyn's academy: RHCSA, RHCE, Ansible, CCNA, NVIDIA NCP-AAI, AWS Solutions Architect, and GCP. Taught by working engineers.",
  keywords:
    "RHCSA certification training, RHCE training course, Red Hat Ansible training, CCNA certification training, NVIDIA-Certified Professional: Agentic AI (NCP-AAI) certification, AWS Solutions Architect Associate course, GCP certification training, AI and DevOps training",
  path: "/training",
  ogDescription:
    "Hands-on certification training for RHCSA, RHCE, Ansible, CCNA, NVIDIA Agentic AI (NCP-AAI), AWS Solutions Architect, and GCP.",
  twitterDescription: "Hands-on certification training taught by working engineers.",
  ogImage: "/og-training.png",
  ogImageAlt: "Nrdyn Training & Certifications",
});

const orgGraph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/" },
    {
      "@type": "WebPage",
      "@id": "https://nrdyn.com/training#webpage",
      url: "https://nrdyn.com/training",
      name: "Nrdyn — RHCSA, CCNA, AWS & NVIDIA AI Certification Training",
      description:
        "Nrdyn's academy delivers hands-on certification prep across Red Hat (RHCSA EX200, RHCE EX294, Ansible), Cisco (CCNA 200-301), NVIDIA (NVIDIA-Certified Professional: Agentic AI, NCP-AAI), AWS (Solutions Architect Associate SAA-C03), and Google Cloud, taught by working engineers.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/training#service" },
      publisher: { "@id": "https://nrdyn.com/#organization" },
      dateModified: "2026-08-05",
      inLanguage: "en-US",
    },
    {
      "@type": "Service",
      "@id": "https://nrdyn.com/training#service",
      name: "Training & Certifications",
      serviceType: "IT certification training",
      url: "https://nrdyn.com/training",
      description:
        "Nrdyn's academy delivers hands-on certification prep across Red Hat (RHCSA EX200, RHCE EX294, Ansible), Cisco (CCNA 200-301), NVIDIA (NVIDIA-Certified Professional: Agentic AI, NCP-AAI), AWS (Solutions Architect Associate SAA-C03), and Google Cloud, taught by working engineers.",
      provider: { "@id": "https://nrdyn.com/#organization" },
      areaServed: { "@type": "Place", name: "Worldwide" },
    },
  ],
};

const coursesGraph = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: [
    {
      "@type": "Course",
      position: 1,
      name: "RHCSA Certification Training (EX200)",
      description:
        "Hands-on Red Hat Certified System Administrator training covering Linux administration, storage, users, services, and SELinux, with exam-style labs.",
      url: "https://nrdyn.com/training#rhcsa",
      offers: { "@type": "Offer", category: "Paid" },
      provider: { "@id": "https://nrdyn.com/#organization" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: ["online", "onsite"], courseWorkload: "PT40H" },
    },
    {
      "@type": "Course",
      position: 2,
      name: "RHCE Training Course (EX294)",
      description:
        "Red Hat Certified Engineer training focused on automation with Ansible, advanced system administration, and the EX294 performance exam.",
      url: "https://nrdyn.com/training#rhce",
      offers: { "@type": "Offer", category: "Paid" },
      provider: { "@id": "https://nrdyn.com/#organization" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: ["online", "onsite"], courseWorkload: "PT40H" },
    },
    {
      "@type": "Course",
      position: 3,
      name: "Red Hat Ansible Automation Training",
      description:
        "Practical Ansible training: playbooks, roles, inventories, and automation patterns for real infrastructure at scale.",
      url: "https://nrdyn.com/training#ansible",
      offers: { "@type": "Offer", category: "Paid" },
      provider: { "@id": "https://nrdyn.com/#organization" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: ["online", "onsite"], courseWorkload: "PT24H" },
    },
    {
      "@type": "Course",
      position: 4,
      name: "CCNA Certification Training (200-301)",
      description:
        "Cisco Certified Network Associate training covering networking fundamentals, IP connectivity, security, and automation for the 200-301 exam.",
      url: "https://nrdyn.com/training#ccna",
      offers: { "@type": "Offer", category: "Paid" },
      provider: { "@id": "https://nrdyn.com/#organization" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: ["online", "onsite"], courseWorkload: "PT60H" },
    },
    {
      "@type": "Course",
      position: 5,
      name: "NVIDIA-Certified Professional: Agentic AI (NCP-AAI) Training",
      description:
        "Training for the NVIDIA-Certified Professional: Agentic AI (NCP-AAI) certification: building, deploying, and operating agentic AI systems on NVIDIA's stack.",
      url: "https://nrdyn.com/training#nvidia-agentic-ai",
      offers: { "@type": "Offer", category: "Paid" },
      provider: { "@id": "https://nrdyn.com/#organization" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: ["online", "onsite"], courseWorkload: "PT32H" },
    },
    {
      "@type": "Course",
      position: 6,
      name: "AWS Solutions Architect Associate Course (SAA-C03)",
      description:
        "AWS Certified Solutions Architect Associate training covering core AWS services, well-architected design, security, and cost optimization.",
      url: "https://nrdyn.com/training#aws-saa",
      offers: { "@type": "Offer", category: "Paid" },
      provider: { "@id": "https://nrdyn.com/#organization" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: ["online", "onsite"], courseWorkload: "PT40H" },
    },
    {
      "@type": "Course",
      position: 7,
      name: "GCP Certification Training",
      description:
        "Google Cloud certification training spanning Associate Cloud Engineer and Professional Cloud Architect tracks with hands-on labs.",
      url: "https://nrdyn.com/training#gcp",
      offers: { "@type": "Offer", category: "Paid" },
      provider: { "@id": "https://nrdyn.com/#organization" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: ["online", "onsite"], courseWorkload: "PT40H" },
    },
  ],
};

const faqGraph = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://nrdyn.com/training#faq",
  isPartOf: { "@id": "https://nrdyn.com/training#webpage" },
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the best RHCSA training course?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The best RHCSA training is hands-on and exam-aligned. Nrdyn's RHCSA course (EX200) is taught by working Linux engineers using exam-style labs covering administration, storage, users, services, and SELinux, so you practice the exact tasks the performance exam tests.",
      },
    },
    {
      "@type": "Question",
      name: "How long does it take to get CCNA certified?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Most candidates take 8 to 12 weeks to prepare for the CCNA 200-301 exam with consistent study. Nrdyn's CCNA course delivers roughly 60 hours of instruction plus labs, and learners with networking experience often move faster.",
      },
    },
    {
      "@type": "Question",
      name: "Where can I get NVIDIA Agentic AI certification training?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nrdyn offers NVIDIA-Certified Professional: Agentic AI (NCP-AAI) training: a hands-on program on building, deploying, and operating agentic AI systems on NVIDIA's stack, taught by engineers who deploy agents in production.",
      },
    },
    {
      "@type": "Question",
      name: "Is the AWS Solutions Architect course worth it?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. The AWS Solutions Architect Associate is one of the most in-demand cloud certifications, and it maps directly to real architecture work. Nrdyn's SAA-C03 course pairs exam prep with hands-on AWS labs so the credential reflects skills you can apply immediately.",
      },
    },
  ],
};

const COURSES: Course[] = [
  {
    id: "nvidia-agentic-ai",
    category: "ai",
    badge: "Most in-demand",
    title: "NVIDIA-Certified Professional: Agentic AI (NCP-AAI)",
    summary:
      "Train for the NVIDIA-Certified Professional: Agentic AI (NCP-AAI) certification: building, deploying, and operating agentic AI systems on NVIDIA's stack, taught by engineers who run agents in production.",
    meta: [
      { label: "Level", value: "Intermediate–Advanced" },
      { label: "Format", value: "Live + self-paced" },
      { label: "Workload", value: "~32 hrs" },
      { label: "Labs", value: "Hands-on" },
    ],
    featured: true,
  },
  {
    id: "rhcsa",
    category: "redhat",
    badge: "Red Hat",
    title: "RHCSA Certification Training (EX200)",
    summary:
      "The best RHCSA prep is hands-on. Our EX200 course drills Linux administration, storage, users, services, and SELinux with exam-style labs.",
    meta: [
      { label: "Level", value: "Beginner–Intermediate" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Exam", value: "EX200" },
    ],
  },
  {
    id: "rhce",
    category: "redhat",
    badge: "Red Hat",
    title: "RHCE Training Course (EX294)",
    summary:
      "Become a Red Hat Certified Engineer with automation at the core: Ansible, advanced administration, and the EX294 performance exam.",
    meta: [
      { label: "Level", value: "Intermediate" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Exam", value: "EX294" },
    ],
  },
  {
    id: "ansible",
    category: "redhat",
    badge: "Automation",
    title: "Red Hat Ansible Automation Training",
    summary:
      "Practical Ansible from playbooks to roles and inventories, with automation patterns for real infrastructure at scale.",
    meta: [
      { label: "Level", value: "Beginner–Intermediate" },
      { label: "Workload", value: "~24 hrs" },
      { label: "Labs", value: "Hands-on" },
    ],
  },
  {
    id: "ccna",
    category: "network",
    badge: "Cisco",
    title: "CCNA Certification Training (200-301)",
    summary:
      "Cisco CCNA covering networking fundamentals, IP connectivity, security, and automation. Most learners certify in 8–12 weeks.",
    meta: [
      { label: "Level", value: "Beginner–Intermediate" },
      { label: "Workload", value: "~60 hrs" },
      { label: "Exam", value: "200-301" },
    ],
  },
  {
    id: "aws-saa",
    category: "cloud",
    badge: "AWS",
    title: "AWS Solutions Architect Associate (SAA-C03)",
    summary:
      "One of the most in-demand cloud certs. Core AWS services, well-architected design, security, and cost optimization with hands-on labs.",
    meta: [
      { label: "Level", value: "Intermediate" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Exam", value: "SAA-C03" },
    ],
  },
  {
    id: "gcp",
    category: "cloud",
    badge: "Google Cloud",
    title: "GCP Certification Training",
    summary:
      "Google Cloud prep spanning Associate Cloud Engineer and Professional Cloud Architect tracks, with hands-on labs on real GCP projects.",
    meta: [
      { label: "Level", value: "Beginner–Advanced" },
      { label: "Workload", value: "~40 hrs" },
      { label: "Tracks", value: "ACE + PCA" },
    ],
  },
];

const FAQS = [
  {
    q: "What is the best RHCSA training course?",
    a: "The best RHCSA training is hands-on and exam-aligned. Nrdyn's RHCSA course (EX200) is taught by working Linux engineers using exam-style labs covering administration, storage, users, services, and SELinux, so you practice the exact tasks the performance exam tests.",
  },
  {
    q: "How long does it take to get CCNA certified?",
    a: "Most candidates take 8 to 12 weeks to prepare for the CCNA 200-301 exam with consistent study. Nrdyn's CCNA course delivers roughly 60 hours of instruction plus labs, and learners with networking experience often move faster.",
  },
  {
    q: "Where can I get NVIDIA Agentic AI certification training?",
    a: "Nrdyn offers NVIDIA-Certified Professional: Agentic AI (NCP-AAI) training: a hands-on program on building, deploying, and operating agentic AI systems on NVIDIA's stack, taught by engineers who deploy agents in production.",
  },
  {
    q: "Is the AWS Solutions Architect course worth it?",
    a: "Yes. The AWS Solutions Architect Associate is one of the most in-demand cloud certifications, and it maps directly to real architecture work. Nrdyn's SAA-C03 course pairs exam prep with hands-on AWS labs so the credential reflects skills you can apply immediately.",
  },
];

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
      <JsonLd data={orgGraph} />
      <JsonLd data={coursesGraph} />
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
            Training &amp; Certifications — Nrdyn
          </h2>
          <p>
            Hands-on certification training: RHCSA, RHCE, Red Hat Ansible, CCNA,
            NVIDIA-Certified Professional: Agentic AI (NCP-AAI), AWS Solutions Architect Associate, and
            GCP. Email info@nrdyn.com to enroll.
          </p>
        </div>
      </noscript>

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
          <CourseGrid courses={COURSES} />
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
