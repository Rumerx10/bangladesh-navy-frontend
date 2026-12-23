"use client";

import { motion, type MotionValue } from "framer-motion";
import Image from "next/image";
import { TARGET } from "../assets";

/** The chart's product page in the window: photo on the left, details on the
 * right, laid out like the real one. */
export const PHOTO_BOX = { x: 24, y: 66, width: 300, height: 400 } as const;
export const DETAIL = { x: 348, width: 308 } as const;
export const HEADING_TOP = { breadcrumb: 66, title: 86, chip: 130 } as const;
export const SPEC_ROW = { top: 172, height: 48 } as const;

export const specTop = (index: number) =>
  SPEC_ROW.top + index * SPEC_ROW.height;

/** Where the pointer rests to point at a spec row. */
export const specPoint = (index: number) => ({
  x: 616,
  y: specTop(index) + SPEC_ROW.height / 2,
});

export const ProductPhoto = () => (
  <Image
    src={TARGET.src}
    alt=""
    fill
    sizes="460px"
    className="object-cover object-[50%_38%]"
  />
);

export const Breadcrumb = () => (
  <p className="whitespace-nowrap text-[11.5px] text-[#6b7a8a]">
    Nautical charts › {TARGET.name}
  </p>
);

export const ProductTitle = () => (
  <p className="text-[26px] font-bold leading-tight text-brand-navy">
    {TARGET.name}
  </p>
);

export const ChartChip = () => (
  <span className="inline-block rounded-full bg-[#eaf2f8] px-3 py-1 text-[12px] font-semibold text-brand-blue">
    Chart no. {TARGET.code}
  </span>
);

export const SpecRow = ({
  label,
  value,
  band = 0,
}: {
  label: string;
  value: string;
  /** Highlight behind the row while it's being pointed out. */
  band?: MotionValue<number> | number;
}) => (
  <div className="relative" style={{ height: SPEC_ROW.height }}>
    <motion.span
      className="absolute -inset-x-2 inset-y-1 rounded-md bg-sky-100"
      style={{ opacity: band }}
    />
    <span className="relative block pt-1.5 text-[11.5px] text-[#6b7a8a]">
      {label}
    </span>
    <span className="relative block text-[15.5px] font-semibold text-brand-navy">
      {value}
    </span>
    <span className="absolute inset-x-0 bottom-0 h-px bg-[#e6ebf0]" />
  </div>
);
