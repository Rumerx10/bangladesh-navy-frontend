"use client";

import { Mail, PhoneCall, Workflow } from "lucide-react";
import { useMemo, useRef } from "react";
import type { IHowToCollectStep } from "@/src/components/admin/ContentManagement/how-to-collect/types";
import Container from "@/src/components/shared/Container";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";
import HowToCollectStepsSkeleton, {
  CollectVideoSkeleton,
} from "./Skeleton/HowToCollectStepsSkeleton";
import StepGuide from "./StepGuide";
import { CollectVideo } from "./video/CollectVideo";
import { buildTimeline, countSteps, type VideoStep } from "./video/timeline";
import { useVideoClock } from "./video/useVideoClock";

const HowToCollect = () => {
  // `/list` already returns only ACTIVE steps, ordered by serial ascending.
  const { data, isLoading } = useGet<IHowToCollectStep[]>(
    "/how-to-collect/list",
    ["how-to-collect-list"]
  );
  const list = data?.data;
  const steps = useMemo(() => (Array.isArray(list) ? list : []), [list]);
  const timeline = useMemo(() => buildTimeline(steps), [steps]);
  const clock = useVideoClock(timeline.total);
  const playerRef = useRef<HTMLDivElement>(null);
  const hasSteps = timeline.steps.length > 0;
  const showPlayer = isLoading || hasSteps;

  const watchStep = (step: VideoStep) => {
    const scene = timeline.scenes.find((item) => item.step?.id === step.id);
    if (!scene) return;
    clock.seek(scene.start);
    clock.play();
    // On wide screens the player stays pinned beside the steps; on phones it
    // sits above them, so bring it back into view.
    const player = playerRef.current;
    if (!player) return;
    const { top, bottom } = player.getBoundingClientRect();
    if (top < 80 || bottom > window.innerHeight) {
      player.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <section className="pb-16 lg:pb-24">
        <Container>
          {/* Wide screens: the title across the top, then the steps on the
              left and the video beside them, starting level with the steps
              and pinned while they scroll. Narrow: title, video, steps. */}
          <div
            className={cn(
              "below-site-header grid grid-cols-1 gap-y-8",
              showPlayer &&
                "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-12"
            )}
          >
            <header className={cn(showPlayer && "lg:col-span-2")}>
              <h1 className="text-section-title font-bold text-pBlue">
                How to Collect
              </h1>
              <p className="mt-3 max-w-2xl leading-relaxed text-secondary-foreground">
                {hasSteps
                  ? `${countSteps(timeline.steps.length)}, from finding a chart in the catalogue to receiving it at your address. Watch them in the video, or follow them here with the bank and contact details you’ll need.`
                  : "From finding a chart in the catalogue to receiving it at your address."}
              </p>
            </header>

            {showPlayer && (
              <div className="lg:col-start-2 lg:row-start-2">
                <div
                  ref={playerRef}
                  className="scroll-mt-28 lg:sticky lg:top-40 lg:scroll-mt-40"
                >
                  {isLoading ? (
                    <CollectVideoSkeleton />
                  ) : (
                    <CollectVideo timeline={timeline} clock={clock} />
                  )}
                </div>
              </div>
            )}

            <div className="lg:col-start-1 lg:row-start-2">
              {isLoading ? (
                <HowToCollectStepsSkeleton />
              ) : hasSteps ? (
                <StepGuide
                  timeline={timeline}
                  clock={clock}
                  onWatch={watchStep}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-input bg-light py-20 text-center">
                  <Workflow className="size-10 text-muted-foreground" />
                  <p className="max-w-sm text-sm text-secondary-foreground">
                    The collection steps will be published here soon. Until
                    then, contact us using the details below and we&apos;ll
                    guide you through it.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Help Banner */}
      <section className="bg-transparent backdrop-blur-2xl py-14">
        <Container className="text-center">
          <h3 className="mb-3 text-heading font-bold text-pBlue">
            Need Assistance with Your Collection?
          </h3>
          <p className="mx-auto mb-6 max-w-lg text-sm text-secondary-foreground">
            Our team is available Sunday – Thursday, 09:00–17:00 (BST) to assist
            you with any collection or payment queries.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-liteBlue">
            <a
              href="mailto:bnhoc@navy.mil.bd"
              className="inline-flex items-center gap-2 underline underline-offset-2 hover:text-pBlue"
            >
              <Mail size={16} />
              bnhoc@navy.mil.bd
            </a>
            <span aria-hidden className="hidden text-muted-foreground sm:block">
              |
            </span>
            <a
              href="tel:+8801769722446"
              className="inline-flex items-center gap-2 underline underline-offset-2 hover:text-pBlue"
            >
              <PhoneCall size={16} />
              +880 1769 722446
            </a>
          </div>
        </Container>
      </section>
    </>
  );
};

export default HowToCollect;
