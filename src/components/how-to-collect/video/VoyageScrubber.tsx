"use client";

import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { Anchor, Ship } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/src/lib/utils";
import {
  formatTime,
  sceneIndexAt,
  type Scene,
  type Timeline,
} from "./timeline";
import type { VideoClock } from "./useVideoClock";

const sceneName = (scene: Scene) =>
  scene.step
    ? `Step ${scene.step.number}: ${scene.step.label}`
    : scene.kind === "intro"
      ? "Introduction"
      : "End";

const valueText = (timeline: Timeline, seconds: number) =>
  `${formatTime(seconds)} of ${formatTime(timeline.total)}, ${sceneName(
    timeline.scenes[sceneIndexAt(timeline, seconds)]
  )}`;

interface VoyageScrubberProps {
  timeline: Timeline;
  clock: VideoClock;
  sceneIndex: number;
}

/**
 * The seek bar, drawn as a voyage: a dashed track sailed by a ship, with a
 * numbered buoy where each step begins. Click or drag anywhere to seek; with
 * the keyboard, arrows move five seconds, Page Up/Down a whole step.
 */
export const VoyageScrubber = ({
  timeline,
  clock,
  sceneIndex,
}: VoyageScrubberProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ resume: boolean } | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const { total, scenes } = timeline;
  const progress = useTransform(clock.time, (v) => `${(v / total) * 100}%`);

  // The slider's value changes every frame; write it to the DOM directly,
  // once a second, rather than re-render for it.
  useMotionValueEvent(clock.time, "change", (latest) => {
    const track = trackRef.current;
    if (!track) return;
    const now = String(Math.round(latest));
    if (track.getAttribute("aria-valuenow") === now) return;
    track.setAttribute("aria-valuenow", now);
    track.setAttribute("aria-valuetext", valueText(timeline, latest));
  });

  const fractionAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { resume: clock.playing };
    clock.pause();
    clock.seek(fractionAt(event.clientX) * total);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const fraction = fractionAt(event.clientX);
    setHover(fraction);
    if (dragRef.current) clock.seek(fraction * total);
  };

  const endDrag = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.resume && clock.time.get() < total) clock.play();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const now = clock.time.get();
    const index = sceneIndexAt(timeline, now);
    const current = scenes[index];
    let next: number | null = null;
    switch (event.key) {
      case "ArrowRight":
        next = now + 5;
        break;
      case "ArrowLeft":
        next = now - 5;
        break;
      case "ArrowUp":
      case "PageUp":
        next = scenes[index + 1]?.start ?? total;
        break;
      case "ArrowDown":
      case "PageDown":
        next =
          now - current.start > 1.5
            ? current.start
            : (scenes[index - 1]?.start ?? 0);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = total;
        break;
    }
    if (next === null) return;
    event.preventDefault();
    event.stopPropagation();
    clock.seek(next);
  };

  const hovered =
    hover === null ? null : scenes[sceneIndexAt(timeline, hover * total)];

  return (
    <div className="relative mx-3 h-10">
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Video position"
        aria-valuemin={0}
        aria-valuemax={Math.round(total)}
        aria-valuenow={0}
        aria-valuetext={valueText(timeline, 0)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKeyDown}
        className="absolute inset-0 cursor-pointer touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        <span className="absolute inset-x-0 top-1/2 -mt-px border-t-2 border-dashed border-sky-200/30" />
        <motion.span
          className="absolute left-0 top-1/2 -mt-px h-0.5 rounded-full bg-sky-300"
          style={{ width: progress }}
        />
        {scenes.map(
          (scene) =>
            scene.step && (
              <span
                key={scene.id}
                className={cn(
                  "absolute top-1/2 grid size-5.5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[10px] font-semibold tabular-nums transition-colors",
                  scene.index < sceneIndex && "bg-sky-300 text-brand-navy",
                  scene.index === sceneIndex &&
                    "bg-brand-navy text-white ring-2 ring-sky-300",
                  scene.index > sceneIndex &&
                    "bg-[#00122b] text-white/70 ring-1 ring-sky-200/40"
                )}
                style={{ left: `${(scene.start / total) * 100}%` }}
              >
                {scene.step.number}
              </span>
            )
        )}
        <Anchor className="absolute right-0 top-1/2 size-3.5 -translate-y-1/2 translate-x-1/2 text-white/50" />
        <motion.span
          className="absolute top-1/2 z-10 grid size-6.5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-navy shadow-md"
          style={{ left: progress }}
        >
          <Ship className="size-3.5" />
        </motion.span>
      </div>

      {hover !== null && hovered && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-full z-20 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs font-medium text-brand-navy shadow-lg"
          style={{ left: `${Math.min(0.88, Math.max(0.12, hover)) * 100}%` }}
        >
          {sceneName(hovered)}{" "}
          <span className="tabular-nums text-[#6b7a8a]">
            {formatTime(hover * total)}
          </span>
        </span>
      )}
    </div>
  );
};
