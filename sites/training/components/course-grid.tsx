"use client";

import { useState } from "react";
import Link from "next/link";
import { CardGlow } from "@/components/ui/card-glow";
import type { Course } from "@/sites/training/lib/courses";

/* Tailwind scan marker for sites/training/components (checked by
   scripts/check.mjs): [--nrdyn-scan-sites-training-components:1]

   The Course interface used to be declared here, in a client component, which
   meant the hub page, the child pages and every schema node had no way to
   share the data without dragging this file's React along with it. It lives in
   sites/training/lib/courses.ts now; this component only renders it.
 *
 * It renders this narrower shape rather than Course itself, and that matters
 * more than it looks. Props to a client component are serialised into the RSC
 * flight payload inside the page's own HTML — so passing Course straight
 * through embedded all seven `detail` blocks, every objective and every child
 * FAQ, into the hub. That is 50KB of the children's own copy sitting on the
 * page they were split away from, which is precisely the cannibalisation the
 * split exists to undo. The hub flattens `detail` to an href before handing
 * the array over. */
export interface CourseCard extends Omit<Course, "detail"> {
  /** Set only where a written detail page exists. */
  href?: string;
}

const FILTERS: { label: string; value: "all" | CourseCard["category"] }[] = [
  { label: "All", value: "all" },
  { label: "Red Hat", value: "redhat" },
  { label: "Cloud", value: "cloud" },
  { label: "Networking", value: "network" },
  { label: "AI", value: "ai" },
];

/* contactHref comes from the page (siteHref in lib/site.ts): a client
   component cannot work out cross-site addresses without shipping the whole
   site list to the browser. */
export function CourseGrid({ courses, contactHref }: { courses: CourseCard[]; contactHref: string }) {
  const [filter, setFilter] = useState<"all" | CourseCard["category"]>("all");
  const shown = filter === "all" ? courses : courses.filter((c) => c.category === filter);

  return (
    <>
      <div className="train-filters" role="group" aria-label="Filter certifications">
        <span className="train-filter-label" id="train-filter-label">
          Filter
        </span>
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={`train-filter-pill${filter === f.value ? " is-active" : ""}`}
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
        <p className="train-filter-count" role="status" aria-live="polite">
          {shown.length === courses.length
            ? `Showing all ${courses.length} certifications`
            : `Showing ${shown.length} of ${courses.length} certifications`}
        </p>
      </div>
      <div className="course-grid">
        {shown.map((c) => (
          // No `reveal` class here: those fade in once via a one-time
          // IntersectionObserver scan on page load. Filtering unmounts and
          // remounts cards, so anything mounted after that initial scan
          // never gets observed and stays at opacity:0 forever — the "switch
          // filters and everything disappears" bug. Filtered cards should
          // just appear immediately; the fade-in is for first-scroll
          // discovery, not for content the user just interacted to reveal.
          <article
            key={c.id}
            id={c.id}
            className={`course-card${c.featured ? " is-featured" : ""}`}
          >
            <CardGlow />
            <span className="course-badge">{c.badge}</span>
            {/* The heading becomes the link to the course's own page once that
                page exists. Where it doesn't, the card stays exactly as it was
                — anchor-only, with the contact CTA — so a half-written cluster
                is never something a visitor can walk into. */}
            <h3>{c.href ? <Link href={c.href}>{c.title}</Link> : c.title}</h3>
            <p className="course-summary">{c.summary}</p>
            <div className="course-meta">
              {c.meta.map((m) => (
                <span key={m.label}>
                  <b>{m.label}:</b> {m.value}
                </span>
              ))}
            </div>
            {c.href ? (
              <div className="course-ctas">
                <Link className="course-cta" href={c.href}>
                  View the course<span className="sr-only">: {c.title}</span>{" "}
                  <span className="arrow" aria-hidden="true">→</span>
                </Link>
                <Link className="course-cta course-cta--muted" href={contactHref}>
                  Ask a question<span className="sr-only"> about {c.title}</span>
                </Link>
              </div>
            ) : (
              <a className="course-cta" href={contactHref}>
                Ask about this track<span className="sr-only">: {c.title}</span>{" "}
                <span className="arrow" aria-hidden="true">→</span>
              </a>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
