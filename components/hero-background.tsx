"use client";

import { useEffect, useState } from "react";
import { MeshGradient } from "@paper-design/shaders-react";

/**
 * The animated background from the pasted reference (ShaderShowcase) — kept
 * as-is, just the background: the reference's own nav, badge, headline, and
 * buttons aren't used here since the site already has its own for all of
 * those. Two mesh-gradient layers per the reference (a full-strength colour
 * layer plus a fainter white-tinted one for highlights), recoloured per page
 * via accent/accent2 passed in as real hex values — the shader reads actual
 * colors, not CSS custom properties, so this can't be done with var(--accent)
 * the way the rest of the site's theming is.
 */
export function HeroBackground({
  accent,
  accent2,
}: {
  accent: string;
  accent2: string;
}) {
  // CSS can't reach a WebGL canvas's own animation loop, so reduced-motion
  // has to zero the shader's own speed prop instead of an @media rule.
  const [speed, setSpeed] = useState(0.3);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Also stop while the tab is in the background.
    //
    // This element is position: fixed and covers the viewport, so it never
    // scrolls out of view and never had a reason to stop — two full-screen
    // WebGL canvases animate for as long as the tab is open. Every glass
    // surface on the page (nav, cards, .versus-card, .faq-list) sets
    // backdrop-filter, and a backdrop-filter layer over an animating backdrop
    // must be re-rasterized every frame. Left open for hours that is a lot of
    // sustained compositor work for something nobody is looking at, and the
    // reported symptom — .versus-card and .faq-list going blank until a
    // refresh, both backdrop-filter layers, nothing else on the page — is what
    // it looks like when the compositor starts dropping those layers.
    //
    // Browsers already throttle rAF in hidden tabs, so this is belt-and-braces
    // rather than the whole fix; it makes the pause explicit instead of
    // depending on how aggressively a given browser throttles.
    const apply = () =>
      setSpeed(query.matches || document.hidden ? 0 : 0.3);

    apply();
    query.addEventListener("change", apply);
    document.addEventListener("visibilitychange", apply);
    return () => {
      query.removeEventListener("change", apply);
      document.removeEventListener("visibilitychange", apply);
    };
  }, []);

  return (
    <div className="hero-aurora" aria-hidden="true">
      <MeshGradient
        className="absolute inset-0 h-full w-full"
        colors={["#000000", accent, accent2, accent]}
        speed={speed}
        distortion={0.85}
        swirl={0.35}
        fit="cover"
      />
      <MeshGradient
        className="absolute inset-0 h-full w-full opacity-70"
        colors={["#000000", "#ffffff", accent]}
        speed={speed * 0.7}
        distortion={0.6}
        swirl={0.2}
        fit="cover"
      />
      <div className="hero-aurora-vignette" />
    </div>
  );
}
