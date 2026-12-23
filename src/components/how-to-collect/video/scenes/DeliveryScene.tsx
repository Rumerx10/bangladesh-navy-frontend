"use client";

import { easeInOut, motion, useTransform } from "framer-motion";
import { Anchor, Check, House, Package, Ship, Truck } from "lucide-react";
import Image from "next/image";
import { TARGET, TARGET_THUMB } from "../assets";
import { Ping, Reveal, useKeys, useSceneExit, type SceneTime } from "../keys";
import type { Scene, VideoStep } from "../timeline";

/* Beats, in seconds into the scene. */
const PACK_AT = 0.95;
const LOAD_AT = 1.5;
const LOADED = 1.95;
const DRIVE_AT = 2.2;
const ARRIVE_AT = 5.4;

/* A stretch of coast on a chart: land above the line, sea and soundings
   below, the route running inland from BNHOC to the viewer's address. */
const COAST =
  "M0 196 C40 200 70 214 104 236 C140 260 160 290 204 306 C250 322 270 360 312 392 C352 424 372 470 404 560";
const LAND = `${COAST} L680 560 L680 0 L0 0 Z`;
const SOUNDINGS: [number, number, string][] = [
  [40, 262, "5"],
  [86, 300, "7"],
  [30, 340, "9"],
  [130, 350, "8"],
  [74, 400, "12"],
  [180, 400, "11"],
  [40, 470, "15"],
  [240, 452, "13"],
  [96, 530, "18"],
  [300, 500, "16"],
];

/** The map fades out towards the edges of the art instead of ending in a
 * hard rectangle. */
const MAP_FADE =
  "radial-gradient(ellipse 60% 60% at 45% 50%, #000 35%, transparent 95%)";

type Point = { x: number; y: number };
const START: Point = { x: 176, y: 254 };
/** Where the vehicle stops: at the door, beside the house rather than on it. */
const END: Point = { x: 530, y: 150 };
const HOUSE: Point = { x: 604, y: 116 };
const PARCEL: Point = { x: 176, y: 134 };
const SEGMENTS: [Point, Point, Point, Point][] = [
  [START, { x: 256, y: 270 }, { x: 300, y: 200 }, { x: 370, y: 190 }],
  [{ x: 370, y: 190 }, { x: 440, y: 180 }, { x: 486, y: 172 }, END],
];
const ROUTE = "M176 254 C256 270 300 200 370 190 C440 180 486 172 530 150";

const cubic = (a: number, b: number, c: number, d: number, s: number) => {
  const m = 1 - s;
  return m * m * m * a + 3 * m * m * s * b + 3 * m * s * s * c + s * s * s * d;
};

/** Points along the route, each with the share of the distance travelled to
 * reach it, so the vehicle keeps an even speed through the curves. */
const SAMPLES = (() => {
  const points: (Point & { share: number })[] = [];
  let length = 0;
  let previous: Point | null = null;
  for (const [p0, p1, p2, p3] of SEGMENTS) {
    // Segments share their end points; only the first starts at its own.
    const first: number = previous ? 1 : 0;
    for (let i = first; i <= 48; i++) {
      const s = i / 48;
      const point: Point = {
        x: cubic(p0.x, p1.x, p2.x, p3.x, s),
        y: cubic(p0.y, p1.y, p2.y, p3.y, s),
      };
      if (previous) {
        length += Math.hypot(point.x - previous.x, point.y - previous.y);
      }
      points.push({ ...point, share: length });
      previous = point;
    }
  }
  return points.map((point) => ({ ...point, share: point.share / length }));
})();

const pointAt = (progress: number): Point => {
  const p = Math.min(1, Math.max(0, progress));
  const index = SAMPLES.findIndex((sample) => sample.share >= p);
  if (index <= 0) return SAMPLES[0];
  const a = SAMPLES[index - 1];
  const b = SAMPLES[index];
  const f = (p - a.share) / (b.share - a.share || 1);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
};

const progressAt = (v: number) =>
  easeInOut(Math.min(1, Math.max(0, (v - DRIVE_AT) / (ARRIVE_AT - DRIVE_AT))));

/** Step: delivery. The chart is packed, loaded and driven along the route
 * to the viewer's address. */
export const DeliveryScene = ({
  t,
  scene,
  step,
}: {
  t: SceneTime;
  scene: Scene;
  step: VideoStep;
}) => {
  const exit = useSceneExit(t, scene.duration);
  const Vehicle = step.icon === "ship" || step.icon === "anchor" ? Ship : Truck;

  const route = useTransform(t, progressAt);
  const vehicleX = useTransform(t, (v) => pointAt(progressAt(v)).x);
  // A slight bounce while it drives.
  const vehicleY = useTransform(t, (v) => {
    const driving = v > DRIVE_AT && v < ARRIVE_AT;
    return pointAt(progressAt(v)).y + (driving ? Math.sin(v * 14) * 1.5 : 0);
  });
  const vehicleIn = useKeys(t, [
    [1.25, 0],
    [1.5, 1],
  ]);
  const vehicleScale = useKeys(t, [
    [1.25, 0.6],
    [1.5, 1],
    [LOADED - 0.05, 1],
    [LOADED + 0.1, 1.12],
    [LOADED + 0.3, 1],
  ]);

  const chartShown = useKeys(t, [
    [0.3, 0],
    [0.6, 1],
    [PACK_AT, 1],
    [PACK_AT + 0.35, 0],
  ]);
  const chartScale = useKeys(t, [
    [PACK_AT, 1],
    [PACK_AT + 0.35, 0.5],
  ]);
  const parcelIn = useKeys(t, [
    [PACK_AT + 0.1, 0],
    [PACK_AT + 0.35, 1],
    [LOADED - 0.15, 1],
    [LOADED, 0],
  ]);
  const parcelScale = useKeys(t, [
    [PACK_AT + 0.1, 0.6],
    [PACK_AT + 0.4, 1],
    [LOAD_AT, 1],
    [LOADED, 0.4],
  ]);
  const parcelX = useKeys(t, [
    [LOAD_AT, PARCEL.x],
    [LOADED, START.x],
  ]);
  const parcelY = useKeys(t, [
    [LOAD_AT, PARCEL.y],
    [LOADED, START.y],
  ]);

  const home = useKeys(t, [
    [0.6, 0],
    [0.9, 0.5],
    [ARRIVE_AT - 0.1, 0.5],
    [ARRIVE_AT + 0.1, 1],
  ]);
  const homeScale = useKeys(t, [
    [ARRIVE_AT - 0.05, 1],
    [ARRIVE_AT + 0.15, 1.15],
    [ARRIVE_AT + 0.4, 1],
  ]);

  return (
    <motion.div className="absolute inset-0" style={{ opacity: exit }}>
      <Reveal
        t={t}
        at={0}
        y={0}
        dur={0.5}
        className="absolute inset-0"
        style={{ maskImage: MAP_FADE, WebkitMaskImage: MAP_FADE }}
      >
        <svg
          viewBox="0 0 680 560"
          className="absolute inset-0 size-full"
          aria-hidden
        >
          <path d={LAND} fill="rgb(243 231 196 / 0.09)" />
          <path
            d={COAST}
            fill="none"
            stroke="rgb(243 231 196 / 0.6)"
            strokeWidth="2"
          />
          {[
            [-20, 26],
            [-44, 58],
          ].map(([dx, dy]) => (
            <path
              key={dx}
              d={COAST}
              transform={`translate(${dx} ${dy})`}
              fill="none"
              stroke="rgb(125 211 252 / 0.28)"
              strokeWidth="1.5"
              strokeDasharray="3 7"
            />
          ))}
          {SOUNDINGS.map(([x, y, depth]) => (
            <text
              key={`${x}-${y}`}
              x={x}
              y={y}
              fontSize="13"
              fontStyle="italic"
              fill="rgb(255 255 255 / 0.32)"
            >
              {depth}
            </text>
          ))}
          <text
            x="120"
            y="492"
            fontSize="15"
            fontStyle="italic"
            letterSpacing="1"
            fill="rgb(255 255 255 / 0.38)"
          >
            Bay of Bengal
          </text>
        </svg>
      </Reveal>

      {/* The route, dotted ahead of the vehicle and drawn in behind it */}
      <Reveal t={t} at={0.5} y={0} className="absolute inset-0">
        <svg
          viewBox="0 0 680 560"
          className="absolute inset-0 size-full"
          aria-hidden
        >
          <path
            d={ROUTE}
            fill="none"
            stroke="rgb(255 255 255 / 0.3)"
            strokeWidth="3"
            strokeDasharray="2 9"
            strokeLinecap="round"
          />
          <motion.path
            d={ROUTE}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ pathLength: route }}
          />
        </svg>
      </Reveal>

      {/* BNHOC, where the route starts */}
      <Reveal
        t={t}
        at={0.35}
        y={0}
        from={0.6}
        className="absolute -ml-6 -mt-6 flex flex-col items-center"
        style={{ left: START.x, top: START.y }}
      >
        <span className="grid size-12 place-items-center rounded-full bg-white shadow-lg">
          <Anchor className="size-6 text-brand-navy" />
        </span>
        <span className="mt-2 text-[15px] font-semibold text-white">BNHOC</span>
      </Reveal>

      {/* The viewer's address, dim until the chart gets there */}
      <motion.div
        className="absolute -ml-6.5 -mt-6.5 size-13"
        style={{ left: HOUSE.x, top: HOUSE.y, opacity: home }}
      >
        <span className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap text-[15px] font-semibold text-white">
          Your address
        </span>
        <motion.span
          className="grid size-full place-items-center rounded-full bg-white shadow-lg"
          style={{ scale: homeScale }}
        >
          <House className="size-6.5 text-brand-navy" />
        </motion.span>
      </motion.div>
      <Ping
        t={t}
        at={ARRIVE_AT}
        length={1}
        grow={1}
        className="-ml-6.5 -mt-6.5 size-13 rounded-full border-3 border-emerald-300"
        style={{ left: HOUSE.x, top: HOUSE.y }}
      />

      {/* The chart, packed into a parcel */}
      <motion.div
        className="absolute -ml-11.5 -mt-16 h-32 w-23 overflow-hidden rounded-md bg-white shadow-lg"
        style={{
          left: PARCEL.x,
          top: PARCEL.y,
          opacity: chartShown,
          scale: chartScale,
        }}
      >
        <Image
          src={TARGET_THUMB}
          alt=""
          fill
          sizes="120px"
          className="object-cover"
        />
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 -ml-9 -mt-9 flex size-18 flex-col items-center justify-center rounded-2xl bg-[#f3e7c4] text-[#6b4f1d] shadow-lg"
        style={{
          x: parcelX,
          y: parcelY,
          opacity: parcelIn,
          scale: parcelScale,
        }}
      >
        <Package className="size-7.5" strokeWidth={1.75} />
        <span className="mt-0.5 text-[11px] font-semibold tabular-nums">
          {TARGET.code}
        </span>
      </motion.div>

      {/* The vehicle */}
      <motion.div
        className="absolute left-0 top-0 -ml-7.5 -mt-7.5 grid size-15 place-items-center rounded-full bg-white shadow-[0_10px_24px_-8px_rgb(0_0_0/0.6)] ring-4 ring-sky-300/30"
        style={{
          x: vehicleX,
          y: vehicleY,
          opacity: vehicleIn,
          scale: vehicleScale,
        }}
      >
        <Vehicle className="size-7.5 text-brand-navy" />
      </motion.div>

      <Reveal
        t={t}
        at={ARRIVE_AT + 0.5}
        y={0}
        from={0.7}
        dur={0.45}
        className="absolute left-110 top-54 flex items-center gap-2.5 rounded-full bg-emerald-500/15 py-2 pl-2 pr-5 ring-1 ring-emerald-300/40"
      >
        <span className="grid size-9 place-items-center rounded-full bg-emerald-500">
          <Check className="size-5 text-white" strokeWidth={3} />
        </span>
        <span className="text-lg font-semibold text-white">Delivered</span>
      </Reveal>
    </motion.div>
  );
};
