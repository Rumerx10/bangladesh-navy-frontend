import Image from "next/image";
import type { ComponentType } from "react";

/* The picture on each Quick Access tile, drawn from what the tile opens. All
   of it is decoration: the tile's title and description carry the meaning, so
   the images have empty alt text. */

/** Paper charts: two printed sheets, one laid over the other. They fan out a
 *  little further while the tile is hovered. */
const PaperChartsArt = () => (
  <span className="relative mx-auto block aspect-386/370 w-full max-w-96">
    <Image
      src="/collect-video/chart-1252.webp"
      alt=""
      width={420}
      height={617}
      className="absolute top-[5%] right-0 w-[60%] rotate-[7deg] border-4 border-white shadow-[0_16px_34px_-12px_rgb(8_33_63/0.45)] transition-transform duration-500 ease-out group-hover:rotate-[10deg] motion-reduce:transition-none"
    />
    <Image
      src="/collect-video/chart-3001-lg.webp"
      alt=""
      width={720}
      height={1059}
      className="absolute top-0 left-0 w-[60%] -rotate-4 border-4 border-white shadow-[0_16px_34px_-12px_rgb(8_33_63/0.45)] transition-transform duration-500 ease-out group-hover:-rotate-6 motion-reduce:transition-none"
    />
  </span>
);

/** Two cells of the ENC catalogue, BD407428 and BD407429, as percentages of
 *  the linework image. Measured off /chart/enc-index.jpg. */
const ENC_CELLS = [
  { left: "67.6%", top: "19%", width: "12.6%", height: "28.2%" },
  { left: "73%", top: "46%", width: "12.6%", height: "28%" },
];

/** Electronic charts: the coast from the ENC index with two of its cells
 *  outlined in chart magenta. Runs off the tile, so it is clipped by it. */
const ElectronicChartsArt = () => (
  <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
    <span className="absolute -top-6 -right-3 block w-112 max-w-none sm:-top-14 sm:w-160 xl:w-[86%]">
      <Image
        src="/chart/enc-index-linework.webp"
        alt=""
        width={1800}
        height={1214}
        className="h-auto w-full opacity-75 invert"
      />
      {ENC_CELLS.map((cell) => (
        <span
          key={cell.left}
          style={cell}
          className="absolute border-2 border-[#f07cc4] transition-colors duration-300 group-hover:bg-[#f07cc4]/15"
        />
      ))}
    </span>
    {/* Keeps the coastline from running through the text */}
    <span className="absolute inset-0 bg-[linear-gradient(to_top_right,#08213f_25%,transparent_60%)]" />
  </span>
);

/** Tide tables: a tide curve beside the printed book. */
const TideTablesArt = () => (
  <span className="flex items-center justify-between gap-5">
    <svg
      viewBox="0 0 190 100"
      fill="none"
      className="h-auto max-w-48 min-w-0 flex-1"
    >
      <path d="M0 50H190" className="stroke-sky-900/15 dark:stroke-white/20" />
      <path
        d="M0 50C16 6 32 6 48 50S80 94 95 50 127 14 143 50 175 84 190 50"
        strokeWidth={3}
        className="stroke-[#0a5c9e] dark:stroke-sky-300"
      />
    </svg>
    <Image
      src="/tid.jpeg"
      alt=""
      width={613}
      height={987}
      className="h-36 w-auto shrink-0 rounded-[3px] shadow-[0_10px_22px_-8px_rgb(8_33_63/0.5)] transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none"
    />
  </span>
);

/** Notices to mariners: a caution mark in the buff of charted land. */
const NoticesArt = () => (
  <svg
    viewBox="0 0 104 104"
    fill="none"
    strokeWidth={2.5}
    className="size-26 stroke-[#f5e6a3]"
  >
    <circle
      cx={52}
      cy={52}
      r={48}
      strokeDasharray="9 6"
      className="origin-center transition-transform duration-700 ease-out group-hover:rotate-45 motion-reduce:transition-none"
    />
    <path d="M52 24L79 72H25Z" strokeLinejoin="round" />
    <path d="M52 41V56M52 63V64.5" strokeLinecap="round" strokeWidth={4} />
  </svg>
);

interface TileStyle {
  Art: ComponentType;
  /** The tile's ground, and its ink where the ground needs its own. */
  surface: string;
  description: string;
  arrow: string;
}

const LIGHT_ARROW = "bg-white text-brand-navy";

/** The look of each tile, keyed by its icon, which names what it opens. The
 *  grounds are the colours of a nautical chart: shoal blue, deep navy, white
 *  water and sea blue. */
export const TILE_STYLES: Record<string, TileStyle> = {
  map: {
    Art: PaperChartsArt,
    surface: "bg-[#cde8f4] text-brand-navy dark:bg-[#12395a] dark:text-white",
    description: "text-[#2e4c68] dark:text-white/75",
    arrow: LIGHT_ARROW,
  },
  monitor: {
    Art: ElectronicChartsArt,
    surface:
      "min-h-72 bg-[#08213f] text-white dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]",
    description: "text-[#b9d0e2]",
    arrow: LIGHT_ARROW,
  },
  waves: {
    Art: TideTablesArt,
    surface:
      "bg-white text-brand-navy shadow-[inset_0_0_0_1.5px_#cfdde7] dark:bg-[#0a111c] dark:text-white dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]",
    description: "text-[#4c6178] dark:text-white/70",
    arrow: "bg-[#cde8f4] text-brand-navy",
  },
  "alert-triangle": {
    Art: NoticesArt,
    surface: "bg-[#0a5c9e] text-white dark:bg-[#0b4a80]",
    description: "text-white/85",
    arrow: LIGHT_ARROW,
  },
};
