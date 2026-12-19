"use client";

import { useEffect } from "react";

// Tailwind scan marker for hooks/ (checked by scripts/check.mjs): [--nrdyn-scan-hooks:1]

/** Fades in .reveal/.rise elements as they enter the viewport. */
export function useReveal() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(".reveal, .rise");
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));

    // Reloading part-way down the page restores the scroll position before
    // webfonts/layout have settled, and elements already on screen after that
    // reflow can miss their intersection entirely. Sweeping once after load
    // closes that gap — the threshold is ignored here since anything already
    // visible has already been seen.
    function sweep() {
      targets.forEach((el) => {
        if (el.classList.contains("in")) return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.classList.add("in");
          io.unobserve(el);
        }
      });
    }
    window.addEventListener("load", sweep);

    return () => {
      io.disconnect();
      window.removeEventListener("load", sweep);
    };
  }, []);
}
