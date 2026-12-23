import { Skeleton } from "@/src/components/ui/skeleton";

/** Holds the player's place, navy like the player, while the steps load. */
export const CollectVideoSkeleton = () => (
  <div className="overflow-hidden rounded-2xl bg-[#00122b] ring-1 ring-white/10">
    <div className="aspect-video animate-pulse bg-brand-navy" />
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="size-10 rounded-full bg-white/10" />
      <div className="h-0.5 flex-1 rounded-full bg-white/10" />
      <div className="h-4 w-20 rounded bg-white/10" />
    </div>
  </div>
);

/** Mirrors the written steps beside the video, so the page doesn't jump when
 * the real steps arrive. */
const HowToCollectStepsSkeleton = () => {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="grid grid-cols-[auto_1fr] gap-x-4 px-4 py-5 sm:gap-x-5 sm:px-6 sm:py-6"
        >
          <Skeleton className="size-10 rounded-full" />
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default HowToCollectStepsSkeleton;
