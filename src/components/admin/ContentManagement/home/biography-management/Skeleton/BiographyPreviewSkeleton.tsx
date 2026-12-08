import { Skeleton } from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils";

/** One row per biography, assuming the usual three; the text widths vary
 *  so the rows don't look stamped. */
const ROWS = [
  { name: "w-48", designation: "w-64" },
  { name: "w-40", designation: "w-56" },
  { name: "w-52", designation: "w-72" },
];

/** BiographyPreview's shape while the list loads: the header with its edit
 *  button, then a row per biography (position, photo, name and
 *  designation, status). */
const BiographyPreviewSkeleton = () => {
  return (
    <div className="bg-transparent backdrop-blur-md rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="relative bg-linear-to-r from-primary/5 via-primary/10 to-transparent px-8 py-6 border-b border-border">
        <div className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="absolute -bottom-5 right-8 h-10 w-44 rounded-xl" />
      </div>

      <div className="p-8 pt-10 space-y-3">
        {ROWS.map(({ name, designation }, row) => (
          <div
            key={row}
            className="flex items-center gap-4 bg-light rounded-xl p-4 border border-border"
          >
            <Skeleton className="h-3 w-6 shrink-0" />
            <Skeleton className="w-16 h-16 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className={cn("h-4 max-w-full", name)} />
              <Skeleton className={cn("h-3 max-w-full", designation)} />
            </div>
            <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default BiographyPreviewSkeleton;
