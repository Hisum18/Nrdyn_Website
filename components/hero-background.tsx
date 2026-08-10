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
    const apply = () => setSpeed(query.matches ? 0 : 0.3);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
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
