"use client";

import { useEffect, useState } from "react";
import { GlowingEffect } from "@/components/ui/glowing-effect";

/**
 * The house settings for GlowingEffect, so the card grids don't each repeat
 * five props. Drop it as the first child of any `position: relative` card —
 * it inherits the card's border-radius and paints its ring on the border.
 *
 * The effect tracks the pointer continuously, so it's switched off entirely
 * under prefers-reduced-motion rather than merely slowed.
 */
export function CardGlow() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  return (
    <GlowingEffect
      variant="accent"
      spread={40}
      proximity={64}
      inactiveZone={0.01}
      borderWidth={3}
      glow
      disabled={reduced}
    />
  );
}
