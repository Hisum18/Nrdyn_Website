"use client";

import { useReveal } from "@/hooks/use-reveal";
import { useShimmer } from "@/hooks/use-shimmer";

/** Wires up scroll-reveal and shimmer-text behavior for the page it's mounted in. */
export function PageEffects() {
  useReveal();
  useShimmer();
  return null;
}
