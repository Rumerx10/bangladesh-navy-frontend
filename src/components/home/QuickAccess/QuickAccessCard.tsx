import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { IQuickAccessItem } from "@/src/components/types";
import { cn } from "@/src/lib/utils";
import { TILE_STYLES } from "./TileArt";

interface QuickAccessCardProps {
  item: IQuickAccessItem;
  /** The tall lead tile, with larger type. */
  lead?: boolean;
}

/**
 * One tile of the Quick Access grid: a picture of what it opens on top, its
 * title, description and arrow along the bottom. The whole tile is the link.
 */
const QuickAccessCard = ({ item, lead = false }: QuickAccessCardProps) => {
  const { Art, surface, description, arrow } =
    TILE_STYLES[item.icon] ?? TILE_STYLES.waves;

  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex h-full min-h-56 sm:min-h-72 flex-col justify-between gap-8 overflow-hidden rounded-xl p-6 outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 lg:p-7 dark:focus-visible:ring-sky-300 dark:focus-visible:ring-offset-brand-navy",
        surface
      )}
    >
      <span aria-hidden className="block">
        <Art />
      </span>

      <span className="relative flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span
            className={cn(
              "block font-semibold tracking-tight text-balance",
              lead ? "text-2xl lg:text-3xl" : "text-xl xl:text-2xl"
            )}
          >
            {item.title}
          </span>
          <span
            className={cn("mt-1.5 block text-sm xl:text-base", description)}
          >
            {item.description}
          </span>
        </span>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full",
            arrow
          )}
        >
          <ArrowRightIcon
            aria-hidden
            className="size-5 transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </span>
      </span>
    </Link>
  );
};

export default QuickAccessCard;
