"use client";

import { motion } from "framer-motion";
import { SERIF } from "../assets";
import { Reveal, useKeys, useSceneExit, Words, type SceneTime } from "../keys";
import type { Scene, VideoStep } from "../timeline";

interface SceneCaptionProps {
  t: SceneTime;
  scene: Scene;
  step: VideoStep;
  count: number;
}

/**
 * The step's own words from the CMS, set beside the animation on a wide
 * player. (On a narrow one they move under the video at full size.)
 */
export const SceneCaption = ({ t, scene, step, count }: SceneCaptionProps) => {
  const opacity = useSceneExit(t, scene.duration);
  const y = useKeys(t, [
    [scene.duration - 0.5, 0],
    [scene.duration - 0.08, -12],
  ]);

  return (
    <motion.div
      aria-hidden
      className="absolute left-16 top-0 flex h-full w-109 flex-col justify-center"
      style={{ opacity, y }}
    >
      <div className="flex items-center gap-4">
        <Reveal t={t} at={0.1} y={0} from={0.6} dur={0.45}>
          <span className="grid size-14.5 shrink-0 place-items-center rounded-full border-2 border-sky-300 bg-sky-300/10 text-[25px] font-semibold tabular-nums text-white">
            {step.number}
          </span>
        </Reveal>
        <Reveal t={t} at={0.22} x={-14} y={0} className="min-w-0">
          <p className="line-clamp-2 text-[24px] font-semibold leading-tight text-white">
            {step.label}
          </p>
          <p className="mt-1 text-[15px] text-white/55">
            Step {step.number} of {count}
          </p>
        </Reveal>
      </div>

      {/* the clamp counts an unbroken word that wraps as one line, so the
          height is capped at three lines as well */}
      <h3
        className="mt-8 line-clamp-3 max-h-[3.36em] text-[42px] leading-[1.12] text-white"
        style={SERIF}
      >
        <Words t={t} at={0.35} text={step.title} />
      </h3>

      {step.description && (
        <Reveal
          t={t}
          at={0.85}
          y={10}
          className="mt-5 line-clamp-6 whitespace-pre-line text-[20px] leading-[1.55] text-white/75"
        >
          {step.description}
        </Reveal>
      )}
    </motion.div>
  );
};
