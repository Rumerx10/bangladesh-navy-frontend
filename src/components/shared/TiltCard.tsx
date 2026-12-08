"use client";

import { cn } from "@/src/lib/utils";
import {
  motion,
  MotionValue,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  createContext,
  PointerEvent,
  ReactNode,
  useContext,
  useRef,
} from "react";

const SPRING = { stiffness: 220, damping: 22, mass: 0.6 };

interface TiltState {
  /** How far the layers have risen: 0 flat, 1 fully lifted. */
  lift: MotionValue<number>;
  /** 1 while a mouse is over the card. */
  shine: MotionValue<number>;
  /** A light that follows the pointer across the card. */
  glare: MotionValue<string>;
}

const TiltContext = createContext<TiltState | null>(null);

interface TiltCardProps {
  children: ReactNode;
  /** The outer box, which keeps still: size and placement. */
  className?: string;
  /** The part that turns: background, border, radius, shadow. */
  bodyClassName?: string;
  /** Most the card turns towards the pointer, in degrees. */
  maxTilt?: number;
  /** Shown with its layers lifted even without the pointer: a featured
   *  card. */
  raised?: boolean;
}

/**
 * A card in 3D: it turns towards a mouse pointer, its TiltLayer children
 * rise off it by their depth, and a TiltGlare follows the pointer. Touch
 * leaves it still, so scrolling stays scrolling. A click squares it to the
 * screen at once, so whatever the click opens can measure it as drawn.
 */
const TiltCard = ({
  children,
  className,
  bodyClassName,
  maxTilt = 10,
  raised = false,
}: TiltCardProps) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  // Where the pointer is across the card, 0–1 each way; the middle at rest.
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const over = useMotionValue(0);

  const rotateX = useSpring(
    useTransform(pointerY, [0, 1], [maxTilt, -maxTilt]),
    SPRING
  );
  const rotateY = useSpring(
    useTransform(pointerX, [0, 1], [-maxTilt, maxTilt]),
    SPRING
  );
  // A raised card stays lifted; the others lift under the pointer.
  const lift = useSpring(
    useTransform(over, (value) => (raised ? 1 : value)),
    SPRING
  );
  const shine = useSpring(over, SPRING);
  const glareX = useTransform(pointerX, (x) => `${x * 100}%`);
  const glareY = useTransform(pointerY, (y) => `${y * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgb(255 255 255 / 0.28), transparent 60%)`;

  const rest = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
    over.set(0);
  };

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    // Measured on the still outer box: the turning body would chase itself.
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width);
    pointerY.set((event.clientY - rect.top) / rect.height);
    over.set(1);
  };

  // The layers keep their lift: a lifted photo is still drawn square on, so
  // its box measures true.
  const square = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
    rotateX.jump(0);
    rotateY.jump(0);
    // Motion writes styles on the next frame; the click measures now.
    if (bodyRef.current) bodyRef.current.style.transform = "none";
  };

  return (
    <TiltContext.Provider value={{ lift, shine, glare }}>
      <div
        onPointerMove={follow}
        onPointerLeave={rest}
        onClickCapture={square}
        className={cn("group/tilt perspective-[1100px]", className)}
      >
        <motion.div
          ref={bodyRef}
          style={{ rotateX, rotateY }}
          className={cn("relative h-full transform-3d", bodyClassName)}
        >
          {children}
        </motion.div>
      </div>
    </TiltContext.Provider>
  );
};

/** Part of a TiltCard that rises `depth` px towards the viewer as the card
 *  lifts. Every element between it and the card needs `transform-3d`, or
 *  it's flattened back onto the card. */
export const TiltLayer = ({
  depth,
  children,
  className,
}: {
  depth: number;
  children: ReactNode;
  className?: string;
}) => {
  const tilt = useContext(TiltContext);
  const still = useMotionValue(0);
  const z = useTransform(tilt?.lift ?? still, [0, 1], [0, depth]);
  return (
    <motion.div
      data-tilt-layer
      style={{ z }}
      className={cn("transform-3d", className)}
    >
      {children}
    </motion.div>
  );
};

/** The pointer's light, for a positioned (and clipped) part of a TiltCard,
 *  e.g. over its photo. Only there while the pointer is. */
export const TiltGlare = () => {
  const tilt = useContext(TiltContext);
  if (!tilt) return null;
  return (
    <motion.div
      aria-hidden
      style={{ background: tilt.glare, opacity: tilt.shine }}
      className="pointer-events-none absolute inset-0"
    />
  );
};

export default TiltCard;
