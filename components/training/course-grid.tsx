"use client";

import { useState } from "react";
import { CardGlow } from "@/components/ui/card-glow";

export interface Course {
  id: string;
  category: "redhat" | "cloud" | "network" | "ai";
  badge: string;
  title: string;
  summary: string;
  meta: { label: string; value: string }[];
  featured?: boolean;
}

const FILTERS: { label: string; value: "all" | Course["category"] }[] = [
  { label: "All", value: "all" },
  { label: "Red Hat", value: "redhat" },
  { label: "Cloud", value: "cloud" },
  { label: "Networking", value: "network" },
  { label: "AI", value: "ai" },
];

export function CourseGrid({ courses }: { courses: Course[] }) {
  const [filter, setFilter] = useState<"all" | Course["category"]>("all");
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
            <h3>{c.title}</h3>
            <p className="course-summary">{c.summary}</p>
            <div className="course-meta">
              {c.meta.map((m) => (
                <span key={m.label}>
                  <b>{m.label}:</b> {m.value}
                </span>
              ))}
            </div>
            <a className="course-cta" href="/contact">
              Ask about this track<span className="sr-only">: {c.title}</span>{" "}
              <span className="arrow" aria-hidden="true">→</span>
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
