import type { CSSProperties } from "react";

/**
 * The real charts the video shows, as small WebP copies of the scans in
 * `public/` (`public/collect-video/`). Names and specs are the catalogue's
 * own, so what the viewer watches is what they will find on the site.
 */
export interface DemoChart {
  code: string;
  name: string;
  src: string;
}

export const LOGO_SRC = "/collect-video/logo.webp";

export const CHARTS: DemoChart[] = [
  {
    code: "3002",
    name: "Payra Harbour",
    src: "/collect-video/chart-3002.webp",
  },
  {
    code: "1252",
    name: "Mongla Harbour",
    src: "/collect-video/chart-1252.webp",
  },
  {
    code: "3003",
    name: "Matarbari Harbour",
    src: "/collect-video/chart-3003.webp",
  },
  {
    code: "1502",
    name: "South Kutubdia Channel",
    src: "/collect-video/chart-1502.webp",
  },
  {
    code: "3001",
    name: "Chattogram Harbour",
    src: "/collect-video/chart-3001-lg.webp",
  },
  {
    code: "2508",
    name: "Pussur River - Monkey Point to Mongla Port",
    src: "/collect-video/chart-2508.webp",
  },
];

/** The chart the viewer follows from the catalogue to their door. */
export const TARGET_INDEX = 4;
export const TARGET = CHARTS[TARGET_INDEX];
export const TARGET_THUMB = "/collect-video/chart-3001.webp";
export const SEARCH_TERM = "Chattogram";

/** Chart 3001 as the catalogue lists it. */
export const TARGET_SPECS = [
  { label: "Location", value: "Bay of Bengal" },
  { label: "Edition", value: "3rd Edition" },
  { label: "Scale", value: "1:30 000" },
  { label: "Coverage", value: "22°05.00′N to 22°20.85′N" },
];

/** A made-up transaction number: the same one is paid, then quoted back. */
export const EXAMPLE_TXN = "48210937";

export const PRELOAD = [LOGO_SRC, TARGET_THUMB, ...CHARTS.map((c) => c.src)];

/** The site's hero serif (Source Serif 4, bold only), for the video's titles. */
export const SERIF: CSSProperties = {
  fontFamily: "var(--font-source-serif), Georgia, serif",
  fontWeight: 700,
};
