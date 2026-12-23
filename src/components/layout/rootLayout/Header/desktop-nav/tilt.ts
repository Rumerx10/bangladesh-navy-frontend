"use client";

import {
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import type { PointerEvent } from "react";

const TILT_SPRING = { stiffness: 260, damping: 22, mass: 0.5 };

const sinDeg = (deg: number) => Math.sin((deg * Math.PI) / 180);

/**
 * A card tilting in 3D under the pointer, as the Quick Access tiles do: the
 * side under the pointer presses away, and it springs back flat when the
 * pointer leaves. `travel` is how far, in px, that edge sinks — the angle is
 * worked out from it per card, so small and wide cards feel equally stiff —
 * and `max` caps the angle. Mouse only: under a finger the tilt jitters.
 */
export const useTilt = ({ travel = 16, max = 10 } = {}) => {
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, TILT_SPRING);
  const rotateY = useSpring(tiltY, TILT_SPRING);

  const angleFor = (size: number) =>
    Math.min(max, ((2 * travel) / size) * (180 / Math.PI));

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    tiltX.set(-y * 2 * angleFor(box.height));
    tiltY.set(x * 2 * angleFor(box.width));
  };

  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return { rotateX, rotateY, onPointerMove, onPointerLeave };
};

/**
 * The shift of a layer floating `depth` px above a tilted card: the parallax
 * real depth shows, without `translateZ`, whose perspective would also scale
 * the layer out from the card's centre.
 */
export const useFloat = (
  rotateX: MotionValue<number>,
  rotateY: MotionValue<number>,
  depth: number
) => ({
  x: useTransform(rotateY, (deg) => depth * sinDeg(deg)),
  y: useTransform(rotateX, (deg) => -depth * sinDeg(deg)),
});
