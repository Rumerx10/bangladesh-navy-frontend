"use client";

import { useTransform, type MotionValue } from "framer-motion";
import type { SceneTime } from "./keys";
import { SceneCaption } from "./parts/SceneCaption";
import { BrowseScene } from "./scenes/BrowseScene";
import { CollectScene } from "./scenes/CollectScene";
import { ConfirmScene } from "./scenes/ConfirmScene";
import { DeliveryScene } from "./scenes/DeliveryScene";
import { PaymentScene } from "./scenes/PaymentScene";
import { SelectScene } from "./scenes/SelectScene";
import { SpotlightScene } from "./scenes/SpotlightScene";
import { IntroScene, OutroScene } from "./scenes/TitleScenes";
import type { Scene, VideoStep } from "./timeline";

/** "split": the step's words beside the animation (wide players).
 * "full": the animation alone, larger, with the words under the video. */
export type StageMode = "split" | "full";

/** Where the 680 × 560 animation sits in the 1280 × 720 frame. */
const ART: Record<StageMode, { x: number; y: number; scale: number }> = {
  split: { x: 556, y: 80, scale: 1 },
  full: { x: 232, y: 24, scale: 1.2 },
};

const StepArt = ({
  t,
  scene,
  step,
}: {
  t: SceneTime;
  scene: Scene;
  step: VideoStep;
}) => {
  switch (scene.kind) {
    case "browse":
      return <BrowseScene t={t} scene={scene} />;
    case "select":
      return <SelectScene t={t} scene={scene} />;
    case "collect":
      return <CollectScene t={t} scene={scene} step={step} />;
    case "payment":
      return <PaymentScene t={t} scene={scene} step={step} />;
    case "confirm":
      return <ConfirmScene t={t} scene={scene} step={step} />;
    case "delivery":
      return <DeliveryScene t={t} scene={scene} step={step} />;
    default:
      return <SpotlightScene t={t} scene={scene} step={step} />;
  }
};

interface SceneHostProps {
  scene: Scene;
  time: MotionValue<number>;
  count: number;
  mode: StageMode;
}

/** Plays one scene on its own clock: seconds since the scene began. Keyed by
 * scene, so each one starts fresh. */
export const SceneHost = ({ scene, time, count, mode }: SceneHostProps) => {
  const t = useTransform(time, (v) => v - scene.start);

  if (scene.kind === "intro") return <IntroScene t={t} scene={scene} />;
  if (scene.kind === "outro") return <OutroScene t={t} />;
  if (!scene.step) return null;

  const art = ART[mode];
  return (
    <>
      {mode === "split" && (
        <SceneCaption t={t} scene={scene} step={scene.step} count={count} />
      )}
      <div
        aria-hidden
        className="absolute h-140 w-170 origin-top-left"
        style={{ left: art.x, top: art.y, transform: `scale(${art.scale})` }}
      >
        <StepArt t={t} scene={scene} step={scene.step} />
      </div>
    </>
  );
};
