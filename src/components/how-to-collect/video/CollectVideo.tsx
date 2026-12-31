"use client";

import { AnimatePresence, motion, useTransform } from "framer-motion";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { PageHeroBackdrop } from "@/src/components/shared/PageHero";
import { cn } from "@/src/lib/utils";
import { PRELOAD } from "./assets";
import { VideoContext } from "./context";
import { SceneHost, type StageMode } from "./SceneHost";
import { countSteps, formatTime, type Scene, type Timeline } from "./timeline";
import { useSceneIndex, type VideoClock } from "./useVideoClock";
import { VoyageScrubber } from "./VoyageScrubber";

/** The frame is designed at this size and scaled to fit the player. */
const DESIGN = { width: 1280, height: 720 } as const;

/** Below this player width the step's words would be too small beside the
 * animation, so they move under the video instead. */
const SPLIT_MIN_WIDTH = 768;

const RATES = [1, 0.75, 1.25];

const noSubscribe = () => () => {};
const useHost = () =>
  useSyncExternalStore(
    noSubscribe,
    () => window.location.host,
    () => ""
  );
const useCanFullscreen = () =>
  useSyncExternalStore(
    noSubscribe,
    () => !!document.fullscreenEnabled,
    () => false
  );

const ControlButton = ({
  label,
  onClick,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className={cn(
      "grid size-10 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300",
      className
    )}
  >
    {children}
  </button>
);

/** The words for the scene on screen: under the video on a narrow player,
 * and read out to screen readers on any player. */
const Caption = ({
  scene,
  count,
  withLinks,
}: {
  scene: Scene;
  count: number;
  withLinks: boolean;
}) => {
  if (scene.step) {
    const { step } = scene;
    return (
      <>
        <div className="flex items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-sky-300 text-sm font-semibold tabular-nums">
            {step.number}
          </span>
          <p className="min-w-0 text-sm font-semibold text-sky-200">
            {step.label}{" "}
            <span className="font-normal text-white/50">
              Step {step.number} of {count}
            </span>
          </p>
        </div>
        <p className="mt-2 text-base font-semibold leading-snug">
          {step.title}
        </p>
        {step.description && (
          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-white/70">
            {step.description}
          </p>
        )}
      </>
    );
  }
  if (scene.kind === "intro") {
    return (
      <>
        <p className="text-base font-semibold">
          How to collect a nautical chart
        </p>
        <p className="mt-1 text-sm text-white/70">
          {countSteps(count)}, from the catalogue to your door.
        </p>
      </>
    );
  }
  return (
    <>
      <p className="text-base font-semibold">That’s the whole process.</p>
      <p className="mt-1 text-sm text-white/70">
        Find your chart in the catalogue to get started.
        {withLinks && (
          <>
            {" "}
            <Link
              href="/products"
              className="font-semibold text-sky-300 underline underline-offset-2"
            >
              Browse charts
            </Link>
          </>
        )}
      </p>
    </>
  );
};

interface CollectVideoProps {
  timeline: Timeline;
  clock: VideoClock;
}

/**
 * The How to Collect explainer, played like a video: a 16:9 frame with
 * play/pause, previous and next step, a seek bar, speed and full screen.
 * It is drawn live from the published steps rather than recorded, so it stays
 * sharp at any size and follows the CMS when the steps change.
 *
 * Keys, with focus anywhere in the player: Space or K play/pause, ← →
 * previous/next step, F full screen.
 */
export const CollectVideo = ({ timeline, clock }: CollectVideoProps) => {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const host = useHost();
  const canFullscreen = useCanFullscreen();
  const sceneIndex = useSceneIndex(clock.time, timeline);
  const scene = timeline.scenes[sceneIndex];
  const count = timeline.steps.length;
  const mode: StageMode = stageWidth >= SPLIT_MIN_WIDTH ? "split" : "full";
  const elapsed = useTransform(clock.time, (v) => formatTime(v));
  const { seek, play } = clock;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) =>
      setStageWidth(entry.contentRect.width)
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Warm the cache, so the charts are there when their scenes start.
  useEffect(() => {
    PRELOAD.forEach((src) => {
      const image = new window.Image();
      image.src = src;
    });
  }, []);

  // Play when the player comes into view; pause when it's scrolled away and
  // carry on when it's back — unless the viewer paused it themselves.
  const clockRef = useRef(clock);
  useEffect(() => {
    clockRef.current = clock;
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let started = false;
    let autoPaused = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const current = clockRef.current;
        if (entry.intersectionRatio >= 0.55) {
          if (!started) {
            started = true;
            current.play();
          } else if (autoPaused) {
            autoPaused = false;
            current.play();
          }
        } else if (entry.intersectionRatio < 0.2 && current.playing) {
          autoPaused = true;
          current.pause();
        }
      },
      { threshold: [0, 0.2, 0.55] }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  /** Previous goes back to the start of this scene first, like a music
   * player; pressed again near the start, it goes to the one before. */
  const goTo = useCallback(
    (direction: 1 | -1) => {
      const current = timeline.scenes[sceneIndex];
      if (direction === -1 && clock.time.get() - current.start > 1.5) {
        seek(current.start);
        return;
      }
      const target = timeline.scenes[sceneIndex + direction];
      if (target) seek(target.start);
      else seek(direction === 1 ? timeline.total : 0);
    },
    [clock.time, sceneIndex, seek, timeline]
  );

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen();
  }, []);

  const replay = useCallback(() => {
    seek(0);
    play();
  }, [seek, play]);

  const context = useMemo(
    () => ({ steps: timeline.steps, host, replay }),
    [timeline.steps, host, replay]
  );

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    const onControl = target.closest("button, a") !== null;
    switch (event.key) {
      case " ":
      case "k":
      case "K":
        // A focused button already answers Space with a click.
        if (event.key === " " && onControl) return;
        event.preventDefault();
        clock.toggle();
        break;
      case "ArrowRight":
        event.preventDefault();
        goTo(1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        goTo(-1);
        break;
      case "f":
      case "F":
        if (canFullscreen) toggleFullscreen();
        break;
    }
  };

  const playLabel = clock.playing
    ? "Pause"
    : clock.ended
      ? "Watch again"
      : "Play";
  const nextRate = RATES[(RATES.indexOf(clock.rate) + 1) % RATES.length];

  return (
    <VideoContext.Provider value={context}>
      <figure
        ref={rootRef}
        onKeyDown={onKeyDown}
        className={cn(
          "overflow-hidden rounded-2xl bg-[#00122b] text-white wrap-anywhere shadow-[0_40px_100px_-40px_rgb(0_24_54/0.75)] ring-1 ring-white/10",
          fullscreen &&
            "flex size-full flex-col justify-center rounded-none bg-black"
        )}
      >
        <figcaption className="sr-only">
          Animated guide to collecting a nautical chart, in{" "}
          {countSteps(count).toLowerCase()}. The same steps are written out
          below the video.
        </figcaption>

        <div
          ref={stageRef}
          tabIndex={-1}
          onClick={clock.toggle}
          className="relative aspect-video w-full shrink-0 cursor-pointer overflow-hidden bg-brand-navy outline-none"
          style={
            fullscreen
              ? {
                  width: "min(100vw, calc((100dvh - 4.5rem) * 16 / 9))",
                  marginInline: "auto",
                }
              : undefined
          }
        >
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{
              width: DESIGN.width,
              height: DESIGN.height,
              transform: `scale(${stageWidth / DESIGN.width})`,
              visibility: stageWidth ? "visible" : "hidden",
            }}
          >
            <PageHeroBackdrop compass={false} />
            <SceneHost
              key={scene.id}
              scene={scene}
              time={clock.time}
              count={count}
              mode={mode}
            />
          </div>

          {/* Only before it first plays: once it's going, a paused frame is
              left clear to read, and the bar below has the play button. */}
          {!clock.started && (
            <button
              type="button"
              aria-label="Play video"
              onClick={(event) => {
                event.stopPropagation();
                play();
              }}
              className="absolute inset-0 m-auto grid size-16 cursor-pointer place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 sm:size-20"
            >
              <Play className="ml-1 size-7 sm:size-9" fill="currentColor" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-1 px-2 pb-2 pt-1 sm:flex-nowrap sm:gap-x-2 sm:px-3 sm:py-2">
          <div className="order-1 w-full sm:order-2 sm:w-auto sm:min-w-0 sm:flex-1">
            <VoyageScrubber
              timeline={timeline}
              clock={clock}
              sceneIndex={sceneIndex}
            />
          </div>
          <div className="order-2 flex items-center sm:order-1">
            <ControlButton label="Previous step" onClick={() => goTo(-1)}>
              <SkipBack className="size-4.5" fill="currentColor" />
            </ControlButton>
            <ControlButton
              label={playLabel}
              onClick={clock.toggle}
              className="size-11 bg-white/10"
            >
              {clock.playing ? (
                <Pause className="size-5" fill="currentColor" />
              ) : clock.ended ? (
                <RotateCcw className="size-5" />
              ) : (
                <Play className="ml-0.5 size-5" fill="currentColor" />
              )}
            </ControlButton>
            <ControlButton label="Next step" onClick={() => goTo(1)}>
              <SkipForward className="size-4.5" fill="currentColor" />
            </ControlButton>
          </div>
          <div className="order-3 ml-auto flex items-center gap-1">
            <span className="px-1.5 text-sm tabular-nums text-white/70">
              <motion.span>{elapsed}</motion.span> /{" "}
              {formatTime(timeline.total)}
            </span>
            <button
              type="button"
              onClick={() => clock.setRate(nextRate)}
              aria-label={`Playback speed ${clock.rate}×. Change to ${nextRate}×`}
              title="Playback speed"
              className="h-8 min-w-12 cursor-pointer rounded-full px-2 text-sm font-semibold tabular-nums text-white/80 ring-1 ring-white/20 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              {clock.rate}×
            </button>
            {canFullscreen && (
              <ControlButton
                label={fullscreen ? "Exit full screen" : "Full screen"}
                onClick={toggleFullscreen}
              >
                {fullscreen ? (
                  <Minimize className="size-4.5" />
                ) : (
                  <Maximize className="size-4.5" />
                )}
              </ControlButton>
            )}
          </div>
        </div>

        <div
          aria-live="polite"
          className={cn(
            mode === "full"
              ? "border-t border-white/10 px-4 py-4 sm:px-5"
              : "sr-only"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              <Caption
                scene={scene}
                count={count}
                withLinks={mode === "full"}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </figure>
    </VideoContext.Provider>
  );
};
