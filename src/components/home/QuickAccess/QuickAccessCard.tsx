"use client";

import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  MapIcon,
  MegaphoneIcon,
  MonitorIcon,
  WavesIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type PointerEvent } from "react";
import { IQuickAccessItem } from "@/src/components/types";
import { trackPointer } from "@/src/components/layout/rootLayout/Header/desktop-nav/kit";
import { cn } from "@/src/lib/utils";
import { TILE_EFFECTS } from "./TileEffects";

const iconMap: Record<string, LucideIcon> = {
  map: MapIcon,
  monitor: MonitorIcon,
  waves: WavesIcon,
  "alert-triangle": MegaphoneIcon,
  "book-open": BookOpenIcon,
};

const TILT_SPRING = { stiffness: 220, damping: 20, mass: 0.5 };

/** How far, in px, the edge under the pointer sinks. The angle is worked out
 *  from it per tile, so the wide tile tilts less than a small one and every
 *  tile feels equally stiff. */
const TILT_TRAVEL = 30;
const MAX_TILT = 8;

/** How high, in px, the content floats above the tile, for the parallax. */
const ICON_DEPTH = 40;
const TEXT_DEPTH = 28;

const sinDeg = (deg: number) => Math.sin((deg * Math.PI) / 180);

/** The tilt angle that sinks an edge `TILT_TRAVEL` px on a tile this size. */
const tiltFor = (size: number) =>
  Math.min(MAX_TILT, ((2 * TILT_TRAVEL) / size) * (180 / Math.PI));

/**
 * The shift of a layer floating `depth` px above a tile at this tilt: what
 * true 3D shows, minus its perspective. A layer actually raised with
 * `translateZ` is also scaled out from the tile's centre, which on the wide
 * tile pushed the content tens of pixels into the edges even at rest.
 */
const useFloat = (
  rotateX: MotionValue<number>,
  rotateY: MotionValue<number>,
  depth: number
) => ({
  x: useTransform(rotateY, (deg) => depth * sinDeg(deg)),
  y: useTransform(rotateX, (deg) => -depth * sinDeg(deg)),
});

interface QuickAccessCardProps {
  item: IQuickAccessItem;
  /** Position in the grid, shown as the tile's index number. */
  index: number;
  /** The tall lead tile: roomier, with larger type. */
  lead?: boolean;
  /** Holds the highlight that roams the grid right now. */
  lit?: boolean;
}

/**
 * One tile of the Quick Access grid, in the header's bento style. It tilts
 * under the pointer in 3D with its content floating above it, plays a
 * backdrop effect drawn from what it opens, and pulses when the grid's
 * roaming highlight lands on it.
 */
const QuickAccessCard = ({
  item,
  index,
  lead = false,
  lit = false,
}: QuickAccessCardProps) => {
  const Icon = iconMap[item.icon] ?? MapIcon;
  const Effect = TILE_EFFECTS[item.icon];

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, TILT_SPRING);
  const rotateY = useSpring(tiltY, TILT_SPRING);
  const scale = useMotionValue(1);
  const iconFloat = useFloat(rotateX, rotateY, ICON_DEPTH);
  const textFloat = useFloat(rotateX, rotateY, TEXT_DEPTH);

  const hovered = useRef(false);
  const glowRef = useRef<HTMLSpanElement>(null);
  const pingRef = useRef<HTMLSpanElement>(null);

  // Taking the highlight, the tile pulses: it lifts, its edge flares and a
  // ring leaves the icon. Not while the pointer is on it, where the tilt has
  // the stage.
  useEffect(() => {
    if (!lit || hovered.current) return;
    animate(scale, [1, 1.02, 1], { duration: 0.9, ease: "easeInOut" });
    if (glowRef.current) {
      animate(
        glowRef.current,
        { opacity: [0, 1, 0] },
        { duration: 1.6, ease: "easeInOut" }
      );
    }
    if (pingRef.current) {
      animate(
        pingRef.current,
        { scale: [1, 2.4], opacity: [0.8, 0] },
        { duration: 1.3, ease: "easeOut" }
      );
    }
  }, [lit, scale]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    trackPointer(event);
    // A finger on the tile is scrolling the page; tilting under it jitters
    if (event.pointerType !== "mouse") return;
    hovered.current = true;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    // The side under the pointer presses away, as if pushed
    tiltX.set(-y * 2 * tiltFor(box.height));
    tiltY.set(x * 2 * tiltFor(box.width));
  };

  const handlePointerLeave = () => {
    hovered.current = false;
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ rotateX, rotateY, scale, transformPerspective: 1000 }}
      className="h-full"
    >
      <Link
        href={item.href}
        className={cn(
          "group relative flex h-full flex-col justify-between rounded-2xl border p-5 outline-none transition-[border-color,background-color,box-shadow,scale] duration-300 focus-visible:ring-2 focus-visible:ring-sky-600 active:scale-[0.99] lg:p-6 dark:focus-visible:ring-sky-300",
          "border-sky-900/10 bg-white/90 hover:border-sky-700/25 hover:bg-white dark:border-white/10 dark:bg-[#0a111c]/90 dark:hover:border-white/20 dark:hover:bg-[#0d1726]",
          "shadow-[0_1px_2px_rgb(0_24_54/0.05),0_18px_40px_-24px_rgb(0_24_54/0.35)] hover:shadow-[0_1px_2px_rgb(0_24_54/0.05),0_30px_60px_-28px_rgb(0_24_54/0.45)] dark:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.6)] dark:hover:shadow-[0_30px_60px_-28px_rgb(0_0_0/0.7)]",
          lead ? "min-h-72" : "min-h-44"
        )}
      >
        {/* Under-layers, clipped to the tile's corners */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          {/* The roaming highlight, fading in and out as it comes and goes */}
          <span
            className={cn(
              "absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-1000",
              "bg-[linear-gradient(160deg,rgb(224_242_254),transparent_75%)] shadow-[inset_0_0_0_1px_rgb(3_105_161/0.22)]",
              "dark:bg-[linear-gradient(160deg,rgb(14_116_144/0.4),rgb(8_47_73/0.25))] dark:shadow-[inset_0_0_0_1px_rgb(56_189_248/0.22)]",
              lit && "opacity-100"
            )}
          />
          {Effect && <Effect />}
          {/* Lights up under the pointer */}
          <span className="absolute inset-0 bg-[radial-gradient(240px_circle_at_var(--spot-x)_var(--spot-y),rgb(14_165_233/0.12),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:bg-[radial-gradient(240px_circle_at_var(--spot-x)_var(--spot-y),rgb(56_189_248/0.16),transparent_70%)]" />
        </span>
        {/* So does the edge */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(200px_circle_at_var(--spot-x)_var(--spot-y),rgb(2_132_199/0.65),transparent_70%)] p-px opacity-0 transition-opacity duration-300 [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] group-hover:opacity-100 dark:bg-[radial-gradient(200px_circle_at_var(--spot-x)_var(--spot-y),rgb(125_211_252/0.7),transparent_70%)]"
        />
        {/* Flares on each pulse */}
        <span
          ref={glowRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 shadow-[inset_0_0_0_1px_rgb(2_132_199/0.55),inset_0_0_48px_rgb(14_165_233/0.14),0_0_32px_-4px_rgb(14_165_233/0.35)] dark:shadow-[inset_0_0_0_1px_rgb(125_211_252/0.6),inset_0_0_48px_rgb(56_189_248/0.16),0_0_40px_-4px_rgb(56_189_248/0.35)]"
        />

        <motion.span
          style={iconFloat}
          className="relative flex items-start justify-between"
        >
          <span
            className={cn(
              "relative flex items-center justify-center rounded-xl border transition-colors duration-700",
              "border-sky-900/10 bg-sky-50 text-liteBlue group-hover:border-sky-600/30 group-hover:bg-sky-100",
              "dark:border-white/10 dark:bg-white/5 dark:text-sky-300 dark:group-hover:border-sky-300/30 dark:group-hover:bg-sky-400/10",
              lit &&
                "border-sky-600/30 bg-sky-100 dark:border-sky-300/30 dark:bg-sky-400/10",
              lead ? "size-14" : "size-11"
            )}
          >
            {/* Leaves the icon on each pulse */}
            <span
              ref={pingRef}
              aria-hidden
              className="absolute inset-0 rounded-[inherit] border border-sky-500 opacity-0 dark:border-sky-300"
            />
            <Icon aria-hidden className={lead ? "size-7" : "size-5"} />
          </span>
          <span
            aria-hidden
            className="font-mono text-xs text-pBlue/35 tabular-nums dark:text-white/35"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </motion.span>

        <motion.span
          style={textFloat}
          className="relative mt-8 flex items-end justify-between gap-4"
        >
          <span className="min-w-0">
            <span
              className={cn(
                "block font-semibold tracking-tight text-balance text-pBlue dark:text-white",
                lead ? "text-2xl lg:text-3xl" : "text-lg lg:text-xl"
              )}
            >
              {item.title}
            </span>
            <span className="mt-1.5 block max-w-xs text-sm leading-relaxed text-secondary-foreground dark:text-white/55">
              {item.description}
            </span>
          </span>
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
              "border-sky-900/15 text-pBlue/70 group-hover:border-brand-blue group-hover:bg-brand-blue group-hover:text-white",
              "dark:border-white/10 dark:text-white/70 dark:group-hover:border-sky-300 dark:group-hover:bg-sky-300 dark:group-hover:text-brand-navy"
            )}
          >
            <ArrowUpRightIcon
              aria-hidden
              className="size-4.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </motion.span>
      </Link>
    </motion.div>
  );
};

export default QuickAccessCard;
