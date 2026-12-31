"use client";

import { easeIn, easeOut, motion } from "framer-motion";
import { BadgeCheck, Smartphone } from "lucide-react";
import { EXAMPLE_TXN } from "../assets";
import {
  Reveal,
  useKeys,
  useSceneExit,
  useTyped,
  type SceneTime,
} from "../keys";
import type { Scene, VideoStep } from "../timeline";

/* Beats, in seconds into the scene. */
const ROWS_AT = 1.2;
const COIN_GAP = 0.25;
const COIN_FLIGHT = 0.8;

/** Where the money leaves from (the viewer's phone) and lands (the bank). */
const FROM = { x: 70, y: 474 };
const TO = { x: 124, y: 300 };

const HEADING_BY_ICON: Record<string, string> = {
  landmark: "Bank transfer",
  "credit-card": "Card payment",
  banknote: "Payment",
  receipt: "Payment",
};

/** A classical bank front, drawn in the video's light-on-navy line style. */
const Bank = () => (
  <svg viewBox="0 0 200 210" className="h-52.5 w-50" aria-hidden>
    <path
      d="M100 10 L190 62 H10 Z"
      fill="rgb(125 211 252 / 0.14)"
      stroke="#e0f2fe"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <circle cx="100" cy="44" r="8" fill="#7dd3fc" />
    <rect x="22" y="70" width="156" height="12" rx="2" fill="#e0f2fe" />
    {[38, 78, 122, 162].map((x) => (
      <rect
        key={x}
        x={x - 8}
        y="88"
        width="16"
        height="84"
        rx="3"
        fill="rgb(224 242 254 / 0.85)"
      />
    ))}
    <rect x="14" y="176" width="172" height="12" rx="2" fill="#e0f2fe" />
    <rect
      x="4"
      y="192"
      width="192"
      height="12"
      rx="2"
      fill="rgb(224 242 254 / 0.55)"
    />
  </svg>
);

const Coin = ({ t, at }: { t: SceneTime; at: number }) => {
  // x and y ease differently, which bends the flight into an arc.
  const x = useKeys(
    t,
    [
      [at, FROM.x],
      [at + COIN_FLIGHT, TO.x],
    ],
    easeIn
  );
  const y = useKeys(
    t,
    [
      [at, FROM.y],
      [at + COIN_FLIGHT, TO.y],
    ],
    easeOut
  );
  const opacity = useKeys(t, [
    [at, 0],
    [at + 0.1, 1],
    [at + COIN_FLIGHT - 0.12, 1],
    [at + COIN_FLIGHT, 0],
  ]);
  const scale = useKeys(t, [
    [at, 0.7],
    [at + 0.2, 1],
    [at + COIN_FLIGHT, 0.6],
  ]);
  return (
    <motion.span
      className="absolute left-0 top-0 -ml-3.75 -mt-3.75 grid size-7.5 place-items-center rounded-full border-2 border-[#b7860b] bg-[#f6c544] text-[15px] font-bold text-[#6b4b00]"
      style={{ x, y, opacity, scale }}
    >
      ৳
    </motion.span>
  );
};

const SlipRow = ({
  t,
  at,
  label,
  value,
}: {
  t: SceneTime;
  at: number;
  label: string;
  value: string;
}) => {
  const typed = useTyped(
    t,
    value,
    at + 0.15,
    Math.min(0.045, 0.5 / Math.max(1, value.length))
  );
  return (
    <Reveal
      t={t}
      at={at}
      y={8}
      className="border-b border-dashed border-[#e3e8ee] py-2.5"
    >
      <p className="truncate text-xs text-[#6b7a8a]">{label}</p>
      {/* The full value holds the row's height while it types out. */}
      <p className="relative text-base font-semibold leading-snug text-brand-navy">
        <span className="invisible line-clamp-2">{value}</span>
        <motion.span className="absolute inset-0 overflow-hidden">
          {typed}
        </motion.span>
      </p>
    </Reveal>
  );
};

/** Step: pay. The step's bank details fill in a transfer slip, the money
 * flies from the viewer's phone to the bank, and the slip is stamped with a
 * transaction number to keep for the next step. */
export const PaymentScene = ({
  t,
  scene,
  step,
}: {
  t: SceneTime;
  scene: Scene;
  step: VideoStep;
}) => {
  const rows = [
    { key: "Amount", value: "The exact price of your chart" },
    // As many as the slip has room for; the full list is in the steps
    // beside the video.
    ...step.details.slice(0, 5),
  ];
  const bankName = step.details.find(
    (detail) =>
      /bank/i.test(detail.key) &&
      !/account|branch|routing|swift/i.test(detail.key)
  )?.value;

  const rowGap = Math.min(0.6, 3.6 / rows.length);
  const coinsAt = ROWS_AT + rows.length * rowGap + 0.1;
  const landed = coinsAt + 2 * COIN_GAP + COIN_FLIGHT;
  const stampAt = landed + 0.25;

  const exit = useSceneExit(t, scene.duration);
  const bankPulse = useKeys(t, [
    [landed - 0.05, 1],
    [landed + 0.12, 1.05],
    [landed + 0.35, 1],
  ]);
  const stampScale = useKeys(
    t,
    [
      [stampAt, 1.7],
      [stampAt + 0.28, 1],
    ],
    easeOut
  );
  const stampOpacity = useKeys(t, [
    [stampAt, 0],
    [stampAt + 0.12, 1],
  ]);

  const Icon = step.Icon;

  return (
    <motion.div className="absolute inset-0" style={{ opacity: exit }}>
      <Reveal t={t} at={0.2} y={24} className="absolute left-6 top-37.5">
        <motion.div style={{ scale: bankPulse }}>
          <Bank />
        </motion.div>
        {bankName && (
          <p className="mt-3 line-clamp-3 w-50 text-center text-[15px] font-semibold leading-snug text-white/85">
            {bankName}
          </p>
        )}
      </Reveal>

      <Reveal
        t={t}
        at={0.45}
        x={-12}
        y={0}
        className="absolute left-10 top-111 flex items-center gap-3"
      >
        <span className="grid size-15 place-items-center rounded-full bg-white/10 ring-1 ring-sky-300/40">
          <Smartphone className="size-7 text-white" strokeWidth={1.75} />
        </span>
        <span className="text-[15px] font-medium text-white/80">You</span>
      </Reveal>

      {[0, 1, 2].map((index) => (
        <Coin key={index} t={t} at={coinsAt + index * COIN_GAP} />
      ))}

      <Reveal
        t={t}
        at={0.55}
        x={40}
        y={0}
        className="absolute left-61 top-14 w-105"
        style={{ rotate: -1.5 }}
      >
        <div className="rounded-2xl bg-[#fbfcfd] px-6 pb-4 pt-5 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.85)]">
          <div className="flex items-center gap-2.5 border-b border-[#d9e1e8] pb-3">
            <span className="grid size-8.5 place-items-center rounded-full bg-[#e8f1f8] text-brand-blue">
              <Icon className="size-4.5" />
            </span>
            <p className="text-base font-semibold text-brand-navy">
              {HEADING_BY_ICON[step.icon] ?? "Payment"}
            </p>
          </div>
          <div>
            {rows.map((row, index) => (
              <SlipRow
                key={`${row.key}-${index}`}
                t={t}
                at={ROWS_AT + index * rowGap}
                label={row.key}
                value={row.value}
              />
            ))}
          </div>
          <div className="relative mt-3 flex h-16 items-center">
            <Reveal t={t} at={stampAt + 0.45} y={6}>
              <p className="max-w-40 text-[13px] leading-snug text-[#6b7a8a]">
                Keep this transaction number.
              </p>
            </Reveal>
            <motion.div
              className="absolute right-0 top-1 flex items-center gap-2 rounded-lg border-3 border-[#16a34a] px-3 py-1.5 text-[#16a34a]"
              style={{ rotate: -7, scale: stampScale, opacity: stampOpacity }}
            >
              <BadgeCheck className="size-5.5" />
              <span className="leading-tight">
                <span className="block text-base font-bold">Transferred</span>
                <span className="block text-[12.5px] font-semibold tabular-nums">
                  TXN {EXAMPLE_TXN}
                </span>
              </span>
            </motion.div>
          </div>
        </div>
      </Reveal>
    </motion.div>
  );
};
