"use client";

import {
  easeInOut,
  easeOut,
  motion,
  useTransform,
  type EasingFunction,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";

/**
 * Everything in the video is a pure function of one clock, so pausing freezes
 * every frame and scrubbing lands on exactly the frame that plays there.
 * Scenes get their own clock `t` (seconds since the scene began) and describe
 * motion as keyframes on it instead of firing animations.
 */
export type SceneTime = MotionValue<number>;

/** [seconds into the scene, value]. */
export type Key = readonly [at: number, value: number];

/** A number that follows `keys` as the clock runs: eased between keys, held
 * before the first and after the last. Key times must strictly increase. */
export const useKeys = (
  t: SceneTime,
  keys: readonly Key[],
  ease: EasingFunction = easeInOut
) =>
  useTransform(
    t,
    keys.map((key) => key[0]),
    keys.map((key) => key[1]),
    { ease, clamp: true }
  );

/** Opacity keys for something that fades in at `at` and, given `until`,
 * back out from then. */
export const shownKeys = (at: number, until?: number, fade = 0.35): Key[] =>
  until === undefined
    ? [
        [at, 0],
        [at + fade, 1],
      ]
    : [
        [at, 0],
        [at + fade, 1],
        [until, 1],
        [until + fade, 0],
      ];

/** Keys for a value that rests at `rest` all scene, coming in from `enter`
 * at the start and/or leaving for `exit` at the end when those are given. */
export const edgeKeys = (
  duration: number,
  rest: number,
  enter?: number,
  exit?: number
): Key[] => [
  ...(enter === undefined
    ? [[0, rest] as const]
    : [[0, enter] as const, [0.6, rest] as const]),
  ...(exit === undefined
    ? [[duration, rest] as const]
    : [[duration - 0.5, rest] as const, [duration - 0.08, exit] as const]),
];

/** `text` typed out from `at`, one character every `perChar` seconds. */
export const useTyped = (
  t: SceneTime,
  text: string,
  at: number,
  perChar = 0.08
) =>
  useTransform(t, (v) =>
    v < at
      ? ""
      : text.slice(0, Math.min(text.length, Math.floor((v - at) / perChar) + 1))
  );

/** A text caret: hidden before `from`, solid until `steadyUntil` (while
 * typing), then blinking. */
export const useCaret = (t: SceneTime, from: number, steadyUntil = from) =>
  useTransform(t, (v): number => {
    if (v < from) return 0;
    if (v < steadyUntil) return 1;
    return Math.floor((v - steadyUntil) * 2) % 2 === 0 ? 1 : 0;
  });

/** Where a repeating ping is in its swell: 0–1 while one is running, -1
 * between them. */
const pingPhase = (
  v: number,
  at: number,
  every: number | undefined,
  until: number | undefined,
  length: number
) => {
  if (v < at) return -1;
  const since = every ? (v - at) % every : v - at;
  if (until !== undefined && v - since > until) return -1;
  return since <= length ? since / length : -1;
};

interface PingProps {
  t: SceneTime;
  at: number;
  /** Repeat every this many seconds… */
  every?: number;
  /** …until the scene clock passes this. */
  until?: number;
  /** Seconds one swell takes. */
  length?: number;
  /** How far the ring grows, as a scale. */
  grow?: number;
  className?: string;
  style?: CSSProperties;
}

/** A ring that swells out and fades, like a sonar return: draws the eye to
 * whatever it sits on. Size and shape come from `className`. */
export const Ping = ({
  t,
  at,
  every,
  until,
  length = 0.9,
  grow = 0.6,
  className,
  style,
}: PingProps) => {
  const scale = useTransform(t, (v) => {
    const phase = pingPhase(v, at, every, until, length);
    return phase < 0 ? 1 : 1 + easeOut(phase) * grow;
  });
  const opacity = useTransform(t, (v) => {
    const phase = pingPhase(v, at, every, until, length);
    return phase < 0 ? 0 : 0.85 * (1 - phase);
  });
  return (
    <motion.span
      aria-hidden
      className={cn("pointer-events-none absolute", className)}
      style={{ ...style, scale, opacity }}
    />
  );
};

interface RevealProps {
  t: SceneTime;
  at: number;
  /** Seconds the entrance takes. */
  dur?: number;
  /** Where it comes from, in px. */
  x?: number;
  y?: number;
  /** Scale it grows from. */
  from?: number;
  /** Fades back out from here. */
  until?: number;
  className?: string;
  style?: MotionStyle;
  children?: ReactNode;
}

/** A block that fades and slides into place at `at`. */
export const Reveal = ({
  t,
  at,
  dur = 0.4,
  x = 0,
  y = 14,
  from = 1,
  until,
  className,
  style,
  children,
}: RevealProps) => {
  const opacity = useKeys(t, shownKeys(at, until, Math.min(dur, 0.35)));
  const offsetX = useKeys(
    t,
    [
      [at, x],
      [at + dur, 0],
    ],
    easeOut
  );
  const offsetY = useKeys(
    t,
    [
      [at, y],
      [at + dur, 0],
    ],
    easeOut
  );
  const scale = useKeys(
    t,
    [
      [at, from],
      [at + dur, 1],
    ],
    easeOut
  );
  return (
    <motion.div
      className={className}
      style={{ ...style, opacity, x: offsetX, y: offsetY, scale }}
    >
      {children}
    </motion.div>
  );
};

const Word = ({
  t,
  at,
  children,
}: {
  t: SceneTime;
  at: number;
  children: string;
}) => {
  const opacity = useKeys(t, [
    [at, 0],
    [at + 0.35, 1],
  ]);
  const y = useKeys(
    t,
    [
      [at, 20],
      [at + 0.5, 0],
    ],
    easeOut
  );
  return (
    <motion.span className="inline-block" style={{ opacity, y }}>
      {children}
    </motion.span>
  );
};

/** `text` rising in word by word from `at`, over at most `span` seconds. */
export const Words = ({
  t,
  at,
  text,
  span = 0.6,
}: {
  t: SceneTime;
  at: number;
  text: string;
  span?: number;
}) => {
  const words = text.split(/\s+/).filter(Boolean);
  const gap = Math.min(0.07, span / Math.max(1, words.length));
  return (
    <>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <Word t={t} at={at + index * gap}>
            {word}
          </Word>
          {index < words.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
};

/** Fades a whole scene out over its last moments, so it leaves before the
 * next one comes in. */
export const useSceneExit = (t: SceneTime, duration: number, enabled = true) =>
  useKeys(
    t,
    enabled
      ? [
          [duration - 0.5, 1],
          [duration - 0.08, 0],
        ]
      : [
          [0, 1],
          [duration, 1],
        ]
  );
