import type { CSSProperties } from "react";

/** One depth of sea per section — all from the same blue-to-teal family, so
 *  the band changes mood without changing brand. The [from, to] stops of its
 *  110° gradient, keyed by section label. */
const SHADES: Record<string, readonly [from: string, to: string]> = {
  Home: ["oklch(0.24 0.13 245)", "oklch(0.5 0.17 230)"],
  "About Us": ["oklch(0.2 0.1 268)", "oklch(0.42 0.14 255)"],
  "Nautical Products": ["oklch(0.24 0.09 215)", "oklch(0.5 0.12 200)"],
  "Important Notice": ["oklch(0.21 0.06 252)", "oklch(0.42 0.09 238)"],
  "Training and Courses": ["oklch(0.23 0.11 236)", "oklch(0.48 0.15 220)"],
  Contact: ["oklch(0.24 0.08 200)", "oklch(0.5 0.1 188)"],
};

/**
 * A section's band stops as the custom properties <header> carries (see
 * "HEADER BAND" in globals.css). Pages outside the nav get the home shade.
 */
export const bandStops = (section: string | null): CSSProperties => {
  const [from, to] = (section && SHADES[section]) || SHADES.Home;
  return { "--band-from": from, "--band-to": to } as CSSProperties;
};
