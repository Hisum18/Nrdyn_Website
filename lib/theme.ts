import type { CSSProperties } from "react";

// Each division's accent has a fixed counterweight: warm accents pair with a
// cool support and vice versa, so no page ends up gradient-ing warm into warm.
const SUPPORT: Record<string, string> = {
  "#c98a5e": "#8FA8C4", // terracotta  -> slate blue   (brand, and the utility pages)
  "#c4646b": "#E8B79A", // clay rose   -> soft apricot (custom AI)
  "#9aa86a": "#D9C9A3", // olive       -> warm sand    (training)
  "#6e8fa8": "#C9B8A0", // slate blue  -> warm stone   (aldyn)
  "#7fa9d9": "#A9C4DE", // sky blue    -> pale blue    (marketing)
  "#5fa383": "#D8C2A4", // eucalyptus  -> warm sand    (contact)
};

/** The fixed counterweight for a page's accent — same pairing accentVars uses. */
export function accent2For(accent: string): string {
  return SUPPORT[accent.toLowerCase()] || "#C9B8A0";
}

/** Sets --accent/--accent-2 for a page's subtree, mirroring boot.js's applyTheme. */
export function accentVars(accent: string): CSSProperties {
  return {
    "--accent": accent,
    "--accent-2": accent2For(accent),
  } as CSSProperties;
}

// The cool ground `html.theme-cool` set on <html> in the static site — kept as
// plain variables here instead, applied to the page's own subtree, since the
// difference at the true html/body canvas (warm #0B0A0A vs cool #0A0B0E) is
// imperceptible and not worth threading a per-page class through the shared
// root layout.
export function coolThemeVars(): CSSProperties {
  return {
    "--bg": "#0A0B0E",
    "--bg-2": "#14161C",
    "--fg": "#EEF1F5",
    "--fg-muted": "rgba(238, 241, 245, 0.76)",
    "--fg-dim": "rgba(238, 241, 245, 0.56)",
    "--line": "rgba(238, 241, 245, 0.11)",
    "--surface-1": "#14161C",
    "--surface-2": "#1B1F27",
    "--surface-3": "#252A34",
    "--surface-hover": "#2F3540",
  } as CSSProperties;
}
