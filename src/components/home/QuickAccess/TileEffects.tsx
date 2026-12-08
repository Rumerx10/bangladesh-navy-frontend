"use client";

import { motion } from "framer-motion";
import type { ComponentType } from "react";

/* Each Quick Access tile's backdrop animation, drawn from what the tile
   opens. They render inside the tile's clipped under-layer, so they may run
   off its edges freely. */

/** Paper charts: sonar range rings out of the bottom-right corner, and a
 *  sweep turning round them with its bright edge leading. */
const RadarEffect = () => (
  <>
    <span className="absolute inset-0 bg-[repeating-radial-gradient(circle_at_100%_100%,transparent_0_31px,rgb(3_105_161/0.12)_31px_32px)] mask-[radial-gradient(circle_at_100%_100%,#000_25%,transparent_75%)] dark:bg-[repeating-radial-gradient(circle_at_100%_100%,transparent_0_31px,rgb(125_211_252/0.1)_31px_32px)]" />
    <span className="absolute right-0 bottom-0 size-176 translate-x-1/2 translate-y-1/2 animate-[spin_8s_linear_infinite] rounded-full bg-[conic-gradient(transparent_300deg,rgb(2_132_199/0.18))] mask-[radial-gradient(circle,#000_10%,transparent_70%)] dark:bg-[conic-gradient(transparent_300deg,rgb(56_189_248/0.22))]" />
  </>
);

/** Electronic charts: a display's dot matrix with a scan line running down
 *  it, as an ECDIS screen redraws. */
const ScanEffect = () => (
  <>
    <span className="absolute inset-0 bg-[radial-gradient(rgb(3_105_161/0.25)_1px,transparent_1.5px)] bg-size-[14px_14px] mask-[linear-gradient(to_left,#000,transparent_75%)] dark:bg-[radial-gradient(rgb(125_211_252/0.22)_1px,transparent_1.5px)]" />
    {/* Runs on past the bottom so its trail leaves before it restarts */}
    <motion.span
      className="absolute inset-0 mask-[linear-gradient(to_left,#000_30%,transparent)]"
      initial={{ y: "-100%" }}
      animate={{ y: "60%" }}
      transition={{
        duration: 4,
        ease: "linear",
        repeat: Infinity,
        repeatDelay: 1.2,
      }}
    >
      <span className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-sky-500/15 dark:to-sky-400/15" />
      <span className="absolute inset-x-0 bottom-0 h-px bg-sky-500/60 dark:bg-sky-300/70" />
    </motion.span>
  </>
);

/** Two swell periods across 800 units, so sliding it half its width loops
 *  without a seam. */
const SWELL = "M0 50 Q100 20 200 50 T400 50 T600 50 T800 50 V100 H0 Z";

/** Tide tables: two swells rolling past each other on a tide that rises and
 *  falls. */
const TideEffect = () => (
  <motion.span
    className="absolute inset-x-0 -bottom-4 h-28"
    animate={{ y: [0, -14, 0] }}
    transition={{ duration: 8, ease: "easeInOut", repeat: Infinity }}
  >
    <motion.svg
      aria-hidden
      viewBox="0 0 800 100"
      preserveAspectRatio="none"
      className="absolute bottom-0 left-0 h-full w-[200%] text-sky-600/10 dark:text-sky-400/10"
      initial={{ x: "-50%" }}
      animate={{ x: "0%" }}
      transition={{ duration: 12, ease: "linear", repeat: Infinity }}
    >
      <path d={SWELL} fill="currentColor" />
    </motion.svg>
    <motion.svg
      aria-hidden
      viewBox="0 0 800 100"
      preserveAspectRatio="none"
      className="absolute bottom-0 left-0 h-3/4 w-[200%] text-sky-600/15 dark:text-sky-400/15"
      initial={{ x: "0%" }}
      animate={{ x: "-50%" }}
      transition={{ duration: 7, ease: "linear", repeat: Infinity }}
    >
      <path d={SWELL} fill="currentColor" />
    </motion.svg>
  </motion.span>
);

const BROADCAST_DELAYS = [0, 0.8, 1.6];

/** Notices to mariners: a broadcast going out of the megaphone, wave after
 *  wave, toward the open side of the tile. Anchored on the icon's centre. */
const BroadcastEffect = () => (
  <span className="absolute top-[42px] left-[42px] lg:top-[46px] lg:left-[46px]">
    {BROADCAST_DELAYS.map((delay) => (
      <motion.span
        key={delay}
        className="absolute size-40 -translate-1/2 rounded-full border-2 border-sky-600/40 mask-[conic-gradient(transparent_40deg,#000_75deg_115deg,transparent_150deg)] dark:border-sky-300/40"
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: [0.2, 2.6], opacity: [0, 1, 0] }}
        transition={{
          duration: 2.4,
          delay,
          ease: "easeOut",
          repeat: Infinity,
          repeatDelay: 0.8,
        }}
      />
    ))}
  </span>
);

/** Backdrop effect per tile, keyed by the tile's icon, which names what it
 *  opens. A tile with none listed gets no effect. */
export const TILE_EFFECTS: Record<string, ComponentType> = {
  map: RadarEffect,
  monitor: ScanEffect,
  waves: TideEffect,
  "alert-triangle": BroadcastEffect,
};
