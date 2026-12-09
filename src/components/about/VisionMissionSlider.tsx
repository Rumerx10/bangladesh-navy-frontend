"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Compass, Eye, Pause, Play, type LucideIcon } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import {
  LighthouseScene,
  SurveyShipScene,
} from "@/src/components/about/VisionMissionScenes";
import { IMissionVision } from "@/src/components/mission-vision/types";
import { DEFAULT_MISSION_VISION } from "@/src/components/mission-vision/useMissionVision";
import Container from "@/src/components/shared/Container";
import { cn } from "@/src/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const SERIF = "[font-family:var(--font-source-serif),Georgia,serif]";

/** How long a slide stays before the next flies in, and the flight. */
const HOLD_MS = 7000;
const FLIGHT_S = 0.95;

/** The words change in two steps that fill the flight between them: the
 *  old ones leave upwards, then the new ones rise in. One after the other,
 *  so the two statements never cross. */
const WORDS_OUT_S = 0.35;
const WORDS_IN_S = 0.6;

/** With more slides than this, a card joining the queue slides in at its
 *  end; with this few it fades in where it stands, growing from small as the
 *  card that left grows to the full screen, as one or two cards sliding in
 *  from nowhere look like a stray movement. */
const FADE_IN_UP_TO = 3;
const FADE_IN_FROM_SCALE = 0.4;

/** Vision or mission, as a slide. */
interface Principle {
  /** "01", "02" */
  index: string;
  /** One word: Vision, Mission */
  kicker: string;
  /** As edited in the admin, e.g. "Our Vision" */
  title: string;
  /** A short line under the statement */
  tag: string;
  /** The statement itself, from the admin */
  text: string;
  icon: LucideIcon;
  /** Its animated picture: a lighthouse for the vision, a survey ship for
   *  the mission */
  Scene: ComponentType<{ className?: string }>;
}

const toPrinciples = (record: IMissionVision): Principle[] => [
  {
    index: "01",
    kicker: "Vision",
    title: record.visionTitleEn,
    tag: "Where we are heading",
    text: record.visionDescriptionEn,
    icon: Eye,
    Scene: LighthouseScene,
  },
  {
    index: "02",
    kicker: "Mission",
    title: record.missionTitleEn,
    tag: "What we do every day",
    text: record.missionDescriptionEn,
    icon: Compass,
    Scene: SurveyShipScene,
  },
];

/** A box in percentages of the stage, so it holds through a resize. */
type Box = { left: string; top: string; width: string; height: string };
const FULL: Box = { left: "0%", top: "0%", width: "100%", height: "100%" };

/** A picture on the stage: the one on show, or one flying in over it from
 *  its card (`from`). */
interface Layer {
  key: number;
  index: number;
  from?: Box;
}

/** A card waiting at the bottom right. */
interface Card {
  key: number;
  index: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Washes the picture behind the words (from the left) and the cards (from
 *  the foot) by night. By day there is none: the picture keeps the colours
 *  it has on its card, and the words carry their own glow instead. */
const SCRIM =
  "dark:bg-[linear-gradient(90deg,rgb(3_16_33/0.92)_0%,rgb(3_16_33/0.62)_40%,rgb(3_16_33/0.12)_75%),linear-gradient(0deg,rgb(3_16_33/0.65),transparent_40%)]";

/** A soft light halo round the words by day, so they read over the sea as
 *  well as the sky. */
const GLOW =
  "[text-shadow:0_0_1px_rgb(255_255_255/0.7),0_0_10px_rgb(255_255_255/0.5)] dark:[text-shadow:none]";

const LayerView = ({
  layer,
  principle,
  onLanded,
}: {
  layer: Layer;
  principle: Principle;
  onLanded: (layer: Layer) => void;
}) => {
  const { Scene } = principle;
  return (
    <motion.div
      initial={layer.from ? { ...layer.from, borderRadius: 16 } : false}
      animate={{ ...FULL, borderRadius: 0 }}
      transition={{ duration: FLIGHT_S, ease: EASE }}
      onAnimationComplete={() => {
        if (layer.from) onLanded(layer);
      }}
      className="absolute overflow-hidden"
    >
      <Scene className="absolute inset-0 h-full w-full" />
      {/* None on the card; full once it has landed */}
      <motion.span
        initial={layer.from ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: FLIGHT_S, ease: EASE }}
        className={cn("absolute inset-0", SCRIM)}
      />
    </motion.div>
  );
};

const SlideText = ({ principle }: { principle: Principle }) => {
  const { icon: Icon } = principle;
  return (
    <>
      <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-sky-800 uppercase dark:text-sky-300">
        <Icon aria-hidden className="size-4" />
        {principle.index} · {principle.kicker}
      </p>
      <h2
        className={cn(
          "mt-4 text-4xl leading-[1.05] font-bold sm:text-5xl lg:text-6xl",
          SERIF
        )}
      >
        {principle.title}
      </h2>
      <p
        className={cn(
          "mt-5 text-lg leading-relaxed text-brand-navy sm:text-xl lg:text-2xl dark:text-white/85",
          SERIF
        )}
      >
        {principle.text}
      </p>
      <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-brand-navy uppercase dark:font-medium dark:text-white/55">
        {principle.tag}
      </p>
    </>
  );
};

/** Holds the words' place while the record loads. */
const SlideTextSkeleton = () => (
  <div aria-hidden className="animate-pulse">
    <div className="h-3 w-28 rounded bg-brand-navy/15 dark:bg-white/20" />
    <div className="mt-5 h-11 w-72 max-w-full rounded bg-brand-navy/15 sm:h-14 dark:bg-white/20" />
    <div className="mt-6 space-y-3">
      <div className="h-4 w-full rounded bg-brand-navy/10 dark:bg-white/15" />
      <div className="h-4 w-11/12 rounded bg-brand-navy/10 dark:bg-white/15" />
      <div className="h-4 w-2/3 rounded bg-brand-navy/10 dark:bg-white/15" />
    </div>
  </div>
);

interface VisionMissionSliderProps {
  /** The page's copy from the admin (the defaults until it loads). */
  record: IMissionVision;
  /** The record is on its way: the words wait as placeholders and the
   *  slides hold still. */
  loading: boolean;
}

/**
 * Vision and mission filling the screen under the header (navbar and notice
 * strip), the page heading over the top. One statement's scene is the
 * background; the other waits as a card at the bottom right. Every few
 * seconds (or on a click) the card flies in to become the background, the
 * picture it covers queues up again as the card, and the words on the left
 * slide up to the new statement.
 */
const VisionMissionSlider = ({ record, loading }: VisionMissionSliderProps) => {
  const principles = useMemo(() => toPrinciples(record), [record]);
  const count = principles.length;
  const subtitle =
    record.subTitleEn?.trim() || DEFAULT_MISSION_VISION.subTitleEn || "";

  const [layers, setLayers] = useState<Layer[]>([{ key: 0, index: 0 }]);
  const [cards, setCards] = useState<Card[]>(() =>
    Array.from({ length: count - 1 }, (_, position) => ({
      key: position + 1,
      index: position + 1,
    }))
  );
  const [shown, setShown] = useState(0);
  // Bumped on every turn: restarts the wait and the progress bar
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const keys = useRef(count);
  const stage = useRef<HTMLDivElement>(null);
  const cardEls = useRef(new Map<number, HTMLElement>());
  const flying = layers.length > 1;
  const slideIn = count > FADE_IN_UP_TO;

  /** The first card flies in over the picture on show; the words change
   *  with it, and the picture it is covering joins the queue at the end at
   *  the same time, so the slides go round. */
  const advance = () => {
    setTurn((value) => value + 1);
    if (flying || loading) return;
    const first = cards[0];
    const beneath = layers[0];
    const box = stage.current?.getBoundingClientRect();
    const card = first && cardEls.current.get(first.key);
    if (!first || !box || !card) return;
    const rect = card.getBoundingClientRect();
    const percent = (value: number, of: number) => `${(value / of) * 100}%`;
    keys.current += 1;
    const layer: Layer = {
      key: keys.current,
      index: first.index,
      from: {
        left: percent(rect.left - box.left, box.width),
        top: percent(rect.top - box.top, box.height),
        width: percent(rect.width, box.width),
        height: percent(rect.height, box.height),
      },
    };
    keys.current += 1;
    const requeued: Card = { key: keys.current, index: beneath.index };
    setLayers((current) => [...current, layer]);
    setCards((current) => [...current.slice(1), requeued]);
    setShown(first.index);
  };

  /** It covers the stage: the picture beneath goes. */
  const landed = (layer: Layer) => {
    setLayers([{ key: layer.key, index: layer.index }]);
  };

  // The timer calls the latest `advance`
  const advanceRef = useRef(advance);
  useLayoutEffect(() => {
    advanceRef.current = advance;
  });
  useEffect(() => {
    if (paused || loading) return;
    const timer = window.setTimeout(() => advanceRef.current(), HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [turn, paused, loading]);

  return (
    // Starts under the fixed header (cancelling its desktop spacer) and pads
    // itself clear of it; the stage takes the rest of the screen
    <section className="relative pt-(--site-header-h,8.75rem) lg:-mt-10">
      <div
        ref={stage}
        className="relative isolate h-[calc(100svh-var(--site-header-h,8.75rem))] min-h-112 overflow-hidden bg-[#e4f4fc] text-brand-navy dark:bg-[#031021] dark:text-white"
      >
        {layers.map((layer) => (
          <LayerView
            key={layer.key}
            layer={layer}
            principle={principles[layer.index]}
            onLanded={landed}
          />
        ))}

        {/* The page heading, over the top of the picture: straight on the
            sky by day, on a fade by night */}
        <div
          className={cn(
            "absolute inset-x-0 top-0 z-10 px-4 pt-6 pb-20 text-center sm:pt-10 dark:bg-linear-to-b dark:from-[#031021]/85 dark:to-transparent",
            GLOW
          )}
        >
          <p className="text-xs font-semibold tracking-[0.25em] text-sky-800 uppercase dark:text-sky-300">
            About BNHOC
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {record.titleEn}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm text-brand-navy/85 sm:text-base dark:text-white/70">
              {subtitle}
            </p>
          )}
        </div>

        {/* The words for the picture on show, sliding up with each turn:
            the old ones go before the new ones come */}
        <div className="absolute inset-0 z-10 flex items-center pt-28 sm:pt-32">
          <Container className="w-full pb-40 sm:pb-24">
            <div className={cn("relative max-w-xl", GLOW)}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={loading ? "loading" : shown}
                  initial={{ opacity: 0, y: 48 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: WORDS_IN_S, ease: EASE },
                  }}
                  exit={{
                    opacity: 0,
                    y: -48,
                    transition: { duration: WORDS_OUT_S, ease: [0.4, 0, 1, 1] },
                  }}
                >
                  {loading ? (
                    <SlideTextSkeleton />
                  ) : (
                    <SlideText principle={principles[shown]} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </Container>
        </div>

        {/* The queue, bottom right */}
        <div className="absolute inset-x-0 bottom-6 z-10 sm:bottom-10">
          <Container className="flex justify-end">
            {/* As wide as the cards: the timeline and the pause button sit
                under them edge to edge. The card that flew is replaced in
                the same moment, so the width holds through a turn. */}
            <div className="flex flex-col gap-3">
              <div className="flex items-end justify-end gap-3 sm:gap-4">
                <AnimatePresence mode="popLayout" initial={false}>
                  {cards.map((card, position) => {
                    const principle = principles[card.index];
                    const { Scene } = principle;
                    return (
                      <motion.button
                        key={card.key}
                        type="button"
                        layout
                        ref={(element) => {
                          if (element) cardEls.current.set(card.key, element);
                          else cardEls.current.delete(card.key);
                        }}
                        initial={
                          slideIn
                            ? { opacity: 0, x: 90 }
                            : { opacity: 0, scale: FADE_IN_FROM_SCALE }
                        }
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0 } }}
                        transition={{
                          duration: slideIn ? 0.7 : FLIGHT_S,
                          ease: EASE,
                        }}
                        onClick={() => advanceRef.current()}
                        aria-label={`Show ${principle.title}`}
                        className="group relative h-36 w-28 shrink-0 cursor-pointer overflow-hidden rounded-2xl text-left shadow-[0_24px_48px_-18px_rgb(0_0_0/0.85)] ring-2 ring-white/70 sm:h-52 sm:w-40"
                      >
                        <Scene className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" />
                        {/* The shade reaches well above the label, so it
                            reads over the white of the lighthouse too */}
                        <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/65 to-transparent px-2.5 pt-12 pb-2.5 sm:px-3 sm:pb-3">
                          <span className="block text-[10px] font-semibold tracking-[0.2em] text-sky-300 uppercase">
                            {position === 0 ? "Up next" : principle.index}
                          </span>
                          <span className="block text-sm font-semibold text-white">
                            {principle.kicker}
                          </span>
                        </span>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
              {/* Light in both themes, like the card labels: by day it
                  stands on the sea at the foot of the picture */}
              <div className="flex items-center gap-2 text-xs font-semibold text-white/90 tabular-nums [text-shadow:0_1px_3px_rgb(0_0_0/0.45)] sm:gap-3">
                <span>{pad(shown + 1)}</span>
                <span className="relative h-0.5 min-w-4 flex-1 overflow-hidden rounded-full bg-white/30">
                  {!paused && !loading && (
                    <motion.span
                      key={turn}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: HOLD_MS / 1000, ease: "linear" }}
                      className="absolute inset-0 origin-left rounded-full bg-sky-300"
                    />
                  )}
                </span>
                <span>{pad(count)}</span>
                <button
                  type="button"
                  onClick={() => setPaused((value) => !value)}
                  aria-label={paused ? "Play the slides" : "Pause the slides"}
                  className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-white/45 transition-colors hover:bg-white/15 sm:size-7"
                >
                  {paused ? (
                    <Play aria-hidden className="size-3" />
                  ) : (
                    <Pause aria-hidden className="size-3" />
                  )}
                </button>
              </div>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
};

export default VisionMissionSlider;
