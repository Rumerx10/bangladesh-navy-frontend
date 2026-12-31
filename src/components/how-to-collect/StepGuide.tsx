"use client";

import { Check, Copy, Play } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { cn } from "@/src/lib/utils";
import { copyText } from "@/src/utils/share";
import { detailHref } from "./stepText";
import type { Timeline, VideoStep } from "./video/timeline";
import { useSceneIndex, type VideoClock } from "./video/useVideoClock";

const CopyButton = ({ value, label }: { value: string; label: string }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!(await copyText(value))) {
      toast.error("Couldn't copy. Select the text and copy it instead.");
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? "Copied" : "Copy"}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-secondary-foreground transition-colors hover:bg-light hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {copied ? (
        <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy className="size-4" />
      )}
    </button>
  );
};

const GuideStep = ({
  step,
  current,
  playing,
  onWatch,
}: {
  step: VideoStep;
  current: boolean;
  playing: boolean;
  onWatch: () => void;
}) => (
  <li
    className={cn(
      "grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 px-4 py-5 transition-colors sm:gap-x-5 sm:px-6 sm:py-6",
      current && "bg-light-blue/70"
    )}
  >
    <span
      className={cn(
        "grid size-10 place-items-center rounded-full border-2 text-base font-semibold tabular-nums transition-colors",
        current
          ? "border-primary bg-primary text-primary-foreground"
          : "border-primary/25 text-primary"
      )}
    >
      {step.number}
    </span>

    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-liteBlue">
          <span className="min-w-0">{step.label}</span>
          {current && (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-primary/10 px-2 py-0.5 text-2xs font-semibold text-primary">
              {playing ? "Playing" : "Paused here"}
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={onWatch}
          className="inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-liteBlue ring-1 ring-border transition-colors hover:bg-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Play className="size-3.5" fill="currentColor" />
          Watch this step
        </button>
      </div>

      <h3 className="mt-1.5 text-heading font-semibold text-pBlue">
        {step.title}
      </h3>
      {step.description && (
        <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed text-secondary-foreground">
          {step.description}
        </p>
      )}

      {step.details.length > 0 && (
        // Label beside value where the list is wide enough, above it where
        // it isn't (the column beside the video, phones).
        <dl className="@container mt-4 divide-y divide-border rounded-xl border border-border bg-card">
          {step.details.map((detail, index) => {
            const href = detailHref(detail.value);
            const external = href?.startsWith("http");
            return (
              <div
                key={`${detail.key}-${index}`}
                className="flex items-center gap-3 py-2 pl-4 pr-2"
              >
                <div className="min-w-0 flex-1 py-1 @md:flex @md:items-baseline @md:gap-4">
                  <dt className="text-sm text-secondary-foreground @md:w-36 @md:shrink-0">
                    {detail.key}
                  </dt>
                  <dd className="mt-0.5 min-w-0 whitespace-pre-line text-sm font-semibold text-foreground @md:mt-0">
                    {href ? (
                      <a
                        href={href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        className="text-liteBlue hover:underline"
                      >
                        {detail.value}
                      </a>
                    ) : (
                      detail.value
                    )}
                  </dd>
                </div>
                <CopyButton value={detail.value} label={detail.key} />
              </div>
            );
          })}
        </dl>
      )}
    </div>
  </li>
);

interface StepGuideProps {
  timeline: Timeline;
  clock: VideoClock;
  onWatch: (step: VideoStep) => void;
}

/** The video's steps written out, beside the player: readable without playing
 * it, with the bank and contact details ready to copy. The step under the
 * playhead is marked, and any step can be played on its own. */
const StepGuide = ({ timeline, clock, onWatch }: StepGuideProps) => {
  const sceneIndex = useSceneIndex(clock.time, timeline);
  const currentId = timeline.scenes[sceneIndex]?.step?.id;

  return (
    // wrap-anywhere is inherited: a long unbroken word in any of the CMS text
    // breaks inside its column instead of widening it.
    <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card wrap-anywhere">
      {timeline.steps.map((step) => (
        <GuideStep
          key={step.id}
          step={step}
          current={step.id === currentId}
          playing={clock.playing}
          onWatch={() => onWatch(step)}
        />
      ))}
    </ol>
  );
};

export default StepGuide;
