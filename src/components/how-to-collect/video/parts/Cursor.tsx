"use client";

import { motion } from "framer-motion";
import { Ping, shownKeys, useKeys, type Key, type SceneTime } from "../keys";

/** [seconds into the scene, x, y] — where the pointer's tip is. */
export type CursorKey = readonly [at: number, x: number, y: number];

export interface CursorClick {
  at: number;
  x: number;
  y: number;
}

interface CursorProps {
  t: SceneTime;
  /** Waypoints; the pointer glides between them and rests on each. */
  path: readonly CursorKey[];
  clicks?: readonly CursorClick[];
  showAt?: number;
  hideAt?: number;
}

/** Presses dip the pointer for a beat; at least 0.3 s apart. */
const pressKeys = (clicks: readonly CursorClick[]): Key[] =>
  clicks.length === 0
    ? [
        [0, 1],
        [1, 1],
      ]
    : clicks.flatMap(({ at }) => [
        [at - 0.08, 1] as const,
        [at, 0.82] as const,
        [at + 0.16, 1] as const,
      ]);

/** A mouse pointer that moves, clicks (with a ripple) and points things out. */
export const Cursor = ({
  t,
  path,
  clicks = [],
  showAt = 0,
  hideAt,
}: CursorProps) => {
  const x = useKeys(
    t,
    path.map(([at, px]) => [at, px] as const)
  );
  const y = useKeys(
    t,
    path.map(([at, , py]) => [at, py] as const)
  );
  const opacity = useKeys(t, shownKeys(showAt, hideAt, 0.25));
  const press = useKeys(t, pressKeys(clicks));

  return (
    <>
      {clicks.map((click) => (
        <Ping
          key={click.at}
          t={t}
          at={click.at}
          length={0.55}
          grow={1.3}
          className="z-40 size-10 rounded-full border-3 border-sky-400"
          style={{ left: click.x - 20, top: click.y - 20 }}
        />
      ))}
      <motion.div
        className="pointer-events-none absolute left-0 top-0 z-50"
        style={{ x, y, opacity }}
      >
        <motion.svg
          width="30"
          height="30"
          viewBox="0 0 28 28"
          className="drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]"
          style={{
            scale: press,
            marginLeft: -4,
            marginTop: -3,
            originX: 0.15,
            originY: 0.1,
          }}
        >
          <path
            d="M4 3 L4 23 L9.4 18 L13 26 L16.6 24.4 L13 16.6 L20 16.6 Z"
            fill="#ffffff"
            stroke="#0b1424"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </motion.svg>
      </motion.div>
    </>
  );
};
