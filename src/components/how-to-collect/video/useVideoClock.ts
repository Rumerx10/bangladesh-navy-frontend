"use client";

import {
  cancelFrame,
  frame,
  useMotionValue,
  useMotionValueEvent,
  type FrameData,
  type MotionValue,
} from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { sceneIndexAt, type Timeline } from "./timeline";

export interface VideoClock {
  /** Seconds into the video. Read it with motion hooks, not in render. */
  time: MotionValue<number>;
  total: number;
  playing: boolean;
  /** Has played at least once. */
  started: boolean;
  /** Reached the end card and stopped there. */
  ended: boolean;
  rate: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  setRate: (rate: number) => void;
}

/** Longest step the clock takes in one frame, so a tab that slept for a
 * minute resumes where it left off instead of jumping ahead. */
const MAX_FRAME_MS = 100;

/**
 * The video's playhead. Lives above the player so the written steps under it
 * can follow along and seek it too.
 */
export const useVideoClock = (total: number): VideoClock => {
  const time = useMotionValue(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    if (!playing) return;
    const tick = ({ delta }: FrameData) => {
      const next = time.get() + (Math.min(delta, MAX_FRAME_MS) / 1000) * rate;
      if (next >= total) {
        time.set(total);
        setPlaying(false);
        setEnded(true);
        return;
      }
      time.set(next);
    };
    frame.update(tick, true);
    return () => cancelFrame(tick);
  }, [playing, rate, total, time]);

  const play = useCallback(() => {
    if (total <= 0) return;
    if (time.get() >= total) time.set(0);
    setEnded(false);
    setStarted(true);
    setPlaying(true);
  }, [time, total]);

  const pause = useCallback(() => setPlaying(false), []);

  const seek = useCallback(
    (seconds: number) => {
      const next = Math.min(total, Math.max(0, seconds));
      time.set(next);
      setEnded(next >= total);
    },
    [time, total]
  );

  const toggle = useCallback(() => {
    if (playing) setPlaying(false);
    else play();
  }, [playing, play]);

  return useMemo(
    () => ({
      time,
      total,
      playing,
      started,
      ended,
      rate,
      play,
      pause,
      toggle,
      seek,
      setRate,
    }),
    [time, total, playing, started, ended, rate, play, pause, toggle, seek]
  );
};

/** The index of the scene under the playhead, as React state: it only changes
 * at scene boundaries, so it re-renders once per scene rather than per frame. */
export const useSceneIndex = (
  time: MotionValue<number>,
  timeline: Timeline
) => {
  const [index, setIndex] = useState(() => sceneIndexAt(timeline, time.get()));
  useMotionValueEvent(time, "change", (latest) => {
    const next = sceneIndexAt(timeline, latest);
    if (next !== index) setIndex(next);
  });
  // A new timeline (the steps were edited) can leave the old index out of
  // range for a moment; clamp it rather than render a missing scene.
  return Math.min(index, timeline.scenes.length - 1);
};
