"use client";

import {
  motion,
  type TargetAndTransition,
  type Transition,
} from "framer-motion";
import { useId } from "react";
import { cn } from "@/src/lib/utils";

/** Looping animation props. Not gated on reduced motion on purpose: the
 *  scenes are the page's illustration, and with the OS animation setting off
 *  they rendered frozen. */
const loop = (animate: TargetAndTransition, transition: Transition) => ({
  animate,
  transition: { repeat: Infinity, ...transition },
});

/** Filled wave band from `y` down to `bottom` (default: the foot of the 240-high viewBox). The
 *  pattern repeats every `period`, so translating it by one period loops seamlessly. */
const waveD = (y: number, amp: number, bottom = 240, period = 80) => {
  const from = -160;
  const to = 560;
  return `M${from} ${y} Q${from + period / 4} ${y - amp} ${from + period / 2} ${y} T${Array.from(
    { length: (to - from) / (period / 2) - 1 },
    (_, i) => `${from + period + (i * period) / 2} ${y}`
  ).join(" T")} L${to} ${bottom} L${from} ${bottom} Z`;
};

/** Ids for one copy of a scene's gradients: a scene can be on the page more
 *  than once (the background, a card, one flying between them). */
const useSceneIds = () => useId().replace(/[^a-zA-Z0-9_-]/g, "");

/** A colour from the scene's palette (see the PALETTE constants). */
const paint = (name: string) => ({ fill: `var(--${name})` });
const stop = (name: string, opacity?: string) => ({
  stopColor: `var(--${name})`,
  ...(opacity ? { stopOpacity: `var(--${opacity})` } : {}),
});

/** The sun, by day only. */
const Sun = ({
  x,
  y,
  size,
  glowId,
}: {
  x: number;
  y: number;
  size: number;
  glowId: string;
}) => (
  <g className="dark:hidden">
    <circle cx={x} cy={y} r={size * 3} fill={`url(#${glowId})`} />
    <circle cx={x} cy={y} r={size} fill="#fff6cf" />
  </g>
);

/** A soft cloud drifting slowly across, by day only. */
const Cloud = ({
  x,
  y,
  scale,
  duration,
}: {
  x: number;
  y: number;
  scale: number;
  duration: number;
}) => (
  <motion.g
    className="dark:hidden"
    {...loop({ x: [0, 24, 0] }, { duration, ease: "easeInOut" })}
  >
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="#ffffff"
      opacity={0.85}
    >
      <ellipse cx="0" cy="0" rx="22" ry="9" />
      <ellipse cx="-14" cy="3" rx="14" ry="7" />
      <ellipse cx="16" cy="3" rx="15" ry="7" />
      <ellipse cx="2" cy="-6" rx="12" ry="8" />
    </g>
  </motion.g>
);

const STARS = [
  [36, 28, 2.6],
  [84, 58, 3.4],
  [180, 22, 2.2],
  [236, 46, 3],
  [292, 18, 2.8],
  [352, 36, 3.6],
  [62, 104, 3.2],
  [372, 92, 2.4],
] as const;

/** Day in light mode, night in dark mode. */
const LIGHTHOUSE_PALETTE = cn(
  "[--sky-top:#7cc4ec] [--sky-bottom:#e4f4fc] [--beam:#fff6d6] [--beam-opacity:0.4] [--glow-opacity:0.55] [--rock:#4a7393] [--wave-back:#3a8fcd] [--wave-front:#2470b0]",
  "dark:[--sky-top:#001836] dark:[--sky-bottom:#0b3a6b] dark:[--beam:#ffe7a3] dark:[--beam-opacity:0.7] dark:[--glow-opacity:0.9] dark:[--rock:#0a2747] dark:[--wave-back:#0b3a6b] dark:[--wave-front:#072a50]"
);

/** Vision — a lighthouse sweeping its beam over a boat at sea: safe passage. */
export const LighthouseScene = ({ className }: { className?: string }) => {
  const id = useSceneIds();
  return (
    <svg
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      className={cn(LIGHTHOUSE_PALETTE, className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("sky-top")} />
          <stop offset="1" style={stop("sky-bottom")} />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={stop("beam", "beam-opacity")} />
          <stop offset="1" style={stop("beam")} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop
            offset="0"
            stopColor="#ffe7a3"
            style={{ stopOpacity: "var(--glow-opacity)" }}
          />
          <stop offset="1" stopColor="#ffe7a3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff3b8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3b8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="240" fill={`url(#${id}-sky)`} />

      {/* By night, stars; by day, the sun and a couple of clouds */}
      <g className="opacity-0 dark:opacity-100">
        {STARS.map(([cx, cy, duration]) => (
          <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={1.3}
            fill="#ffffff"
            opacity={0.6}
            {...loop(
              { opacity: [0.2, 0.9, 0.2] },
              { duration, ease: "easeInOut" }
            )}
          />
        ))}
      </g>
      <Sun x={334} y={50} size={13} glowId={`${id}-sun`} />
      <Cloud x={238} y={58} scale={1} duration={14} />
      <Cloud x={62} y={36} scale={0.75} duration={18} />

      {/* Beam — rotates around the lamp at (130, 86) */}
      <motion.polygon
        points="130,86 430,36 430,136"
        fill={`url(#${id}-beam)`}
        style={{ originX: 0, originY: 0.5 }}
        {...loop(
          { rotate: [-12, 10, -12] },
          { duration: 7, ease: "easeInOut" }
        )}
      />
      <motion.circle
        cx={130}
        cy={86}
        r={22}
        fill={`url(#${id}-glow)`}
        {...loop(
          { opacity: [0.6, 1, 0.6] },
          { duration: 2.4, ease: "easeInOut" }
        )}
      />

      {/* Rock */}
      <path
        d="M66 202 Q86 170 118 172 Q150 164 176 182 Q192 192 200 202 Z"
        style={paint("rock")}
      />

      {/* Lighthouse */}
      <polygon points="117,178 143,178 137,96 123,96" fill="#f4f7fb" />
      <polygon
        points="118.3,160 141.7,160 140.8,148 119.2,148"
        fill="#c8323c"
      />
      <polygon
        points="120.7,128 139.3,128 138.5,116 121.5,116"
        fill="#c8323c"
      />
      <rect
        x="127"
        y="168"
        width="6"
        height="10"
        rx="3"
        style={paint("rock")}
      />
      <rect x="119" y="92" width="22" height="4" rx="1" fill="#dfe7f1" />
      <rect x="123" y="78" width="14" height="14" fill="#ffd76a" />
      <path d="M130 78 V92" stroke="#e0b64a" strokeWidth="1" />
      <polygon points="120,78 140,78 130,66" fill="#c8323c" />
      <circle cx="130" cy="65" r="1.6" fill="#c8323c" />

      {/* Back wave */}
      <motion.path
        d={waveD(198, 4)}
        style={paint("wave-back")}
        {...loop({ x: [0, -80] }, { duration: 6, ease: "linear" })}
      />

      {/* Boat, sailing safely in the light */}
      <motion.g
        {...loop(
          { y: [0, -2.5, 0], rotate: [-2, 2, -2] },
          { duration: 3.6, ease: "easeInOut" }
        )}
      >
        <path d="M284 196 L316 196 L310 204 L290 204 Z" fill="#f4f7fb" />
        <path d="M300 196 V170" stroke="#f4f7fb" strokeWidth="1.5" />
        <polygon points="301.5,172 301.5,193 316,193" fill="#dbe6f2" />
        <polygon points="298.5,176 298.5,193 288,193" fill="#c9d8e8" />
      </motion.g>

      {/* Front wave */}
      <motion.path
        d={waveD(208, 3)}
        style={paint("wave-front")}
        {...loop({ x: [-80, 0] }, { duration: 4.5, ease: "linear" })}
      />
    </svg>
  );
};

/** Sounding points where the sonar meets the seabed, with their depths. */
const SOUNDINGS = [
  { x: 104, y: 207, depth: "18 m", delay: 0.9 },
  { x: 209, y: 196, depth: "14 m", delay: 0.6 },
  { x: 300, y: 213, depth: "21 m", delay: 1.1 },
] as const;

const SEABED =
  "M0 200 C50 190 90 214 140 206 S230 188 270 204 S350 220 400 198";

/** Day in light mode, night in dark mode. */
const SURVEY_PALETTE = cn(
  "[--sky-top:#86ccf0] [--sky-bottom:#dff3fc] [--water-top:#2e8fd0] [--water-bottom:#0f4c86] [--fan:#e9fdff] [--fan-opacity:0.4] [--seabed:#0d3a66] [--surface:#2e8fd0]",
  "dark:[--sky-top:#0b3a6b] dark:[--sky-bottom:#2a6a9c] dark:[--water-top:#0a3866] dark:[--water-bottom:#031a33] dark:[--fan:#7fe3f0] dark:[--fan-opacity:0.3] dark:[--seabed:#021327] dark:[--surface:#0a3866]"
);

/** Mission — a survey ship sounding the seabed and turning it into a chart. */
export const SurveyShipScene = ({ className }: { className?: string }) => {
  const id = useSceneIds();
  return (
    <svg
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      className={cn(SURVEY_PALETTE, className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("sky-top")} />
          <stop offset="1" style={stop("sky-bottom")} />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("water-top")} />
          <stop offset="1" style={stop("water-bottom")} />
        </linearGradient>
        <linearGradient id={`${id}-fan`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={stop("fan", "fan-opacity")} />
          <stop offset="1" style={stop("fan")} stopOpacity="0.04" />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff3b8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff3b8" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-fan-clip`}>
          <polygon points="200,104 40,240 360,240" />
        </clipPath>
      </defs>

      <rect width="400" height="100" fill={`url(#${id}-sky)`} />
      <Sun x={340} y={34} size={10} glowId={`${id}-sun`} />
      <Cloud x={92} y={40} scale={0.8} duration={16} />
      <rect y="94" width="400" height="146" fill={`url(#${id}-water)`} />

      {/* Sonar fan + outgoing pings */}
      <polygon points="200,104 40,240 360,240" fill={`url(#${id}-fan)`} />
      <g clipPath={`url(#${id}-fan-clip)`}>
        {[0, 1, 2].map((i) => (
          <motion.circle
            key={i}
            cx={200}
            cy={104}
            r={4}
            fill="none"
            stroke="#7fe3f0"
            strokeWidth={1.5}
            opacity={0}
            {...loop(
              { r: [4, 150], opacity: [0.9, 0] },
              { duration: 2.4, ease: "easeOut", delay: i * 0.8 }
            )}
          />
        ))}
      </g>

      {/* Seabed */}
      <path d={`${SEABED} L400 240 L0 240 Z`} style={paint("seabed")} />

      {/* Chart line being drawn from the soundings */}
      <motion.path
        d={SEABED}
        fill="none"
        stroke="#7fe3f0"
        strokeWidth={2}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
        transition={{
          duration: 4.8,
          times: [0, 0.75, 1],
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />

      {SOUNDINGS.map(({ x, y, depth, delay }) => (
        <g key={depth}>
          <motion.circle
            cx={x}
            cy={y}
            r={3}
            fill="#ffd76a"
            opacity={0}
            {...loop(
              { opacity: [0, 1, 1, 0] },
              { duration: 2.4, times: [0, 0.15, 0.7, 1], delay }
            )}
          />
          <text
            x={x}
            y={y - 9}
            textAnchor="middle"
            fontSize="9"
            fontWeight="500"
            fill="#bfe9ff"
          >
            {depth}
          </text>
        </g>
      ))}

      {/* Survey ship */}
      <motion.g
        {...loop(
          { y: [0, -2, 0], rotate: [-1, 1, -1] },
          { duration: 3.2, ease: "easeInOut" }
        )}
      >
        <path d="M201 72 V58" stroke="#e3eaf3" strokeWidth="1.5" />
        <path d="M196 61 H206" stroke="#e3eaf3" strokeWidth="1.5" />
        <rect x="191" y="72" width="20" height="9" rx="1.5" fill="#e3eaf3" />
        <rect x="194" y="74.5" width="3" height="3" fill="#0b3a6b" />
        <rect x="199.5" y="74.5" width="3" height="3" fill="#0b3a6b" />
        <rect x="205" y="74.5" width="3" height="3" fill="#0b3a6b" />
        <rect x="182" y="81" width="38" height="11" rx="1.5" fill="#f4f7fb" />
        <path d="M164 92 L236 92 L227 104 L174 104 Z" fill="#f4f7fb" />
        <path d="M169 98 L232 98 L227 104 L174 104 Z" fill="#c8323c" />
        <circle cx="200" cy="104" r="2.2" fill="#7fe3f0" />
      </motion.g>

      {/* Water surface, slightly see-through so the hull sits in it */}
      <motion.path
        d={waveD(97, 3, 106)}
        style={paint("surface")}
        opacity={0.55}
        {...loop({ x: [0, -80] }, { duration: 5, ease: "linear" })}
      />
    </svg>
  );
};
