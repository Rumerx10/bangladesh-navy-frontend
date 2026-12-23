"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRightIcon, ImagesIcon } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  type TransitionEvent as ReactTransitionEvent,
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

/** A little taller than the screen: the tiles share out whatever height the
 *  section has, so this is what sets how tall the photos are. */
const SECTION =
  "flex h-[calc(100svh+12rem)] min-h-[54rem] flex-col bg-white py-10 lg:py-14 dark:bg-[#07111d]";

/* ---------------------------------------------------------------------------
   Highlight config + helpers
--------------------------------------------------------------------------- */

/** The one loud accent color, applied to at most two random tiles at a time. */
const HIGHLIGHT_BG = "bg-[#df1e2f]";
const HIGHLIGHT_COUNT = 2;
const HIGHLIGHT_INTERVAL_MS = 5000;
const NO_HIGHLIGHTS: ReadonlySet<string> = new Set();

const LABEL = "text-sm capitalize [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]";

/** How wide each tile size is drawn: four columns on phones, eight or more
 *  from `lg`. It picks the file once photos are served resized. */
const PHOTO_SIZES: Record<TileSize, string> = {
  small: "(min-width: 1024px) 12vw, 25vw",
  medium: "(min-width: 1024px) 25vw, 50vw",
  wide: "(min-width: 1024px) 50vw, 100vw",
};

const categoryOf = (item: IGalleryItem) =>
  item.galleryCategory?.nameEn ?? "Gallery";

const pick = (pool: IGalleryItem[], start: number, n: number) =>
  Array.from({ length: n }, (_, k) => pool[(start + k) % pool.length]);

/** The accent a highlighted tile fades to. It fades by opacity, which the
 *  browser composites, instead of by background colour, which repaints the
 *  tile on every frame of the fade. */
const Accent = ({ lit }: { lit: boolean }) => (
  <span
    aria-hidden
    className={cn(
      "absolute inset-0 transition-opacity duration-500",
      HIGHLIGHT_BG,
      lit ? "opacity-100" : "opacity-0"
    )}
  />
);

/* ---------------------------------------------------------------------------
   Photos
--------------------------------------------------------------------------- */

/** next/image's attributes for a photo that fills its frame, resized files
 *  included once the image config allows them. */
const photoAttributes = (src: string, alt: string, sizes: string) =>
  getImageProps({ src, alt, sizes, fill: true }).props;

/**
 * A photo drawn as a plain <img> with next/image's attributes. The <Image>
 * component calls `img.decode()` on every photo it loads, which decodes it at
 * full size: about 100 MB, and a long stall, for each 25-megapixel camera
 * original in the gallery. A plain image is decoded at the size it's drawn.
 *
 * It stays transparent until it has fully loaded, so a large photo never
 * paints in strips while it streams in, then fades in.
 */
const Photo = ({
  src,
  alt,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) => {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img
      {...photoAttributes(src, alt, sizes)}
      alt={alt}
      onLoad={() => setLoadedSrc(src)}
      className={cn(
        "object-cover transition-opacity duration-500",
        loadedSrc === src ? "opacity-100" : "opacity-0",
        className
      )}
    />
  );
};

interface PhotoRequest {
  src: string;
  sizes: string;
}

/** Resolves once every photo has downloaded (or failed). Each is requested
 *  just as its <img> will request it, so the two share one download. */
const preloadPhotos = (photos: PhotoRequest[]) =>
  Promise.all(
    photos.map(
      ({ src, sizes }) =>
        new Promise<void>((resolve) => {
          const attributes = photoAttributes(src, "", sizes);
          const image = new window.Image();
          image.onload = () => resolve();
          image.onerror = () => resolve();
          if (attributes.sizes) image.sizes = attributes.sizes;
          if (attributes.srcSet) image.srcset = attributes.srcSet;
          image.src = attributes.src;
        })
    )
  );

/* ---------------------------------------------------------------------------
   When the wall moves
--------------------------------------------------------------------------- */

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

/** Whether the element is on screen. The wall only moves while it is, so it
 *  costs nothing while the visitor reads the rest of the page. */
const useOnScreen = (ref: RefObject<HTMLElement | null>) => {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting)
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
};

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};

/** False while the tab is in the background, where timers are throttled
 *  and would all fire together on return, turning half the wall at once. */
const usePageVisible = () =>
  useSyncExternalStore(
    subscribeToVisibility,
    () => document.visibilityState === "visible",
    () => true
  );

/**
 * Picks up to `count` keys at random and swaps the pick every `interval`
 * while `running`. Starts empty (so server HTML and first client paint
 * agree) and fills in once the wall runs. Re-rolls immediately when `keys`
 * changes (e.g. pivot switch).
 */
const useHighlights = (
  keys: string[],
  running: boolean,
  count = HIGHLIGHT_COUNT,
  interval = HIGHLIGHT_INTERVAL_MS
) => {
  const [highlighted, setHighlighted] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  useEffect(() => {
    if (keys.length === 0 || !running) return;
    const shuffle = () => {
      const shuffled = [...keys].sort(() => Math.random() - 0.5);
      setHighlighted(new Set(shuffled.slice(0, Math.min(count, keys.length))));
    };
    shuffle();
    const timer = setInterval(shuffle, interval);
    return () => clearInterval(timer);
  }, [keys, running, count, interval]);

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

   Every motion here is a CSS transition of transform or opacity, which the
   browser runs on its compositor thread: it stays smooth even while the page
   is busy, where a script-driven animation would stutter.
--------------------------------------------------------------------------- */

const LiveTile = memo(function LiveTile({
  item,
  size,
  style,
  running,
  paused,
  highlighted,
  index,
  onOpen,
}: {
  item: IGalleryItem;
  size: TileSize;
  style: CSSProperties;
  /** The wall is on screen and nothing covers it: the tile may peek. */
  running: boolean;
  /** The viewer is open: show the photo, so it can fly back onto it. */
  paused: boolean;
  highlighted: boolean;
  index: number;
  onOpen: (index: number, frame: HTMLElement | null) => void;
}) {
  const peeks = size !== "small";
  const [peek, setPeek] = useState(false);
  const showCaption = peeks && peek && !paused;

  useEffect(() => {
    if (!peeks || !running) return;
    let timer = setTimeout(
      function flip() {
        setPeek((p) => !p);
        timer = setTimeout(flip, 2500 + Math.random() * 5000);
      },
      1200 + Math.random() * 6000
    );
    return () => clearTimeout(timer);
  }, [peeks, running]);

  // The photo is the expensive subtree; keep it stable while the tile peeks.
  // It sits on its own layer, so the hover zoom is composited too.
  const photo = useMemo(
    () => (
      <span
        data-gallery-photo={item.id}
        className="relative h-full w-full shrink-0 overflow-hidden"
      >
        <Photo
          src={item.imageUrl}
          alt={item.titleEn}
          sizes={PHOTO_SIZES[size]}
          className="transition-[opacity,scale] duration-700 will-change-transform group-hover:scale-105"
        />
      </span>
    ),
    [item.id, item.imageUrl, item.titleEn, size]
  );

  return (
    <button
      type="button"
      onClick={(event) =>
        onOpen(index, event.currentTarget.querySelector("[data-gallery-photo]"))
      }
      aria-label={`Open ${item.titleEn}`}
      style={style}
      className="group relative overflow-hidden bg-brand-blue text-left text-white transition-[scale] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 active:scale-95"
    >
      {/* Photo above caption; the pair slides up to peek. Hovering or
          focusing the tile brings the photo back. The caption is 0.5rem
          taller than the tile and the pair slides that much further, so the
          photo's edge stops well above the tile's: tile heights are
          fractional, and an edge landing exactly on the tile's would leave a
          rounded sliver of photo showing along the top. */}
      <span
        className={cn(
          "absolute inset-0 flex flex-col",
          peeks &&
            "transition-transform duration-700 ease-[cubic-bezier(0.7,0,0.25,1)] will-change-transform",
          showCaption &&
            "translate-y-[calc(-100%-0.5rem)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
        )}
      >
        {photo}
        {peeks && (
          <span className="relative flex h-[calc(100%+0.5rem)] w-full shrink-0 flex-col justify-end bg-brand-blue p-3 pb-8">
            <Accent lit={highlighted} />
            <span className="relative line-clamp-2 text-lg leading-tight font-medium lg:text-xl">
              {item.titleEn}
            </span>
          </span>
        )}
      </span>
      {peeks && (
        <span className={`absolute bottom-2 left-3 ${LABEL}`}>
          {categoryOf(item)}
        </span>
      )}
    </button>
  );
});

/* ---------------------------------------------------------------------------
   FlipTile
--------------------------------------------------------------------------- */

const TILT = 12;
const LEAN = { stiffness: 220, damping: 20 };

const FlipTile = memo(function FlipTile({
  style,
  href,
  label,
  running,
  front,
  back,
  photosFor,
}: {
  style: CSSProperties;
  href?: string;
  label?: string;
  running: boolean;
  front: ReactNode;
  back: (turn: number) => ReactNode;
  /** The photos `back(turn)` shows. */
  photosFor: (turn: number) => PhotoRequest[];
}) {
  const [flipped, setFlipped] = useState(false);
  const [held, setHeld] = useState(false);
  const [turn, setTurn] = useState(0);
  // The last turn whose photos have downloaded. The tile only turns over to
  // its back once they have, so it never shows a half-loaded photo.
  const [ready, setReady] = useState(-1);
  const backReady = ready === turn;

  useEffect(() => {
    let live = true;
    preloadPhotos(photosFor(turn)).then(() => {
      if (live) setReady(turn);
    });
    return () => {
      live = false;
    };
  }, [photosFor, turn]);

  useEffect(() => {
    if (held || !running) return;
    let timer = setTimeout(
      function flip() {
        setFlipped((f) => (f ? false : backReady));
        timer = setTimeout(flip, 3000 + Math.random() * 4000);
      },
      1500 + Math.random() * 4500
    );
    return () => clearTimeout(timer);
  }, [held, running, backReady]);

  // Back on its front: the back moves on to the next photos, out of sight.
  const onTurned = (event: ReactTransitionEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName === "transform" && !flipped) setTurn((t) => t + 1);
  };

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
      "group relative block perspective-midrange hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500",
  };

  const backFace = useMemo(() => back(turn), [back, turn]);

  // The lean follows the pointer on a spring; the lift, the press and the
  // turn itself are CSS transitions. The turn overshoots a touch at the end,
  // like a spring, but runs on the compositor.
  const faces = (
    <motion.span
      className="block h-full w-full transition-[scale] duration-300 ease-out transform-3d will-change-transform group-hover:scale-104 group-focus-visible:scale-104 group-active:scale-95"
      style={{ rotateX, rotateY }}
    >
      <span
        className="relative block h-full w-full transition-transform duration-900 ease-[cubic-bezier(0.34,1.32,0.64,1)] transform-3d will-change-transform"
        style={{ transform: `rotateX(${flipped ? 180 : 0}deg)` }}
        onTransitionEnd={onTurned}
      >
        <span className="absolute inset-0 backface-hidden">{front}</span>
        <span
          aria-hidden
          className="absolute inset-0 rotate-x-180 backface-hidden"
        >
          {backFace}
        </span>
      </span>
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

const BACK_PHOTOS = 4;

const CountTile = memo(function CountTile({
  style,
  count,
  pool,
  running,
  highlighted,
}: {
  style: CSSProperties;
  count: number;
  pool: IGalleryItem[];
  running: boolean;
  highlighted: boolean;
}) {
  // Each turn moves the photos on by one, so a turn brings in one new photo
  // rather than four.
  const photosFor = useCallback(
    (turn: number) =>
      pick(pool, turn, BACK_PHOTOS).map((item) => ({
        src: item.imageUrl,
        sizes: PHOTO_SIZES.small,
      })),
    [pool]
  );

  const back = useCallback(
    (turn: number) => (
      <span className="relative grid h-full grid-cols-2 grid-rows-2 gap-0.5 bg-[#0a5c9e] text-white">
        <Accent lit={highlighted} />
        {pick(pool, turn, BACK_PHOTOS).map((item, k) => (
          <span key={k} className="relative">
            <Photo src={item.imageUrl} alt="" sizes={PHOTO_SIZES.small} />
          </span>
        ))}
        <span className={`absolute bottom-2 left-3 ${LABEL}`}>photos</span>
      </span>
    ),
    [pool, highlighted]
  );

  const front = useMemo(
    () => (
      <span className="@container relative flex h-full flex-col justify-between bg-[#0a5c9e] p-3 text-white">
        <Accent lit={highlighted} />
        <ImagesIcon
          aria-hidden
          className="relative size-6 self-end opacity-90 lg:size-7"
        />
        <span className="relative text-[clamp(2rem,40cqw,4.5rem)] leading-none font-extralight tabular-nums">
          {count}
        </span>
        <span className="relative text-sm capitalize">photos</span>
      </span>
    ),
    [count, highlighted]
  );

  return (
    <FlipTile
      style={style}
      running={running}
      front={front}
      back={back}
      photosFor={photosFor}
    />
  );
});

const AllTile = memo(function AllTile({
  style,
  pool,
  moreCount,
  running,
  highlighted,
}: {
  style: CSSProperties;
  pool: IGalleryItem[];
  moreCount: number;
  running: boolean;
  highlighted: boolean;
}) {
  const photoFor = useCallback(
    (turn: number) => pool[pool.length - 1 - (turn % pool.length)],
    [pool]
  );

  const photosFor = useCallback(
    (turn: number) => [
      { src: photoFor(turn).imageUrl, sizes: PHOTO_SIZES.medium },
    ],
    [photoFor]
  );

  // The back is fully covered by the image, so it stays on its normal bg.
  const back = useCallback(
    (turn: number) => (
      <span className="@container relative flex h-full flex-col justify-between bg-brand-blue p-3 text-white">
        <Photo
          src={photoFor(turn).imageUrl}
          alt=""
          sizes={PHOTO_SIZES.medium}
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
    ),
    [photoFor, moreCount]
  );

  const front = useMemo(
    () => (
      <span className="relative flex h-full flex-col items-center justify-center gap-3 bg-brand-blue p-3 text-white">
        <Accent lit={highlighted} />
        <span className="relative flex size-12 items-center justify-center rounded-full border-2 border-white">
          <ArrowRightIcon aria-hidden className="size-6" />
        </span>
        <span className="relative text-sm capitalize">all photos</span>
      </span>
    ),
    [highlighted]
  );

  return (
    <FlipTile
      style={style}
      href="/about/gallery"
      label="All photos"
      running={running}
      front={front}
      back={back}
      photosFor={photosFor}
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

  // The tiles only move while someone can see them.
  const section = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(section);
  const pageVisible = usePageVisible();
  const running = onScreen && pageVisible && !paused;

  const tileKeys = useMemo(() => wall.map((t) => t.key), [wall]);
  const highlighted = useHighlights(tileKeys, running);

  return (
    <section ref={section} className={SECTION}>
      <Container className="flex min-h-0 flex-1 flex-col">
        <h2 className="sr-only">Gallery</h2>
        {/* The section title doubles as the filter: the whole gallery first,
            then a category each. Wraps, as clipping cut the letters' tails */}
        <div className="flex shrink-0 flex-wrap items-baseline gap-x-6">
          {[null, ...categories].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              aria-pressed={pivot === name}
              onClick={() => setPivot(name)}
              className={cn(
                "rounded-sm text-section-title font-bold capitalize transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-300",
                pivot === name
                  ? "text-pBlue"
                  : "text-pBlue/50 hover:text-pBlue/80"
              )}
            >
              {name ?? "gallery"}
            </button>
          ))}
        </div>
        <p className="mt-1 mb-5 shrink-0 text-base leading-relaxed text-secondary-foreground lg:mb-6">
          BNHOC photos
        </p>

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
                  running={running}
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
                  running={running}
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
                running={running}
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
        <div className="h-8 w-56 shrink-0 animate-pulse bg-light-silver lg:h-11 lg:w-72" />
        <div className="mt-2 mb-5 h-5 w-28 shrink-0 animate-pulse bg-light-silver lg:mb-6" />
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
