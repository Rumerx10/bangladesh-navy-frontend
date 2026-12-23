"use client";

import { motion, type MotionValue } from "framer-motion";
import { Search } from "lucide-react";
import Image from "next/image";
import type { DemoChart } from "../assets";

/** The catalogue page in the window: a search box over three-by-two cards. */
export const CARD = { width: 200, height: 132, image: 90 } as const;
export const SEARCH_BOX = { x: 24, y: 102, width: 632, height: 46 } as const;

export const slot = (index: number) => ({
  x: 24 + (index % 3) * 216,
  y: 168 + Math.floor(index / 3) * 146,
});

/** Where the pointer clicks the search box, and rests on the first card. */
export const SEARCH_POINT = {
  x: SEARCH_BOX.x + 150,
  y: SEARCH_BOX.y + SEARCH_BOX.height / 2,
};
export const FIRST_CARD_POINT = {
  x: slot(0).x + CARD.width / 2,
  y: slot(0).y + CARD.height / 2,
};

export const CatalogueTitle = () => (
  <p className="absolute left-6 top-16 text-[19px] font-semibold text-brand-navy">
    Nautical charts
  </p>
);

interface SearchBoxProps {
  text: MotionValue<string> | string;
  placeholder?: MotionValue<number> | number;
  caret?: MotionValue<number> | number;
  focus?: MotionValue<number> | number;
}

export const SearchBox = ({
  text,
  placeholder = 0,
  caret = 0,
  focus = 0,
}: SearchBoxProps) => (
  <div
    className="absolute flex items-center gap-2.5 rounded-lg border border-[#d5dde6] bg-white px-4"
    style={{
      left: SEARCH_BOX.x,
      top: SEARCH_BOX.y,
      width: SEARCH_BOX.width,
      height: SEARCH_BOX.height,
    }}
  >
    <Search className="size-4.5 shrink-0 text-[#7b8a99]" />
    <span className="relative flex flex-1 items-center text-[17px] text-brand-navy">
      <motion.span
        className="absolute left-0 text-[#8b98a6]"
        style={{ opacity: placeholder }}
      >
        Search by chart name or number
      </motion.span>
      <motion.span>{text}</motion.span>
      <motion.span
        className="ml-px h-5.25 w-0.5 bg-[#0b6fb3]"
        style={{ opacity: caret }}
      />
    </span>
    <motion.span
      className="pointer-events-none absolute -inset-px rounded-lg ring-3 ring-sky-400/60"
      style={{ opacity: focus }}
    />
  </div>
);

export const ChartCard = ({
  chart,
  ring = 0,
}: {
  chart: DemoChart;
  ring?: MotionValue<number> | number;
}) => (
  <div className="relative size-full overflow-hidden rounded-lg border border-[#e1e7ee] bg-white shadow-[0_8px_18px_-12px_rgb(0_24_54/0.45)]">
    <div className="relative bg-[#dfe9f1]" style={{ height: CARD.image }}>
      <Image
        src={chart.src}
        alt=""
        fill
        sizes="240px"
        className="object-cover object-[50%_38%]"
      />
    </div>
    <p className="line-clamp-2 px-2.5 pt-2 text-[12.5px] font-semibold leading-snug text-brand-navy">
      {chart.name}
    </p>
    <motion.span
      className="pointer-events-none absolute inset-0 rounded-lg ring-3 ring-inset ring-sky-400"
      style={{ opacity: ring }}
    />
  </div>
);
