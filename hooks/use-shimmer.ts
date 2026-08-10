"use client";

import { useEffect } from "react";

/**
 * Sweeps a gradient band across [data-shimmer] text. The band itself is CSS
 * (see .hero h1 .accent); this measures it and drives the travel.
 *
 * The band is sized in px rather than percentages so it stays the same
 * physical width whatever the text says, and the layer is wider than the
 * text by a spread on each side so the highlight starts and finishes off the
 * glyphs instead of popping in at the first letter.
 */
export function useShimmer() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-shimmer]");
    if (!targets.length) return;

    const SPREAD_PER_CHAR = 3; // px per character, at the reference size
    const MAX_SPREAD = 48; // before font scaling
    const SPREAD_MID_RATIO = 0.72; // soft edge as a fraction of the full spread
    const BASE_FONT = 14; // size SPREAD_PER_CHAR is tuned against
    const SWEEP_MS = 1450;
    const PAUSE_MS = 1000;
    const EASING = "cubic-bezier(0.45, 0, 0.55, 1)";
    const FALLBACK_WIDTH = 96;
    const ROOT_MARGIN = "160px";
    const SCROLL_IDLE_MS = 120;

    // A transparent text fill with nothing clipping the gradient to the
    // glyphs would erase the word outright, so bail loudly via a class the
    // CSS undoes.
    const clipOK =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      (CSS.supports("background-clip", "text") ||
        CSS.supports("-webkit-background-clip", "text"));
    if (!clipOK) {
      document.documentElement.classList.add("no-bg-clip-text");
      return;
    }

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cleanups: Array<() => void> = [];

    targets.forEach((el) => {
      function measure() {
        const textWidth = el.getBoundingClientRect().width || FALLBACK_WIDTH;
        const fontSize = parseFloat(getComputedStyle(el).fontSize) || BASE_FONT;
        const scale = fontSize / BASE_FONT;
        const chars = (el.textContent || "").length;
        const spread = Math.min(chars * SPREAD_PER_CHAR * scale, MAX_SPREAD * scale);
        const layer = Math.max(1, textWidth + spread * 2);
        el.style.setProperty("--gs-spread", spread + "px");
        el.style.setProperty("--gs-spread-mid", spread * SPREAD_MID_RATIO + "px");
        el.style.backgroundSize = layer + "px 100%";
        return { start: -spread - layer / 2, end: textWidth + spread - layer / 2 };
      }

      measure();
      // Reduced motion keeps the band, centred and still.
      if (reduced || typeof el.animate !== "function") return;

      let anim: Animation | null = null;
      let pauseTimer: ReturnType<typeof setTimeout> | undefined;
      let active = true;
      let stopped = false;

      function sweep() {
        if (stopped) return;
        const { start, end } = measure();
        const next = el.animate(
          [
            { backgroundPosition: start + "px center" },
            { backgroundPosition: end + "px center" },
          ],
          { duration: SWEEP_MS, easing: EASING, fill: "forwards" }
        );
        if (!active) next.pause();
        // Cancel the outgoing sweep only once its replacement holds the
        // property, or finished fill:forwards animations stack up every cycle.
        if (anim) anim.cancel();
        anim = next;
        next.onfinish = function () {
          pauseTimer = setTimeout(sweep, PAUSE_MS);
        };
      }

      // Idle off-screen, while the page is hidden, and mid-scroll.
      let onScreen = true;
      let pageVisible = !document.hidden;
      let still = true;
      function settle() {
        const next = onScreen && pageVisible && still;
        if (next === active) return;
        active = next;
        if (anim) {
          if (active) anim.play();
          else anim.pause();
        }
      }

      let io: IntersectionObserver | undefined;
      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          (entries) => {
            const last = entries[entries.length - 1];
            if (!last) return;
            onScreen = last.isIntersecting;
            settle();
          },
          { rootMargin: ROOT_MARGIN }
        );
        io.observe(el);
      }

      function onVisibilityChange() {
        pageVisible = !document.hidden;
        settle();
      }
      document.addEventListener("visibilitychange", onVisibilityChange);

      let scrollTimer: ReturnType<typeof setTimeout>;
      function onScroll() {
        still = false;
        settle();
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          still = true;
          settle();
        }, SCROLL_IDLE_MS);
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", measure, { passive: true });

      sweep();

      cleanups.push(() => {
        stopped = true;
        if (anim) anim.cancel();
        clearTimeout(pauseTimer);
        clearTimeout(scrollTimer);
        io?.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", measure);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);
}
