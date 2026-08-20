/**
 * The stack the Custom AI page describes, drawn.
 *
 * The section it sits above is headed "One team builds the agent and the stack
 * beneath it" and then lists six services flat, in a row of equal cards. The
 * claim is about depth — that these are layers of one system rather than six
 * offerings — and nothing on the page showed that. This does.
 *
 * Built in HTML rather than SVG on purpose. An SVG wide enough to hold these
 * labels would scale its text to roughly 5px on a phone, which is the failure
 * the Aldyn line art had: legible as texture, useless as information. Layers
 * as elements reflow, keep real font sizes, stay selectable, and are readable
 * by the crawlers the llms.txt work is aimed at.
 *
 * Every layer links to the service row that delivers it, so the diagram is
 * navigation as well as illustration. Content is derived from the page's own
 * SERVICES copy — no capability is named here that the page doesn't already
 * claim below.
 */

interface Layer {
  /** Anchor of the matching row in .svc-list. */
  href: string;
  name: string;
  detail: string;
  /** Which service delivers it, echoing that row's <h3>. */
  service: string;
}

/* Top-down: what the customer touches, down to what it all runs on. */
const LAYERS: Layer[] = [
  {
    href: "#ai-agents",
    name: "AI agent",
    detail: "Tools, memory, and guardrails",
    service: "Custom AI agent development",
  },
  {
    href: "#ai-infrastructure",
    name: "AI infrastructure",
    detail: "Compute, storage, and high availability",
    service: "AI infrastructure",
  },
  {
    href: "#system-engineering",
    name: "Servers & security",
    detail: "Provisioning, hardening, zero-trust access",
    service: "System engineering",
  },
  {
    href: "#networking",
    name: "Network",
    detail: "Redundant paths and load balancing",
    service: "Network engineering",
  },
  {
    href: "#cloud",
    name: "Cloud",
    detail: "AWS, GCP, and hybrid environments",
    service: "Cloud consulting",
  },
];

export function StackDiagram() {
  return (
    <figure className="stack-fig reveal">
      {/* Not one of the six, and deliberately outside .stack: it is the
          customer's own systems — what the agent deploys into — so it sits
          above the engagement rather than inside it, and the observability
          spine below does not run alongside it. Nrdyn does not instrument the
          customer's CRM. */}
      <div className="stack-layer stack-layer--yours">
        <span className="stack-name">Your workflows</span>
        <span className="stack-detail">CRM, ticketing, back-office</span>
      </div>

      <div className="stack">
        <div className="stack-owned">
          {/* The whole point of the section heading: one practice owns every
              layer below the customer's own systems. */}
          <span className="stack-owned-tag" aria-hidden="true">
            Built and operated by Nrdyn
          </span>
          {LAYERS.map((l) => (
            <a key={l.href} className="stack-layer" href={l.href}>
              <span className="stack-name">{l.name}</span>
              <span className="stack-detail">{l.detail}</span>
              <span className="stack-service">{l.service}</span>
            </a>
          ))}
        </div>

        {/* Observability is the one service that is not a layer — its own copy
            says it instruments every layer — so it brackets them all instead
            of taking a slot in the stack. */}
        <a className="stack-spine" href="#observability">
          <span className="stack-spine-name">Observability &amp; telemetry</span>
          <span className="stack-spine-detail">
            Metrics, logs, and traces across every layer
          </span>
        </a>
      </div>

      <figcaption className="stack-caption">
        Six disciplines, one stack — each layer links to how it is delivered.
      </figcaption>
    </figure>
  );
}
