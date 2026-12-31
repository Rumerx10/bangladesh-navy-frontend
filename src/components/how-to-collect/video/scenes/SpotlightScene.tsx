"use client";

import { motion } from "framer-motion";
import { Ping, Reveal, useSceneExit, type SceneTime } from "../keys";
import type { Scene, VideoStep } from "../timeline";

/** For steps whose icon has no animation of its own: the icon, pinging like
 * a sounding, with the step's details laid out under it. */
export const SpotlightScene = ({
  t,
  scene,
  step,
}: {
  t: SceneTime;
  scene: Scene;
  step: VideoStep;
}) => {
  const exit = useSceneExit(t, scene.duration);
  const details = step.details.slice(0, 5);
  const top = details.length > 0 ? 70 : 180;
  const Icon = step.Icon;

  return (
    <motion.div className="absolute inset-0" style={{ opacity: exit }}>
      <div className="absolute left-62.5 size-45" style={{ top }}>
        {[0.6, 1.3].map((at) => (
          <Ping
            key={at}
            t={t}
            at={at}
            every={2.2}
            until={scene.duration - 1}
            length={1.6}
            grow={0.9}
            className="inset-0 rounded-full border-2 border-sky-300/70"
          />
        ))}
        <Reveal
          t={t}
          at={0.2}
          y={0}
          from={0.6}
          dur={0.5}
          className="relative grid size-full place-items-center rounded-full bg-white/6 ring-2 ring-sky-300/50"
        >
          <Icon className="size-21 text-white" strokeWidth={1.5} />
        </Reveal>
      </div>

      {details.length > 0 && (
        <div className="absolute left-22.5 top-80 w-125 space-y-2.5">
          {details.map((detail, index) => (
            <Reveal
              key={`${detail.key}-${index}`}
              t={t}
              at={1 + index * 0.35}
              x={-16}
              y={0}
              className="flex items-baseline justify-between gap-4 rounded-xl bg-white/7 px-5 py-3 ring-1 ring-white/10"
            >
              <span className="line-clamp-2 w-40 shrink-0 text-[15px] text-white/65">
                {detail.key}
              </span>
              <span className="line-clamp-2 min-w-0 flex-1 text-right text-[17px] font-semibold text-white">
                {detail.value}
              </span>
            </Reveal>
          ))}
        </div>
      )}
    </motion.div>
  );
};
