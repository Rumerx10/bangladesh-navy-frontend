"use client";

import { easeOut, motion } from "framer-motion";
import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/src/lib/utils";
import { TARGET, TARGET_SPECS } from "../assets";
import { useVideo } from "../context";
import { Ping, Reveal, useKeys, type SceneTime } from "../keys";
import {
  BrowserFrame,
  PAGE,
  SiteBar,
  UrlSwap,
  usePageFade,
} from "../parts/BrowserFrame";
import { Cursor } from "../parts/Cursor";
import {
  Breadcrumb,
  ChartChip,
  DETAIL,
  HEADING_TOP,
  PHOTO_BOX,
  ProductPhoto,
  ProductTitle,
  SpecRow,
  specPoint,
  specTop,
} from "../parts/ProductPage";
import type { Scene, VideoStep } from "../timeline";

/* Beats, in seconds into the scene. */
const SCROLL_AT = 0.3;
const SCROLL_END = 0.95;
const SCROLL_BY = 46;
const HOVER_AT = 1.8;
const CLICK_AT = 2.25;
const PAGE_AT = 2.55;
const PAGE_END = 3.15;
const LIST_AT = 3.3;
const LIST_GAP = 0.14;

/** The green button under the details, as on the real product page. */
const BUTTON = { x: DETAIL.x, y: 386, width: 184, height: 46 } as const;
const BUTTON_POINT = {
  x: BUTTON.x + BUTTON.width / 2,
  y: BUTTON.y - SCROLL_BY + BUTTON.height / 2,
};
/** Where the last scene left the pointer: on the last detail row. */
const LAST_SPEC_POINT = specPoint(TARGET_SPECS.length - 1);

/** The How to Collect page's navy band, with a chart graticule like the
 * real one. */
const BAND_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, rgb(255 255 255 / 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.07) 1px, transparent 1px)",
  backgroundSize: "28px 28px",
};

type RowState = "done" | "next" | "todo";

const ProcedureRow = ({
  t,
  at,
  step,
  state,
  height,
  until,
}: {
  t: SceneTime;
  at: number;
  step: VideoStep;
  state: RowState;
  height: number;
  until: number;
}) => (
  <Reveal
    t={t}
    at={at}
    x={-12}
    y={0}
    className="relative flex items-center gap-3 border-b border-[#edf1f5]"
    style={{ height }}
  >
    {state === "next" && (
      <Ping
        t={t}
        at={at + 0.5}
        every={1.6}
        until={until}
        length={1}
        grow={0.03}
        className="-inset-x-2 inset-y-0.5 rounded-lg border-2 border-sky-400"
      />
    )}
    <span
      className={cn(
        "grid size-6.5 shrink-0 place-items-center rounded-full text-xs font-semibold",
        state === "done" && "bg-[#22c55e] text-white",
        state === "next" && "border-2 border-sky-500 text-sky-600",
        state === "todo" && "border border-[#cfd8e1] text-[#6b7a8a]"
      )}
    >
      {state === "done" ? (
        <Check className="size-3.75" strokeWidth={3} />
      ) : (
        step.number
      )}
    </span>
    <span
      className={cn(
        "flex-1 truncate text-[15px]",
        state === "todo" ? "text-[#6b7a8a]" : "font-semibold text-brand-navy"
      )}
    >
      {step.label}
    </span>
    {state === "next" && (
      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11.5px] font-semibold text-sky-700">
        Next
      </span>
    )}
  </Reveal>
);

/** Step: open the collection procedure. The product page scrolls to the
 * green "How to collect" button, it's clicked, and the procedure opens with
 * the steps done so far ticked off and the next one pointed out. */
export const CollectScene = ({
  t,
  scene,
  step,
}: {
  t: SceneTime;
  scene: Scene;
  step: VideoStep;
}) => {
  const { host, steps } = useVideo();
  const page = usePageFade(t, scene);
  const scroll = useKeys(t, [
    [SCROLL_AT, 0],
    [SCROLL_END, -SCROLL_BY],
  ]);
  const button = useKeys(t, [
    [SCROLL_AT + 0.15, 0],
    [SCROLL_AT + 0.55, 1],
  ]);
  const hover = useKeys(t, [
    [HOVER_AT - 0.1, 0],
    [HOVER_AT + 0.1, 1],
  ]);
  const lift = useKeys(t, [
    [HOVER_AT - 0.1, 0],
    [HOVER_AT + 0.1, -2],
  ]);
  const press = useKeys(t, [
    [CLICK_AT - 0.05, 1],
    [CLICK_AT + 0.05, 0.95],
    [CLICK_AT + 0.22, 1],
  ]);
  const procedure = useKeys(
    t,
    [
      [PAGE_AT, PAGE.width],
      [PAGE_END, 0],
    ],
    easeOut
  );

  const current = step.number - 1;
  const rowHeight = Math.min(44, 300 / Math.max(1, steps.length));

  return (
    <BrowserFrame
      t={t}
      scene={scene}
      url={
        <UrlSwap
          t={t}
          at={PAGE_AT}
          from={`${host}/products/${TARGET.code}`}
          to={`${host}/how-to-collect`}
        />
      }
    >
      <motion.div className="absolute inset-0" style={{ opacity: page }}>
        <SiteBar />
        <motion.div className="absolute inset-0" style={{ y: scroll }}>
          <div
            className="absolute overflow-hidden rounded-xl bg-[#dfe9f1] shadow-[0_18px_40px_-24px_rgb(0_24_54/0.7)]"
            style={{
              left: PHOTO_BOX.x,
              top: PHOTO_BOX.y,
              width: PHOTO_BOX.width,
              height: PHOTO_BOX.height,
            }}
          >
            <ProductPhoto />
          </div>
          <div
            className="absolute"
            style={{ left: DETAIL.x, top: HEADING_TOP.breadcrumb }}
          >
            <Breadcrumb />
          </div>
          <div
            className="absolute"
            style={{
              left: DETAIL.x,
              top: HEADING_TOP.title,
              width: DETAIL.width,
            }}
          >
            <ProductTitle />
          </div>
          <div
            className="absolute"
            style={{ left: DETAIL.x, top: HEADING_TOP.chip }}
          >
            <ChartChip />
          </div>
          {TARGET_SPECS.map((spec, index) => (
            <div
              key={spec.label}
              className="absolute"
              style={{
                left: DETAIL.x,
                top: specTop(index),
                width: DETAIL.width,
              }}
            >
              <SpecRow label={spec.label} value={spec.value} />
            </div>
          ))}
          <motion.div
            className="absolute flex items-center justify-center overflow-hidden rounded-lg bg-[#22c55e] text-base font-semibold text-white shadow-[0_12px_22px_-10px_rgb(34_197_94/0.8)]"
            style={{
              left: BUTTON.x,
              top: BUTTON.y,
              width: BUTTON.width,
              height: BUTTON.height,
              opacity: button,
              y: lift,
              scale: press,
            }}
          >
            <motion.span
              className="absolute inset-0 bg-black/12"
              style={{ opacity: hover }}
            />
            <span className="relative">How to collect</span>
          </motion.div>
        </motion.div>

        {/* The How to Collect page slides over the product page. */}
        <motion.div
          className="absolute inset-0 z-30 bg-white"
          style={{ x: procedure }}
        >
          <SiteBar />
          <div
            className="absolute inset-x-0 top-12.5 h-26 bg-brand-navy px-6 pt-4"
            style={BAND_STYLE}
          >
            <p className="text-[11px] text-white/60">Home › How to Collect</p>
            <p className="mt-1.5 text-2xl font-bold text-white">
              How to <span className="text-sky-300">Collect</span>
            </p>
            <p className="mt-1 text-xs text-white/70">
              From the catalogue to your door, step by step.
            </p>
          </div>
          <div className="absolute inset-x-6 top-43">
            {steps.map((item, index) => (
              <ProcedureRow
                key={item.id}
                t={t}
                at={LIST_AT + index * LIST_GAP}
                step={item}
                height={rowHeight}
                until={scene.duration - 0.8}
                state={
                  index <= current
                    ? "done"
                    : index === current + 1
                      ? "next"
                      : "todo"
                }
              />
            ))}
          </div>
        </motion.div>
      </motion.div>

      <Cursor
        t={t}
        hideAt={PAGE_AT + 0.3}
        path={[
          [0, LAST_SPEC_POINT.x, LAST_SPEC_POINT.y],
          [SCROLL_END, LAST_SPEC_POINT.x, LAST_SPEC_POINT.y],
          [HOVER_AT, BUTTON_POINT.x, BUTTON_POINT.y],
        ]}
        clicks={[{ at: CLICK_AT, ...BUTTON_POINT }]}
      />
    </BrowserFrame>
  );
};
