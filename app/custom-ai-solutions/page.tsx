import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { HeroBackground } from "@/components/hero-background";
import { PageEffects } from "@/components/page-effects";
import { HeroBanner } from "@/components/ui/hero-banner";
import { StackDiagram } from "@/components/ui/stack-diagram";
import { accentVars, accent2For } from "@/lib/theme";
import { buildMetadata, JsonLd } from "@/lib/seo";

// Clay rose, not the brand terracotta. Custom AI shared Home's exact accent,
// which left the flagship division looking like a paler repeat of the homepage
// rather than a place of its own. This was Marketing's colour until 92ef570
// moved that page to a cool palette; Marketing keeps its sky blue.
const ACCENT = "#C4646B";

export const metadata = buildMetadata({
  title: "Nrdyn — Custom AI Agent Development & AI Infrastructure",
  description:
    "Nrdyn builds custom AI agents, AI infrastructure, system and network engineering, observability and telemetry, and cloud consulting — AI automation for business, engineered end-to-end.",
  keywords:
    "custom AI agent development, AI automation for business, AI infrastructure services, system engineering services, network engineering services, AI observability and telemetry, cloud consulting services, agentic AI development",
  path: "/custom-ai-solutions",
  ogDescription:
    "Custom AI agents, AI infrastructure, system & network engineering, observability, and cloud — engineered end-to-end by Nrdyn.",
  twitterDescription: "Custom AI agents and the infrastructure to run them — engineered end-to-end.",
  ogImage: "/og-custom-ai.png",
  ogImageAlt: "Nrdyn Custom AI Solutions & Engineering",
});

const orgGraph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://nrdyn.com/#organization", name: "Nrdyn", url: "https://nrdyn.com/" },
    {
      "@type": "WebPage",
      "@id": "https://nrdyn.com/custom-ai-solutions#webpage",
      url: "https://nrdyn.com/custom-ai-solutions",
      name: "Nrdyn — Custom AI Agent Development & AI Infrastructure",
      description:
        "Nrdyn's Custom AI Solutions division builds custom AI agents and the infrastructure to run them: AI infrastructure, system and network engineering, observability and telemetry, and cloud consulting.",
      isPartOf: { "@id": "https://nrdyn.com/#website" },
      about: { "@id": "https://nrdyn.com/custom-ai-solutions#service" },
      publisher: { "@id": "https://nrdyn.com/#organization" },
      dateModified: "2026-08-05",
      inLanguage: "en-US",
    },
    {
      "@type": "Service",
      "@id": "https://nrdyn.com/custom-ai-solutions#service",
      name: "Custom AI Solutions & Engineering",
      serviceType: "Custom AI agent development and AI infrastructure",
      url: "https://nrdyn.com/custom-ai-solutions",
      description:
        "Nrdyn's Custom AI Solutions division builds custom AI agents and the infrastructure to run them: AI infrastructure, system and network engineering, observability and telemetry, and cloud consulting.",
      provider: { "@id": "https://nrdyn.com/#organization" },
      areaServed: { "@type": "Place", name: "Worldwide" },
    },
  ],
};

const servicesGraph = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: [
    {
      "@type": "Service",
      position: 1,
      name: "Custom AI Agent Development",
      provider: { "@id": "https://nrdyn.com/#organization" },
      description:
        "Design, build, and deployment of custom AI agents that integrate into business workflows to handle inquiries, analyze data, and execute tasks 24/7.",
    },
    {
      "@type": "Service",
      position: 2,
      name: "AI Infrastructure",
      provider: { "@id": "https://nrdyn.com/#organization" },
      description:
        "Provisioning and hardening of the compute, storage, and networking AI agents need to run reliably in production.",
    },
    {
      "@type": "Service",
      position: 3,
      name: "System Engineering",
      provider: { "@id": "https://nrdyn.com/#organization" },
      description: "Server provisioning, administration, hardening, and zero-trust security for production AI systems.",
    },
    {
      "@type": "Service",
      position: 4,
      name: "Network Engineering",
      provider: { "@id": "https://nrdyn.com/#organization" },
      description:
        "High-availability network design with routers, switches, and load balancers configured for fast, reliable throughput.",
    },
    {
      "@type": "Service",
      position: 5,
      name: "AI Observability and Telemetry",
      provider: { "@id": "https://nrdyn.com/#organization" },
      description: "Application performance monitoring, logging, tracing, and telemetry across the AI and infrastructure stack.",
    },
    {
      "@type": "Service",
      position: 6,
      name: "Cloud Consulting",
      provider: { "@id": "https://nrdyn.com/#organization" },
      description: "Cloud architecture, migration, and cost optimization across AWS, GCP, and hybrid environments.",
    },
  ],
};

const faqGraph = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://nrdyn.com/custom-ai-solutions#faq",
  isPartOf: { "@id": "https://nrdyn.com/custom-ai-solutions#webpage" },
  mainEntity: [
    {
      "@type": "Question",
      name: "What is custom AI agent development?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Custom AI agent development is the design, build, and deployment of AI agents tailored to a specific business. Nrdyn's agents integrate directly into your workflows to handle inquiries, analyze data, and execute tasks 24/7, running on infrastructure Nrdyn secures end-to-end.",
      },
    },
    {
      "@type": "Question",
      name: "What does AI infrastructure include?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "AI infrastructure includes the compute, storage, networking, and security layers that let AI run reliably in production. Nrdyn provisions and hardens servers, configures high-availability networks, and adds observability so agents stay fast and available.",
      },
    },
    {
      "@type": "Question",
      name: "Do you offer cloud consulting?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Nrdyn provides cloud architecture, migration, and cost optimization across AWS, GCP, and hybrid environments, designed around the AI workloads you intend to run.",
      },
    },
    {
      "@type": "Question",
      name: "What is AI observability and telemetry?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "AI observability and telemetry is continuous monitoring of metrics, logs, and traces across your AI and infrastructure stack. Nrdyn instruments your systems so bottlenecks and failures are detected and resolved before users or agents are impacted.",
      },
    },
  ],
};

const SERVICES = [
  {
    id: "ai-agents",
    title: "Custom AI agent development",
    lead: "Custom AI agents are software agents built for your business that handle inquiries, analyze data, and execute tasks 24/7.",
    body: "We design the agent's tools, memory, and guardrails, then deploy it directly into your workflows: CRM, ticketing, and back-office systems. You own the agent and it runs on infrastructure we secure.",
    bullets: [
      "Workflow automation & task execution",
      "Inquiry triage and intelligent routing",
      "Data-analysis agents with evaluation and guardrails",
    ],
  },
  {
    id: "ai-infrastructure",
    title: "AI infrastructure",
    lead: "AI infrastructure is the compute, storage, networking, and security layer that lets AI run reliably in production.",
    body: "We provision and harden the environment your agents depend on, sized for real workloads and built for high availability, so performance holds under load and nothing falls over at scale.",
    bullets: ["Production-grade compute & storage", "High-availability architecture", "Capacity planning for AI workloads"],
  },
  {
    id: "system-engineering",
    title: "System engineering",
    lead: "System engineering covers server provisioning, administration, hardening, and zero-trust security for production systems.",
    body: "We stand up and lock down the servers your AI runs on: enterprise firewalls, strict access controls, and zero-trust policy in place from the first day.",
    bullets: ["Server provisioning & administration", "Hardening & zero-trust policy", "Identity & access controls"],
  },
  {
    id: "networking",
    title: "Network engineering",
    lead: "Network engineering is high-availability network design with routers, switches, and load balancers tuned for throughput.",
    body: "We design redundant data paths and balance traffic so latency stays low and the network never becomes the bottleneck between your users and your agents.",
    bullets: ["HA topology & redundant paths", "Load balancing for AI traffic", "Latency budgeting & routing"],
  },
  {
    id: "observability",
    title: "AI observability & telemetry",
    lead: "Observability and telemetry is continuous monitoring of metrics, logs, and traces across the AI and infrastructure stack.",
    body: "We instrument every layer so problems surface as signals well before they become outages, and tune the alerting so your team resolves bottlenecks before users or agents feel them.",
    bullets: ["Metrics, logs & distributed tracing", "SLO/SLI design for AI services", "Alerting tuned to signal"],
  },
  {
    id: "cloud",
    title: "Cloud consulting",
    lead: "Cloud consulting is architecture, migration, and cost optimization across AWS, GCP, and hybrid environments.",
    body: "We design cloud environments around the AI workloads you intend to run, migrate cleanly, and keep spend under control, so you scale on economics that work.",
    bullets: ["Cloud architecture & migration", "AWS, GCP & hybrid", "Cost optimization & FinOps"],
  },
];

const FAQS = [
  {
    q: "What is custom AI agent development?",
    a: "Custom AI agent development is the design, build, and deployment of AI agents tailored to a specific business. Nrdyn's agents integrate directly into your workflows to handle inquiries, analyze data, and execute tasks 24/7, running on infrastructure Nrdyn secures end-to-end.",
  },
  {
    q: "What does AI infrastructure include?",
    a: "AI infrastructure includes the compute, storage, networking, and security layers that let AI run reliably in production. Nrdyn provisions and hardens servers, configures high-availability networks, and adds observability so agents stay fast and available.",
  },
  {
    q: "Do you offer cloud consulting?",
    a: "Yes. Nrdyn provides cloud architecture, migration, and cost optimization across AWS, GCP, and hybrid environments, designed around the AI workloads you intend to run.",
  },
  {
    q: "What is AI observability and telemetry?",
    a: "AI observability and telemetry is continuous monitoring of metrics, logs, and traces across your AI and infrastructure stack. Nrdyn instruments your systems so bottlenecks and failures are detected and resolved before users or agents are impacted.",
  },
];

export default function CustomAiSolutionsPage() {
  return (
    <div style={accentVars(ACCENT)}>
      <JsonLd data={orgGraph} />
      <JsonLd data={servicesGraph} />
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
            Custom AI Solutions &amp; Engineering — Nrdyn
          </h2>
          <p>
            Nrdyn builds custom AI agents and the infrastructure to run them: AI
            infrastructure, system engineering, network engineering, observability and
            telemetry, and cloud consulting. Email info@nrdyn.com.
          </p>
        </div>
      </noscript>

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="atmosphere" />

      <Nav ctaText="Get Started" />

      <main id="main">
        <HeroBackground accent={ACCENT} accent2={accent2For(ACCENT)} />

        <HeroBanner
          title={
            <>
              Custom AI agents, <span className="accent">engineered end-to-end.</span>
            </>
          }
          description="Nrdyn designs, builds, and deploys custom AI agents, plus the AI infrastructure, system engineering, networking, observability, and cloud that keep them running. One team owns the agent and the stack beneath it."
          primaryText="Start a project"
          primaryHref="/contact"
          secondaryText="See capabilities"
          secondaryHref="#services"
          scrollCueHref="#services"
          scrollCueLabel="Scroll to capabilities"
        />

        <section id="services" className="svc-section">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">Capabilities</div>
              <h2>One team builds the agent and the stack beneath it</h2>
            </div>
            <p className="lede">
              Six disciplines that usually sit with six different vendors, delivered
              here as one continuous engineering practice.
            </p>
          </div>

          {/* The map, then the detail: the diagram states the shape the six
              rows below elaborate on. */}
          <StackDiagram />

          <div className="svc-list">
            {SERVICES.map((svc) => (
              <article key={svc.id} className="svc-row reveal" id={svc.id}>
                <div className="svc-head">
                  <h3>{svc.title}</h3>
                  <p className="svc-lead">{svc.lead}</p>
                </div>
                <div className="svc-body">
                  <p>{svc.body}</p>
                  <ul>
                    {svc.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="faq" className="faq">
          <div className="section-head reveal" style={{ paddingLeft: 0, paddingRight: 0 }}>
            <div>
              <div className="eyebrow">FAQ</div>
              <h2>Questions we get before an engagement</h2>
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
          <h2 className="reveal">Let&apos;s scope the build</h2>
          <p className="reveal">
            A single agent or a full production stack. Tell us what you&apos;re trying
            to automate and we&apos;ll size it honestly.
          </p>
          <div className="hero-ctas reveal" style={{ justifyContent: "center" }}>
            <Link href="/contact" className="btn btn-primary">
              Start a project <span className="arrow">→</span>
            </Link>
            <Link href="/training" className="btn btn-ghost">
              Train your team
            </Link>
          </div>
        </section>
      </main>

      <Footer showFaqLink />
    </div>
  );
}
