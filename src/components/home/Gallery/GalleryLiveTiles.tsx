"use client";

import { motion } from "framer-motion";
import { ArrowRightIcon, ImagesIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import Container from "@/src/components/shared/Container";
import { cn } from "@/src/lib/utils";
import { IGalleryItem } from "./types";

type TileSize = "small" | "medium" | "wide";

/** The start screen's rhythm: photos in three sizes, two accent tiles set
 *  among them. Photo slots past the last image are skipped. Twelve photo
 *  slots, so the section shows up to twelve images. */
type TileSlot =
  { kind: "photo"; size: TileSize } | { kind: "count" } | { kind: "all" };
const RHYTHM: TileSlot[] = [
  { kind: "photo", size: "wide" },
  { kind: "photo", size: "medium" },
  { kind: "count" },
  { kind: "photo", size: "small" },
  { kind: "photo", size: "small" },
  { kind: "photo", size: "small" },
  { kind: "photo", size: "small" },
  { kind: "photo", size: "medium" },
  { kind: "photo", size: "wide" },
  { kind: "all" },
  { kind: "photo", size: "medium" },
  { kind: "photo", size: "small" },
  { kind: "photo", size: "small" },
  { kind: "photo", size: "medium" },
];

export const LIVE_TILE_PHOTOS = RHYTHM.filter(
  (slot) => slot.kind === "photo"
).length;

type WallTile =
  | {
      kind: "photo";
      size: TileSize;
      item: IGalleryItem;
      index: number;
      key: string;
    }
  | { kind: "count"; size: "medium"; key: string }
  | { kind: "all"; size: "medium"; key: string };

/** The tiles in order for these photos; accent tiles are medium. */
const wallFor = (shown: { item: IGalleryItem; index: number }[]) => {
  let next = 0;
  return RHYTHM.flatMap((slot, k): WallTile[] => {
    if (slot.kind !== "photo") {
      return [{ kind: slot.kind, size: "medium", key: slot.kind }];
    }
    const entry = shown[next++];
    if (!entry) return [];
    return [
      {
        kind: "photo",
        size: slot.size,
        key: `${entry.item.id}-${k}`,
        ...entry,
      },
    ];
  });
};

/* ---------------------------------------------------------------------------
   Layout. The wall fills the space under the header exactly, at any screen
   size, and never leaves a hole. It is built in bands two rows tall: a wide
   tile is four columns of a band, a medium one two, and small tiles stack in
   pairs, one column each. A band that comes up short widens its widest tiles
   until it is full. The column count is then whichever keeps the tiles
   closest to their intended shapes (wide 2:1, the rest square) once
   stretched over the space — few columns on a phone, more on a wide screen.
--------------------------------------------------------------------------- */

const BASE_WIDTH: Record<TileSize, number> = { small: 1, medium: 2, wide: 4 };
/** Intended width ÷ height of each size. */
const IDEAL_ASPECT: Record<TileSize, number> = {
  small: 1,
  medium: 1,
  wide: 2,
};
/** Gap between tiles in px (`gap-1.5`). */
const GAP = 6;
const MIN_COLUMNS = 4;
const MAX_COLUMNS = 12;
const DEFAULT_COLUMNS = 8;

interface Placement {
  col: number;
  row: number;
  w: number;
  h: number;
}

/** A block one band tall: a single tile, or two small ones stacked. */
interface Piece {
  width: number;
  tiles: number[];
  small: boolean;
}

const piecesFor = (sizes: TileSize[]) => {
  const pieces: Piece[] = [];
  sizes.forEach((size, i) => {
    const last = pieces[pieces.length - 1];
    if (size === "small" && last?.small && last.tiles.length === 1) {
      last.tiles.push(i);
    } else {
      pieces.push({
        width: BASE_WIDTH[size],
        tiles: [i],
        small: size === "small",
      });
    }
  });
  return pieces;
};

/** Where each tile goes (by index into `sizes`), and the rows it all takes. */
const layoutFor = (sizes: TileSize[], columns: number) => {
  const bands: Piece[][] = [];
  let band: Piece[] = [];
  let used = 0;
  for (const piece of piecesFor(sizes)) {
    const width = Math.min(piece.width, columns);
    if (used + width > columns) {
      bands.push(band);
      band = [];
      used = 0;
    }
    band.push({ ...piece, width });
    used += width;
  }
  if (band.length) bands.push(band);

  const placements: Placement[] = [];
  bands.forEach((pieces, b) => {
    // Spare columns go to the widest tiles first: a column more changes
    // their shape least
    let spare = columns - pieces.reduce((sum, piece) => sum + piece.width, 0);
    const widest = [...pieces].sort((a, c) => c.width - a.width);
    for (let k = 0; spare > 0; k++, spare--) {
      widest[k % widest.length].width++;
    }
    const row = b * 2 + 1;
    let col = 1;
    for (const { width, tiles } of pieces) {
      if (tiles.length === 2) {
        placements[tiles[0]] = { col, row, w: width, h: 1 };
        placements[tiles[1]] = { col, row: row + 1, w: width, h: 1 };
      } else {
        placements[tiles[0]] = { col, row, w: width, h: 2 };
      }
      col += width;
    }
  });
  return { rows: bands.length * 2, placements };
};

/** How far the tiles stray from their intended shapes, on average, with this
 *  many columns stretched over `width` × `height`. */
const skewFor = (
  sizes: TileSize[],
  columns: number,
  width: number,
  height: number
) => {
  const { rows, placements } = layoutFor(sizes, columns);
  const cellWidth = (width - (columns - 1) * GAP) / columns;
  const cellHeight = (height - (rows - 1) * GAP) / rows;
  if (cellWidth <= 0 || cellHeight <= 0) return Infinity;
  const total = placements.reduce((sum, { w, h }, i) => {
    const tileWidth = w * cellWidth + (w - 1) * GAP;
    const tileHeight = h * cellHeight + (h - 1) * GAP;
    return (
      sum + Math.abs(Math.log(tileWidth / tileHeight / IDEAL_ASPECT[sizes[i]]))
    );
  }, 0);
  return total / placements.length;
};

const bestColumns = (sizes: TileSize[], width: number, height: number) => {
  let best = DEFAULT_COLUMNS;
  let bestSkew = Infinity;
  for (let columns = MIN_COLUMNS; columns <= MAX_COLUMNS; columns++) {
    const skew = skewFor(sizes, columns, width, height);
    if (skew < bestSkew) {
      best = columns;
      bestSkew = skew;
    }
  }
  return best;
};

const placeAt = ({ col, row, w, h }: Placement): CSSProperties => ({
  gridColumn: `${col} / span ${w}`,
  gridRow: `${row} / span ${h}`,
});

/**
 * Exactly the screen under the fixed site header (`--site-header-h`, which the
 * header keeps up to date), so the whole wall shows at once. The small-viewport
 * unit keeps it steady while a phone's address bar slides in and out. Never
 * shorter than 30rem: below that the tiles would be too small to make out, so
 * very short screens scroll instead.
 */
const SECTION =
  "flex h-[calc(100svh-var(--site-header-h,8.75rem))] min-h-[30rem] flex-col py-6 lg:py-8";

const PRESS = { scale: 0.95 };

const categoryOf = (item: IGalleryItem) =>
  item.galleryCategory?.nameEn ?? "Gallery";

/** The size of an element, kept up to date. Null until first measured. */
const useElementSize = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null
  );
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setSize({ width: element.clientWidth, height: element.clientHeight })
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
};

/** Takes all the height left in the section, split into equal rows. */
const TileWall = ({
  columns,
  rows,
  areaRef,
  children,
}: {
  columns: number;
  rows: number;
  areaRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) => (
  <div ref={areaRef} className="relative min-h-0 flex-1">
    <div
      className="absolute inset-0 grid gap-1.5"
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
    >
      {children}
    </div>
  </div>
);

/** A photo tile. Medium and wide ones are live: now and then the photo slides
 *  up to show its caption, then back, each on its own random clock. Pointing
 *  at a tile (or focusing it) brings its photo back and holds it there. */
const LiveTile = ({
  item,
  size,
  style,
  onOpen,
}: {
  item: IGalleryItem;
  size: TileSize;
  style: CSSProperties;
  onOpen: () => void;
}) => {
  const [peek, setPeek] = useState(false);
  const [held, setHeld] = useState(false);
  const showCaption = peek && !held;

  useEffect(() => {
    if (size === "small") return;
    let timer: ReturnType<typeof setTimeout>;
    const flip = () => {
      setPeek((p) => !p);
      timer = setTimeout(flip, 2500 + Math.random() * 5000);
    };
    timer = setTimeout(flip, 1200 + Math.random() * 6000);
    return () => clearTimeout(timer);
  }, [size]);

  return (
    <motion.button
      type="button"
      whileTap={PRESS}
      onClick={onOpen}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      aria-label={`Open ${item.titleEn}`}
      style={style}
      className="group relative overflow-hidden bg-brand-blue text-left text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
    >
      <motion.span
        className="absolute inset-0 flex flex-col"
        animate={{ y: showCaption ? "-100%" : "0%" }}
        transition={{ duration: 0.7, ease: [0.7, 0, 0.25, 1] }}
      >
        <span className="relative h-full w-full shrink-0 overflow-hidden">
          <Image
            src={item.imageUrl}
            alt={item.titleEn}
            fill
            sizes={
              size === "small" ? "15vw" : "(min-width: 1024px) 50vw, 100vw"
            }
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </span>
        <span className="flex h-full w-full shrink-0 flex-col justify-end bg-brand-blue p-3 pb-8">
          <span className="line-clamp-2 text-lg leading-tight font-light lg:text-2xl">
            {item.titleEn}
          </span>
        </span>
      </motion.span>
      {size !== "small" && (
        <span className="absolute bottom-2 left-3 text-xs lowercase [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">
          {categoryOf(item)}
        </span>
      )}
    </motion.button>
  );
};

interface GalleryLiveTilesProps {
  /** Up to `LIVE_TILE_PHOTOS` images, in display order. Never empty. */
  items: IGalleryItem[];
  /** Opens the lightbox on `items[index]`. */
  onOpen: (index: number) => void;
}

/**
 * The home gallery as a Windows Phone start screen: flat tiles in three sizes
 * under a lowercase pivot header, whose names filter the tiles by category.
 * The whole wall fits the screen under the header, whatever its size.
 */
const GalleryLiveTiles = ({ items, onOpen }: GalleryLiveTilesProps) => {
  const categories = useMemo(
    () => [...new Set(items.map(categoryOf))],
    [items]
  );
  const [pivot, setPivot] = useState<string | null>(null);
  const shown = useMemo(
    () =>
      items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !pivot || categoryOf(item) === pivot),
    [items, pivot]
  );

  const wall = useMemo(() => wallFor(shown), [shown]);
  const sizes = useMemo(() => wall.map((tile) => tile.size), [wall]);
  const [area, areaSize] = useElementSize();
  const columns = useMemo(
    () =>
      areaSize
        ? bestColumns(sizes, areaSize.width, areaSize.height)
        : DEFAULT_COLUMNS,
    [areaSize, sizes]
  );
  const { rows, placements } = useMemo(
    () => layoutFor(sizes, columns),
    [sizes, columns]
  );

  return (
    <section className={SECTION}>
      <Container className="flex min-h-0 flex-1 flex-col">
        <p className="shrink-0 text-sm font-semibold tracking-wide text-pBlue uppercase">
          BNHOC photos
        </p>
        {/* Pivot header: the current one bright, the rest faded and running
            off the edge */}
        <div className="mt-1 mb-4 flex shrink-0 items-baseline gap-6 overflow-hidden whitespace-nowrap lg:mb-6">
          {[null, ...categories].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              onClick={() => setPivot(name)}
              className={cn(
                "text-5xl font-light tracking-tight lowercase transition-colors duration-300 lg:text-7xl",
                pivot === name
                  ? "text-pBlue"
                  : "text-pBlue/20 hover:text-pBlue/40"
              )}
            >
              {name ?? "gallery"}
            </button>
          ))}
        </div>

        <TileWall columns={columns} rows={rows} areaRef={area}>
          {wall.map((tile, i) => {
            const style = placeAt(placements[i]);
            if (tile.kind === "count") {
              return (
                <div
                  key={tile.key}
                  style={style}
                  className="@container relative flex flex-col justify-between overflow-hidden bg-sky-700 p-3 text-white"
                >
                  <ImagesIcon
                    aria-hidden
                    className="size-6 self-end opacity-90 lg:size-7"
                  />
                  {/* Scales with the tile, which the layout resizes */}
                  <span className="text-[clamp(2rem,40cqw,4.5rem)] leading-none font-extralight tabular-nums">
                    {shown.length}
                  </span>
                  <span className="text-xs lowercase">photos</span>
                </div>
              );
            }
            if (tile.kind === "all") {
              return (
                <motion.div key={tile.key} style={style} whileTap={PRESS}>
                  <Link
                    href="/about/gallery"
                    className="flex h-full flex-col items-center justify-center gap-3 bg-brand-blue p-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full border-2 border-white">
                      <ArrowRightIcon aria-hidden className="size-6" />
                    </span>
                    <span className="text-xs lowercase">all photos</span>
                  </Link>
                </motion.div>
              );
            }
            return (
              <LiveTile
                key={tile.key}
                item={tile.item}
                size={tile.size}
                style={style}
                onOpen={() => onOpen(tile.index)}
              />
            );
          })}
        </TileWall>
      </Container>
    </section>
  );
};

/** Loading state in the same shape: the header and a full wall of
 *  placeholders, filling the same space. */
export const GalleryLiveTilesSkeleton = () => {
  const sizes = RHYTHM.map((slot) =>
    slot.kind === "photo" ? slot.size : "medium"
  );
  const { rows, placements } = layoutFor(sizes, DEFAULT_COLUMNS);
  return (
    <section className={SECTION}>
      <Container className="flex min-h-0 flex-1 flex-col">
        <div className="h-4 w-28 shrink-0 animate-pulse bg-light-silver" />
        <div className="mt-3 mb-4 h-12 w-56 shrink-0 animate-pulse bg-light-silver lg:mb-6 lg:h-16 lg:w-72" />
        <TileWall columns={DEFAULT_COLUMNS} rows={rows}>
          {placements.map((placement, k) => (
            <div
              key={k}
              style={placeAt(placement)}
              className="animate-pulse bg-light-silver"
            />
          ))}
        </TileWall>
      </Container>
    </section>
  );
};

export default GalleryLiveTiles;
