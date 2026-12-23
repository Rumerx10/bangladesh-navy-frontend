"use client";

import { motion } from "framer-motion";
import { Anchor, Check, Ship } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/src/lib/utils";
import { LOGO_SRC, SERIF } from "../assets";
import { useVideo } from "../context";
import {
  Ping,
  Reveal,
  useKeys,
  useSceneExit,
  Words,
  type SceneTime,
} from "../keys";
import { countSteps, type Scene, type VideoStep } from "../timeline";

/* The title cards are drawn on the whole 1280 × 720 frame. Both carry the
   voyage: one buoy per step along a line, which the intro sails out on and
   the end card reaches the end of. */
const ROW = { from: 190, to: 1090, y: 492 } as const;

const buoyX = (index: number, count: number) =>
  ROW.from + ((index + 0.5) / count) * (ROW.to - ROW.from);

const RowBuoy = ({
  t,
  at,
  step,
  index,
  count,
  done = false,
}: {
  t: SceneTime;
  at: number;
  step: VideoStep;
  index: number;
  count: number;
  done?: boolean;
}) => {
  const width = Math.min(150, (ROW.to - ROW.from) / count - 8);
  return (
    <Reveal
      t={t}
      at={at}
      y={0}
      from={0.5}
      dur={0.4}
      className="absolute flex flex-col items-center text-center"
      style={{ left: buoyX(index, count) - width / 2, top: ROW.y - 22, width }}
    >
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full border-2 border-sky-300 text-lg font-semibold tabular-nums",
          done ? "bg-sky-300 text-brand-navy" : "bg-brand-navy text-white"
        )}
      >
        {done ? <Check className="size-5" strokeWidth={3} /> : step.number}
      </span>
      <span className="mt-3 line-clamp-2 text-base font-medium leading-tight text-white/80">
        {step.label}
      </span>
    </Reveal>
  );
};

export const IntroScene = ({ t, scene }: { t: SceneTime; scene: Scene }) => {
  const { steps } = useVideo();
  const count = steps.length;
  const exit = useSceneExit(t, scene.duration);
  const line = useKeys(t, [
    [1.3, 0],
    [2.5, 1],
  ]);
  const ship = useKeys(t, [
    [2.4, 0],
    [2.7, 1],
  ]);
  const shipX = useKeys(t, [
    [2.5, ROW.from - 76],
    [scene.duration, ROW.from - 24],
  ]);

  return (
    <motion.div
      aria-hidden
      className="absolute inset-0"
      style={{ opacity: exit }}
    >
      <Reveal
        t={t}
        at={0.1}
        y={0}
        from={0.8}
        dur={0.5}
        className="absolute left-148.5 top-16 size-23 rounded-full bg-white p-1.5 shadow-xl"
      >
        <span className="relative block size-full">
          <Image
            src={LOGO_SRC}
            alt=""
            fill
            sizes="184px"
            className="object-contain"
          />
        </span>
      </Reveal>
      <h2
        className="absolute inset-x-0 top-48 text-center text-[62px] leading-[1.1] text-white"
        style={SERIF}
      >
        <Words t={t} at={0.4} text="How to collect a nautical chart" />
      </h2>
      <Reveal
        t={t}
        at={1.05}
        className="absolute inset-x-0 top-71 text-center text-[25px] text-sky-200/90"
      >
        {countSteps(count)}, from the catalogue to your door.
      </Reveal>

      <motion.div
        className="absolute h-0.5 origin-left bg-sky-300/60"
        style={{
          left: ROW.from,
          top: ROW.y - 1,
          width: ROW.to - ROW.from,
          scaleX: line,
        }}
      />
      {steps.map((step, index) => (
        <RowBuoy
          key={step.id}
          t={t}
          at={1.45 + index * 0.16}
          step={step}
          index={index}
          count={count}
        />
      ))}
      <motion.div
        className="absolute left-0"
        style={{ top: ROW.y - 18, x: shipX, opacity: ship }}
      >
        <Ship className="size-9 text-sky-300" />
      </motion.div>
    </motion.div>
  );
};

/** When the end card's ship reaches the anchor. */
const DOCK_AT = 1.5;

export const OutroScene = ({ t }: { t: SceneTime }) => {
  const { steps, replay } = useVideo();
  const count = steps.length;
  const anchorX = ROW.to + 36;
  // The ship sails from the last buoy right up to the anchor and docks: it
  // hands over to a ship drawn in the anchor's badge, so the voyage ends on
  // the anchor, as the seek bar's ship does.
  const shipX = useKeys(t, [
    [0.3, buoyX(count - 1, count) - 18],
    [DOCK_AT, anchorX - 18],
  ]);
  const sailing = useKeys(t, [
    [DOCK_AT - 0.15, 1],
    [DOCK_AT, 0],
  ]);
  const docked = useKeys(t, [
    [DOCK_AT - 0.1, 0],
    [DOCK_AT + 0.15, 1],
  ]);

  return (
    <div className="absolute inset-0">
      <div aria-hidden>
        <Reveal
          t={t}
          at={0}
          y={0}
          className="absolute h-0.5 bg-sky-300/60"
          style={{ left: ROW.from, top: ROW.y - 1, width: anchorX - ROW.from }}
        />
        {steps.map((step, index) => (
          <RowBuoy
            key={step.id}
            t={t}
            at={0.1 + index * 0.06}
            step={step}
            index={index}
            count={count}
            done
          />
        ))}
        <Reveal
          t={t}
          at={1}
          y={0}
          from={0.6}
          className="absolute size-11 rounded-full bg-white"
          style={{ left: anchorX - 22, top: ROW.y - 22 }}
        >
          <motion.span
            className="absolute inset-0 grid place-items-center"
            style={{ opacity: sailing }}
          >
            <Anchor className="size-5.5 text-brand-navy" />
          </motion.span>
          <motion.span
            className="absolute inset-0 grid place-items-center"
            style={{ opacity: docked }}
          >
            <Ship className="size-5.5 text-brand-navy" />
          </motion.span>
        </Reveal>
        <Ping
          t={t}
          at={DOCK_AT}
          length={0.9}
          grow={0.8}
          className="size-11 rounded-full border-2 border-sky-300"
          style={{ left: anchorX - 22, top: ROW.y - 22 }}
        />
        <motion.div
          className="absolute left-0"
          style={{ top: ROW.y - 18, x: shipX, opacity: sailing }}
        >
          <Ship className="size-9 text-sky-300" />
        </motion.div>
        <h2
          className="absolute inset-x-0 top-40 text-center text-[56px] leading-[1.1] text-white"
          style={SERIF}
        >
          <Words t={t} at={0.5} text="That’s the whole process." />
        </h2>
        <Reveal
          t={t}
          at={1.2}
          className="absolute inset-x-0 top-60 text-center text-[23px] text-white/75"
        >
          Find your chart in the catalogue to get started.
        </Reveal>
      </div>
      <Reveal
        t={t}
        at={1.6}
        className="absolute inset-x-0 top-80 flex justify-center gap-4"
      >
        <Link
          href="/products"
          onClick={(event) => event.stopPropagation()}
          className="rounded-full bg-white px-8 py-3.5 text-xl font-semibold text-brand-navy transition-colors hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          Browse charts
        </Link>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            replay();
          }}
          className="cursor-pointer rounded-full px-8 py-3.5 text-xl font-semibold text-white ring-2 ring-white/40 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300"
        >
          Watch again
        </button>
      </Reveal>
    </div>
  );
};
