"use client";

import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { LOGO_SRC } from "../assets";
import { edgeKeys, useKeys, type SceneTime } from "../keys";
import type { Scene } from "../timeline";

/** The window in the 680 × 560 art space, and the page area under its bar. */
export const WINDOW = { top: 18, width: 680, height: 524, bar: 38 } as const;
export const PAGE = { width: 680, height: WINDOW.height - WINDOW.bar } as const;

interface BrowserFrameProps {
  t: SceneTime;
  scene: Scene;
  url: ReactNode;
  children: ReactNode;
}

/**
 * A browser window showing the site. Back-to-back web scenes each draw it in
 * the same place, so it only comes in with the first and leaves with the
 * last; in between, only the page inside it changes.
 */
export const BrowserFrame = ({
  t,
  scene,
  url,
  children,
}: BrowserFrameProps) => {
  const { duration, enterWeb, exitWeb } = scene;
  const opacity = useKeys(
    t,
    edgeKeys(duration, 1, enterWeb ? 0 : undefined, exitWeb ? 0 : undefined)
  );
  const y = useKeys(
    t,
    edgeKeys(duration, 0, enterWeb ? 40 : undefined, exitWeb ? -24 : undefined)
  );
  const scale = useKeys(
    t,
    edgeKeys(
      duration,
      1,
      enterWeb ? 0.95 : undefined,
      exitWeb ? 0.97 : undefined
    )
  );

  return (
    <motion.div
      className="absolute left-0 overflow-hidden rounded-[16px] bg-white shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/15"
      style={{
        top: WINDOW.top,
        width: WINDOW.width,
        height: WINDOW.height,
        opacity,
        y,
        scale,
      }}
    >
      <div
        className="flex items-center gap-2 bg-[#e8edf2] px-3.5"
        style={{ height: WINDOW.bar }}
      >
        <span className="size-2.5 rounded-full bg-[#c3ccd6]" />
        <span className="size-2.5 rounded-full bg-[#c3ccd6]" />
        <span className="size-2.5 rounded-full bg-[#c3ccd6]" />
        <div className="ml-3 flex h-6 flex-1 items-center gap-1.5 rounded-full bg-white px-3 text-xs text-[#5b6b7c]">
          <Lock className="size-2.75 shrink-0" strokeWidth={2.4} />
          <span className="relative h-4 flex-1 overflow-hidden leading-4">
            {url}
          </span>
        </div>
      </div>
      <div
        className="relative overflow-hidden bg-white"
        style={{ height: PAGE.height }}
      >
        {children}
      </div>
    </motion.div>
  );
};

/** The site's header band, as it looks at the top of every page. */
export const SiteBar = () => (
  <div
    className="absolute inset-x-0 top-0 z-20 flex h-12.5 items-center gap-2.5 px-5"
    style={{
      backgroundImage: "linear-gradient(110deg, #00285c 0%, #0b6fb3 100%)",
    }}
  >
    <span className="relative size-8 shrink-0">
      <Image
        src={LOGO_SRC}
        alt=""
        fill
        sizes="64px"
        className="object-contain"
      />
    </span>
    <span className="text-[13px] font-semibold tracking-tight text-white">
      BN Hydrographic &amp; Oceanographic Centre
    </span>
    <span className="ml-auto flex gap-3">
      {[44, 58, 36, 50].map((width) => (
        <span
          key={width}
          className="h-1.5 rounded-full bg-white/45"
          style={{ width }}
        />
      ))}
    </span>
  </div>
);

/** The address bar changing pages at `at`. */
export const UrlSwap = ({
  t,
  at,
  from,
  to,
}: {
  t: SceneTime;
  at: number;
  from: string;
  to: string;
}) => {
  const before = useKeys(t, [
    [at - 0.01, 1],
    [at + 0.15, 0],
  ]);
  const after = useKeys(t, [
    [at, 0],
    [at + 0.2, 1],
  ]);
  return (
    <>
      <motion.span
        className="absolute inset-0 truncate"
        style={{ opacity: before }}
      >
        {from}
      </motion.span>
      <motion.span
        className="absolute inset-0 truncate"
        style={{ opacity: after }}
      >
        {to}
      </motion.span>
    </>
  );
};

/** The page inside the window fades in, unless it carries straight on from
 * the scene before or arrives with the window itself. */
export const usePageFade = (t: SceneTime, scene: Scene) =>
  useKeys(
    t,
    scene.seamless || scene.enterWeb
      ? [
          [0, 1],
          [1, 1],
        ]
      : [
          [0, 0],
          [0.45, 1],
        ]
  );
