"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRightIcon, ImagesIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import Container from "@/src/components/shared/Container";
import { cn } from "@/src/lib/utils";
import { IGalleryItem } from "./types";

type TileSize = "small" | "medium" | "wide";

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
   Layout (unchanged)
--------------------------------------------------------------------------- */

const BASE_WIDTH: Record<TileSize, number> = { small: 1, medium: 2, wide: 4 };
const IDEAL_ASPECT: Record<TileSize, number> = {
  small: 1,
  medium: 1,
  wide: 2,
};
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

const SECTION =
  "flex h-[calc(100svh-var(--site-header-h,8.75rem))] min-h-[30rem] flex-col py-6 lg:py-8";

/* ---------------------------------------------------------------------------
   Highlight config + helpers
--------------------------------------------------------------------------- */

/** The one loud accent color, applied to at most two random tiles at a time. */
const HIGHLIGHT_BG = "bg-[#df1e2f]";
const HIGHLIGHT_COUNT = 2;
const HIGHLIGHT_INTERVAL_MS = 5000;
const NO_HIGHLIGHTS: ReadonlySet<string> = new Set();

const PRESS = { scale: 0.95 };
const LABEL = "text-xs lowercase [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]";

const categoryOf = (item: IGalleryItem) =>
  item.galleryCategory?.nameEn ?? "Gallery";

const pick = (pool: IGalleryItem[], start: number, n: number) =>
  Array.from({ length: n }, (_, k) => pool[(start + k) % pool.length]);

/** Base tile background, swapped for the accent when highlighted. */
const tileBg = (highlighted: boolean, baseClass: string) =>
  highlighted ? HIGHLIGHT_BG : baseClass;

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

/**
 * Picks up to `count` keys at random and swaps the pick every `interval`.
 * Starts empty (so server HTML and first client paint agree) and fills in
 * on mount. Re-rolls immediately when `keys` changes (e.g. pivot switch).
 */
const useHighlights = (
  keys: string[],
  count = HIGHLIGHT_COUNT,
  interval = HIGHLIGHT_INTERVAL_MS
) => {
  const [highlighted, setHighlighted] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  useEffect(() => {
    if (keys.length === 0) return;
    const shuffle = () => {
      const shuffled = [...keys].sort(() => Math.random() - 0.5);
      setHighlighted(new Set(shuffled.slice(0, Math.min(count, keys.length))));
    };
    shuffle();
    const timer = setInterval(shuffle, interval);
    return () => clearInterval(timer);
  }, [keys, count, interval]);

  return keys.length === 0 ? NO_HIGHLIGHTS : highlighted;
};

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

/* ---------------------------------------------------------------------------
   LiveTile
--------------------------------------------------------------------------- */

const LiveTile = memo(function LiveTile({
  item,
  size,
  style,
  paused,
  highlighted,
  index,
  onOpen,
}: {
  item: IGalleryItem;
  size: TileSize;
  style: CSSProperties;
  paused: boolean;
  highlighted: boolean;
  index: number;
  onOpen: (index: number, frame: HTMLElement | null) => void;
}) {
  const [peek, setPeek] = useState(false);
  const [held, setHeld] = useState(false);
  const showCaption = peek && !held && !paused;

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

  // The photo is the expensive subtree; keep it stable across peek/held.
  const photo = useMemo(
    () => (
      <span
        data-gallery-photo={item.id}
        className="relative h-full w-full shrink-0 overflow-hidden"
      >
        <Image
          src={item.imageUrl}
          alt={item.titleEn}
          fill
          sizes={size === "small" ? "15vw" : "(min-width: 1024px) 50vw, 100vw"}
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </span>
    ),
    [item.id, item.imageUrl, item.titleEn, size]
  );

  return (
    <motion.button
      type="button"
      whileTap={PRESS}
      onClick={(event) =>
        onOpen(index, event.currentTarget.querySelector("[data-gallery-photo]"))
      }
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      aria-label={`Open ${item.titleEn}`}
      style={style}
      className={cn(
        "group relative overflow-hidden text-left text-white transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500",
        tileBg(highlighted, "bg-brand-blue")
      )}
    >
      <motion.span
        className="absolute inset-0 flex flex-col will-change-transform"
        animate={{ y: showCaption ? "-100%" : "0%" }}
        transition={{ duration: 0.7, ease: [0.7, 0, 0.25, 1] }}
      >
        {photo}
        <span
          className={cn(
            "flex h-full w-full shrink-0 flex-col justify-end p-3 pb-8 transition-colors duration-500",
            tileBg(highlighted, "bg-brand-blue")
          )}
        >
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
});

/* ---------------------------------------------------------------------------
   FlipTile
--------------------------------------------------------------------------- */

const TILT = 12;
const LEAN = { stiffness: 220, damping: 20 };
const FLIP = { type: "spring", stiffness: 70, damping: 12 } as const;

const FlipTile = memo(function FlipTile({
  style,
  href,
  label,
  front,
  back,
}: {
  style: CSSProperties;
  href?: string;
  label?: string;
  front: ReactNode;
  back: (turn: number) => ReactNode;
}) {
  const [flipped, setFlipped] = useState(false);
  const [held, setHeld] = useState(false);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (held) return;
    let timer = setTimeout(
      function flip() {
        setFlipped((f) => !f);
        timer = setTimeout(flip, 3000 + Math.random() * 4000);
      },
      1500 + Math.random() * 4500
    );
    return () => clearTimeout(timer);
  }, [held]);

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const x = useSpring(pointerX, LEAN);
  const y = useSpring(pointerY, LEAN);
  const rotateY = useTransform(x, [0, 1], [-TILT, TILT]);
  const rotateX = useTransform(y, [0, 1], [TILT, -TILT]);

  // Measure once per hover so the spring tick doesn't trigger layout.
  const box = useRef<DOMRect | null>(null);
  const lean = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = box.current;
    if (!rect) return;
    pointerX.set((event.clientX - rect.left) / rect.width);
    pointerY.set((event.clientY - rect.top) / rect.height);
  };

  const outer = {
    style,
    "aria-label": label,
    onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => {
      box.current = event.currentTarget.getBoundingClientRect();
      setHeld(true);
    },
    onPointerMove: lean,
    onPointerLeave: () => {
      box.current = null;
      setHeld(false);
      pointerX.set(0.5);
      pointerY.set(0.5);
    },
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
    className:
      "relative block perspective-midrange hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500",
  };

  const backFace = useMemo(() => back(turn), [back, turn]);

  const faces = (
    <motion.span
      className="block h-full w-full transform-3d will-change-transform"
      style={{ rotateX, rotateY }}
      initial={false}
      animate={{ scale: held ? 1.04 : 1 }}
      whileTap={PRESS}
    >
      <motion.span
        className="relative block h-full w-full transform-3d will-change-transform"
        initial={false}
        animate={{ rotateX: flipped ? 180 : 0 }}
        transition={FLIP}
        onAnimationComplete={() => {
          if (!flipped) setTurn((t) => t + 1);
        }}
      >
        <span className="absolute inset-0 backface-hidden">{front}</span>
        <span
          aria-hidden
          className="absolute inset-0 rotate-x-180 backface-hidden"
        >
          {backFace}
        </span>
      </motion.span>
    </motion.span>
  );

  return href ? (
    <Link href={href} {...outer}>
      {faces}
    </Link>
  ) : (
    <div {...outer}>{faces}</div>
  );
});

/* ---------------------------------------------------------------------------
   Accent tiles — extracted so their memoized front/back survive the
   highlight churn (parent re-renders every 5s).
--------------------------------------------------------------------------- */

const CountTile = memo(function CountTile({
  style,
  count,
  pool,
  highlighted,
}: {
  style: CSSProperties;
  count: number;
  pool: IGalleryItem[];
  highlighted: boolean;
}) {
  const back = useCallback(
    (turn: number) => (
      <span
        className={cn(
          "relative grid h-full grid-cols-2 grid-rows-2 gap-0.5 text-white transition-colors duration-500",
          tileBg(highlighted, "bg-sky-700")
        )}
      >
        {pick(pool, turn * 4, 4).map((item, k) => (
          <span key={k} className="relative">
            <Image
              src={item.imageUrl}
              alt=""
              fill
              sizes="(min-width: 1024px) 10vw, 25vw"
              className="object-cover"
            />
          </span>
        ))}
        <span className={`absolute bottom-2 left-3 ${LABEL}`}>photos</span>
      </span>
    ),
    [pool, highlighted]
  );

  const front = useMemo(
    () => (
      <span
        className={cn(
          "@container flex h-full flex-col justify-between p-3 text-white transition-colors duration-500",
          tileBg(highlighted, "bg-sky-700")
        )}
      >
        <ImagesIcon
          aria-hidden
          className="size-6 self-end opacity-90 lg:size-7"
        />
        <span className="text-[clamp(2rem,40cqw,4.5rem)] leading-none font-extralight tabular-nums">
          {count}
        </span>
        <span className="text-xs lowercase">photos</span>
      </span>
    ),
    [count, highlighted]
  );

  return <FlipTile style={style} front={front} back={back} />;
});

const AllTile = memo(function AllTile({
  style,
  pool,
  moreCount,
  highlighted,
}: {
  style: CSSProperties;
  pool: IGalleryItem[];
  moreCount: number;
  highlighted: boolean;
}) {
  // The back is fully covered by the image, so it stays on its normal bg.
  const back = useCallback(
    (turn: number) => {
      const item = pool[pool.length - 1 - (turn % pool.length)];
      return (
        <span className="@container relative flex h-full flex-col justify-between bg-brand-blue p-3 text-white">
          <Image
            src={item.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 15vw, 50vw"
            className="object-cover"
          />
          <span className="absolute inset-0 bg-linear-to-t from-brand-navy/85 via-brand-navy/25 to-brand-navy/10" />
          <span className="relative text-[clamp(1.75rem,30cqw,3.5rem)] leading-none font-extralight tabular-nums">
            {moreCount > 0 && `+${moreCount}`}
          </span>
          <span className={`relative flex items-center gap-1.5 ${LABEL}`}>
            all photos
            <ArrowRightIcon aria-hidden className="size-3.5" />
          </span>
        </span>
      );
    },
    [pool, moreCount]
  );

  const front = useMemo(
    () => (
      <span
        className={cn(
          "flex h-full flex-col items-center justify-center gap-3 p-3 text-white transition-colors duration-500",
          tileBg(highlighted, "bg-brand-blue")
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full border-2 border-white">
          <ArrowRightIcon aria-hidden className="size-6" />
        </span>
        <span className="text-xs lowercase">all photos</span>
      </span>
    ),
    [highlighted]
  );

  return (
    <FlipTile
      style={style}
      href="/about/gallery"
      label="All photos"
      front={front}
      back={back}
    />
  );
});

/* ---------------------------------------------------------------------------
   Gallery
--------------------------------------------------------------------------- */

interface GalleryLiveTilesProps {
  items: IGalleryItem[];
  more?: IGalleryItem[];
  onOpen: (index: number, frame: HTMLElement | null) => void;
  paused?: boolean;
}

const GalleryLiveTiles = ({
  items,
  more = [],
  onOpen,
  paused = false,
}: GalleryLiveTilesProps) => {
  const pool = more.length ? more : items;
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
  const styles = useMemo(() => placements.map(placeAt), [placements]);

  const tileKeys = useMemo(() => wall.map((t) => t.key), [wall]);
  const highlighted = useHighlights(tileKeys);

  return (
    <section className={SECTION}>
      <Container className="flex min-h-0 flex-1 flex-col">
        <p className="shrink-0 text-sm font-semibold tracking-wide text-pBlue uppercase">
          BNHOC photos
        </p>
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
            const isLit = highlighted.has(tile.key);
            if (tile.kind === "count") {
              return (
                <CountTile
                  key={tile.key}
                  style={styles[i]}
                  count={shown.length}
                  pool={pool}
                  highlighted={isLit}
                />
              );
            }
            if (tile.kind === "all") {
              return (
                <AllTile
                  key={tile.key}
                  style={styles[i]}
                  pool={pool}
                  moreCount={more.length}
                  highlighted={isLit}
                />
              );
            }
            return (
              <LiveTile
                key={tile.key}
                item={tile.item}
                size={tile.size}
                style={styles[i]}
                paused={paused}
                highlighted={isLit}
                index={tile.index}
                onOpen={onOpen}
              />
            );
          })}
        </TileWall>
      </Container>
    </section>
  );
};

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
