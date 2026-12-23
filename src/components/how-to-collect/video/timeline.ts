import type { LucideIcon } from "lucide-react";
import type {
  IExtraField,
  IHowToCollectStep,
} from "@/src/components/admin/ContentManagement/how-to-collect/types";
import { getStepIcon } from "@/src/data/howToCollectIcons";
import { stripStepPrefix } from "../stepText";

/**
 * The video is cut from the CMS steps, so it follows whatever the admins
 * publish: one scene per step, in serial order, between a title card and an
 * end card. A step's icon picks the animation that illustrates it; icons
 * without one of their own get the spotlight scene, which still shows the
 * step's icon and details.
 */
export type StepSceneKind =
  | "browse"
  | "select"
  | "collect"
  | "payment"
  | "confirm"
  | "delivery"
  | "spotlight";

export type SceneKind = "intro" | StepSceneKind | "outro";

const KIND_BY_ICON: Record<string, StepSceneKind> = {
  search: "browse",
  "layout-grid": "browse",
  globe: "browse",
  "book-open": "browse",
  "mouse-pointer-click": "select",
  "shopping-cart": "collect",
  landmark: "payment",
  banknote: "payment",
  "credit-card": "payment",
  receipt: "payment",
  "phone-call": "confirm",
  mail: "confirm",
  truck: "delivery",
  ship: "delivery",
  anchor: "delivery",
  "package-check": "delivery",
  "map-pin": "delivery",
};

/** Scenes set inside the mock browser window. Back-to-back ones share it, so
 * the window stays put between them instead of leaving and coming back. */
const WEB_KINDS: ReadonlySet<SceneKind> = new Set([
  "browse",
  "select",
  "collect",
]);

/** The scene each web scene carries on from. Straight after it, a scene's
 * first frame is the last frame of the one before, so the cut can't be seen;
 * after anything else it fades its page in instead. */
const CARRIES_ON_FROM: Partial<Record<SceneKind, SceneKind>> = {
  select: "browse",
  collect: "select",
};

export interface VideoStep {
  id: string;
  /** 1-based position in the video. */
  number: number;
  /** The step name without a hand-typed "Step N ·", e.g. "Browse". */
  label: string;
  title: string;
  description: string;
  details: IExtraField[];
  Icon: LucideIcon;
  icon: string;
}

export interface Scene {
  id: string;
  kind: SceneKind;
  index: number;
  /** Seconds from the start of the video. */
  start: number;
  duration: number;
  step?: VideoStep;
  /** Drawn in the browser window. */
  web: boolean;
  /** The window comes in at the start of this scene / leaves at its end. */
  enterWeb: boolean;
  exitWeb: boolean;
  /** Picks up exactly where the scene before it stopped. */
  seamless: boolean;
}

export interface Timeline {
  scenes: Scene[];
  steps: VideoStep[];
  total: number;
}

const INTRO_SECONDS = 4.6;
const OUTRO_SECONDS = 6;

/** Each animation needs this long to play through before the hold. */
const MIN_SECONDS: Record<StepSceneKind, number> = {
  browse: 8,
  select: 8,
  collect: 9,
  payment: 8.5,
  confirm: 9.5,
  delivery: 8.5,
  spotlight: 7,
};
const MAX_SECONDS = 15;

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Long enough to read the caption slowly: a fixed lead-in for the
 * animation, then time per word and per detail row. */
const stepSeconds = (kind: StepSceneKind, step: VideoStep) => {
  const words = wordCount(`${step.title} ${step.description}`);
  const seconds = 4.6 + 0.2 * words + 0.6 * step.details.length;
  const clamped = Math.min(MAX_SECONDS, Math.max(MIN_SECONDS[kind], seconds));
  return Math.round(clamped * 10) / 10;
};

export const sceneKindFor = (icon: string): StepSceneKind =>
  KIND_BY_ICON[icon] ?? "spotlight";

export const buildTimeline = (steps: IHowToCollectStep[]): Timeline => {
  const videoSteps: VideoStep[] = steps.map((step, index) => ({
    id: step.id,
    number: index + 1,
    label: stripStepPrefix(step.stepName) || `Step ${index + 1}`,
    title: stripStepPrefix(step.title),
    description: step.description?.trim() ?? "",
    details: (step.extraFields ?? []).filter(
      (detail) => detail.key.trim() || detail.value.trim()
    ),
    Icon: getStepIcon(step.icon),
    icon: step.icon,
  }));

  const draft: Pick<Scene, "id" | "kind" | "duration" | "step">[] = [
    { id: "intro", kind: "intro", duration: INTRO_SECONDS },
    ...videoSteps.map((step) => {
      const kind = sceneKindFor(step.icon);
      return {
        id: step.id,
        kind,
        duration: stepSeconds(kind, step),
        step,
      };
    }),
    { id: "outro", kind: "outro", duration: OUTRO_SECONDS },
  ];

  let start = 0;
  const scenes = draft.map((scene, index): Scene => {
    const previous = draft[index - 1];
    const next = draft[index + 1];
    const web = WEB_KINDS.has(scene.kind);
    const built: Scene = {
      ...scene,
      index,
      start,
      web,
      enterWeb: web && !(previous && WEB_KINDS.has(previous.kind)),
      exitWeb: web && !(next && WEB_KINDS.has(next.kind)),
      seamless: !!previous && previous.kind === CARRIES_ON_FROM[scene.kind],
    };
    start += scene.duration;
    return built;
  });

  return { scenes, steps: videoSteps, total: start };
};

/** The scene playing at `time`; the end card once the video has finished. */
export const sceneIndexAt = (timeline: Timeline, time: number) => {
  const { scenes } = timeline;
  for (let index = scenes.length - 1; index > 0; index--) {
    if (time >= scenes[index].start) return index;
  }
  return 0;
};

const NUMBER_WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

/** "Six steps" for the title cards; digits past ten. */
export const countSteps = (count: number) =>
  `${NUMBER_WORDS[count] ?? count} ${count === 1 ? "step" : "steps"}`;

export const formatTime = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};
