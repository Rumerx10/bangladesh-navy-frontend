"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/src/lib/utils";
import { getLinkMeta } from "./navMeta";
import { SectionMenu, trackPointer, type MenuStyle } from "./kit";
import { useFloat, useTilt } from "./tilt";
import { DesktopNavState, NavEntry, flatLinks } from "./useDesktopNav";

/** The teal that marks the current page — on its menu card, its "More" row
 *  and its item in the bar. */
export const ACTIVE_FILL =
  "animate-pulse border-sky-400/20 bg-[linear-gradient(160deg,rgb(14_116_144/0.4),rgb(8_47_73/0.25))]";

/** "More" lists its sections as rows: each lifts off the panel under the
 *  pointer and presses in when clicked, its icon tile turning in 3D. */
const MORE_MENU: MenuStyle = {
  link: "rounded-lg border border-transparent py-2 pr-4 pl-2 text-sm text-white/70 transition-[background-color,border-color,box-shadow,color,translate,scale] duration-200 hover:-translate-y-px hover:border-white/12 hover:bg-white/7 hover:text-white hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_12px_22px_-14px_rgb(0_8_24/0.9)] active:translate-y-0 active:scale-[0.98] data-active:border-sky-400/20 data-active:bg-[linear-gradient(160deg,rgb(14_116_144/0.4),rgb(8_47_73/0.25))] data-active:text-white",
  icon: "rounded-md border border-white/10 bg-white/6 text-sky-300 shadow-[0_6px_12px_-6px_rgb(0_8_24/0.8)] transition-transform duration-300 group-hover:[transform:perspective(240px)_rotateY(-22deg)_translateZ(8px)]",
  heading: "px-2 pt-1 text-white/45",
};

// Written out so Tailwind's scanner sees them; indexed by row count
const ROW_SPAN = ["", "row-span-1", "row-span-2", "row-span-3", "row-span-4"];

/**
 * One menu card, raised off the panel in 3D: it tilts under the pointer with
 * its icon and label floating above it at different depths, and its glass
 * and edge light up where the pointer is.
 */
const BentoCard = ({
  link,
  nav,
  tall = false,
  className,
}: {
  link: { label: string; link: string };
  nav: DesktopNavState;
  /** The lead card: roomier, with a larger icon. */
  tall?: boolean;
  className?: string;
}) => {
  const { icon: Icon } = getLinkMeta(link.link);
  const active = nav.isLinkActive(link.link);
  const { rotateX, rotateY, onPointerMove, onPointerLeave } = useTilt({
    travel: tall ? 22 : 14,
  });
  const iconFloat = useFloat(rotateX, rotateY, tall ? 30 : 22);
  const labelFloat = useFloat(rotateX, rotateY, tall ? 18 : 14);

  return (
    // The grid cell tilts; the card inside it carries the look
    <motion.div
      onPointerMove={(event) => {
        trackPointer(event);
        onPointerMove(event);
      }}
      onPointerLeave={onPointerLeave}
      style={{ rotateX, rotateY, transformPerspective: 700 }}
      className={className}
    >
      <Link
        href={link.link}
        onClick={nav.closeMenus}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group/card relative flex h-full flex-col justify-between overflow-hidden rounded-xl border p-3.5 outline-none transition-[border-color,background-color,box-shadow,scale] duration-300 focus-visible:ring-2 focus-visible:ring-sky-300 active:scale-[0.98]",
          tall && "p-4",
          active
            ? ACTIVE_FILL
            : "border-white/10 bg-white/6 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_10px_22px_-14px_rgb(0_8_24/0.85)] hover:border-white/20 hover:bg-white/9 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_22px_38px_-18px_rgb(0_8_24/0.95)]"
        )}
      >
        {/* Lights up under the pointer */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(160px_circle_at_var(--spot-x)_var(--spot-y),rgb(56_189_248/0.18),transparent_70%)] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        />
        {/* So does the edge */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(140px_circle_at_var(--spot-x)_var(--spot-y),rgb(125_211_252/0.75),transparent_70%)] p-px opacity-0 transition-opacity duration-300 [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] group-hover/card:opacity-100"
        />
        <motion.span
          style={iconFloat}
          className={cn(
            "relative grid place-items-center rounded-lg border border-white/12 bg-white/8 text-sky-300 shadow-[0_8px_16px_-8px_rgb(0_8_24/0.8)]",
            tall ? "size-11" : "size-9"
          )}
        >
          <Icon aria-hidden className={tall ? "size-5.5" : "size-4.5"} />
        </motion.span>
        <motion.span
          style={labelFloat}
          className={cn(
            "relative mt-3 block font-semibold text-white",
            tall ? "text-base" : "text-sm"
          )}
        >
          {link.label}
        </motion.span>
      </Link>
    </motion.div>
  );
};

/** A section's links as a bento grid: one tall card, the rest as tiles.
 *  "More" keeps a plain list of its folded sections. */
const BentoMenu = ({
  entry,
  nav,
}: {
  entry: NavEntry;
  nav: DesktopNavState;
}) => {
  if (entry.isMore) {
    return (
      <div className="p-2">
        <SectionMenu entry={entry} nav={nav} style={MORE_MENU} />
      </div>
    );
  }
  const [first, ...rest] = flatLinks(entry.item.subLinks);
  const columns = rest.length > 2 ? 3 : 2;
  // The lead card fills the first column top to bottom and the rest fill the
  // other columns row by row, so it spans exactly the rows they take — e.g.
  // Contact (1 + 1) is one row of two equal cards, About Us (1 + 6) is three
  // rows with no empty corner.
  const rows = Math.max(1, Math.ceil(rest.length / (columns - 1)));
  return (
    <div
      className={cn(
        "grid auto-rows-[minmax(5.5rem,auto)] gap-2 p-2",
        columns === 3 ? "w-2xl grid-cols-3" : "w-120 grid-cols-2"
      )}
    >
      <BentoCard link={first} nav={nav} tall className={ROW_SPAN[rows]} />
      {rest.map((link) => (
        <BentoCard key={link.link} link={link} nav={nav} />
      ))}
    </div>
  );
};

export default BentoMenu;
