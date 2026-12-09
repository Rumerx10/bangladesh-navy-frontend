"use client";

import {
  boxOf,
  clipOnto,
  coverBox,
  flyingCopy,
  loaded,
  onScreen,
  placeOnto,
  radiiOf,
  visibleBox,
  type Box,
  type Radii,
} from "@/src/utils/flyTransition";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, Tag, X } from "lucide-react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

// A gallery photo opens full screen over the page, on the same frosted glass
// as a news story: the card's photo flies out of its card, its crop opening
// up on the way until the whole photo shows, while the caption comes up from
// below. Arrow keys, the arrow buttons or a swipe go through the rest. Only
// the close button shuts it (not Escape, not a click elsewhere), and the photo
// then flies home to its card when that card is on screen. Motion that
// answers a click plays even when the system asks for reduced motion, like
// the rest of the site's transitions.

const OPEN_MS = 640;
const CLOSE_MS = 480;
// Quick to leave, long soft landing.
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_BACK = "cubic-bezier(0.32, 0.72, 0, 1)";
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
// The copy is laid out uncropped; clipOnto gives it its corners.
const SQUARE: Radii = [0, 0, 0, 0];

// The news view's close button, for every round button here.
const ROUND_BUTTON =
  "grid size-11 cursor-pointer place-items-center rounded-full border border-brand-navy/15 bg-white/70 text-brand-navy transition-[background-color,scale] hover:bg-white focus-visible:ring-2 focus-visible:ring-sky-500/70 focus-visible:outline-none active:scale-95 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 dark:focus-visible:ring-sky-300/70";

export interface IViewerPhoto {
  id: string;
  src: string;
  title: string;
  category?: string;
}

/** The card's photo at the click: where the whole photo lies as the card
 *  crops it, the part of it that shows, and the card's corners. */
interface PhotoStart {
  photo: Box;
  clip: Box;
  radii: Radii;
  src: string;
  /** The photo's width ÷ height. */
  ratio: number;
}

export interface GalleryViewerOpening {
  index: number;
  /** Absent when the card's photo can't fly (off screen, not loaded). */
  from?: PhotoStart;
}

/**
 * Opens `photos[index]`, its photo flying out of `card`: the element marked
 * data-gallery-photo={id} that frames it. Call it in the click handler, so
 * the card is measured before anything re-renders.
 */
export const viewerOpening = (
  index: number,
  card: HTMLElement | null
): GalleryViewerOpening => {
  const img = card?.querySelector("img");
  if (!card || !img?.naturalWidth || !onScreen(card)) return { index };
  const ratio = img.naturalWidth / img.naturalHeight;
  return {
    index,
    from: {
      photo: coverBox(img, ratio),
      clip: visibleBox(card),
      radii: radiiOf(card),
      src: img.currentSrc || img.src,
      ratio,
    },
  };
};

/** The photo's cards on the page underneath. */
const cardsOf = (id: string, panel: Element) =>
  [
    ...document.querySelectorAll<HTMLElement>(
      `[data-gallery-photo="${CSS.escape(id)}"]`
    ),
  ].filter((card) => !panel.contains(card));

const pad = (n: number) => String(n).padStart(2, "0");

// Photos change with a little depth: the old one turns away as the new one
// comes in from the side it was asked for (1: from the right).
const slide: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 120,
    rotateY: direction * -14,
    scale: 0.92,
  }),
  center: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -120,
    rotateY: direction * 14,
    scale: 0.92,
  }),
};

const caption: Variants = {
  enter: { opacity: 0, y: 14 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

interface GalleryViewerProps {
  photos: IViewerPhoto[];
  opening: GalleryViewerOpening;
  /** The closing motion has finished: unmount. */
  onClosed: () => void;
}

// The view and its motion. It finds the panel from its own element: Radix
// mounts the portal a render late, and a parent's refs aren't set yet when
// this runs, before the first paint.
function Viewer({ photos, opening, onClosed }: GalleryViewerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Which photo, and the side it came in from.
  const [[index, direction], setPage] = useState<[number, number]>([
    opening.index,
    0,
  ]);
  const [closing, setClosing] = useState(false);
  // Each photo's width ÷ height once known, so its frame takes the photo's
  // shape (rounded, with a shadow) instead of just holding it.
  const [ratios, setRatios] = useState<Record<string, number>>(() => {
    const id = photos[opening.index]?.id;
    return id && opening.from ? { [id]: opening.from.ratio } : {};
  });
  // Card photos hidden while their copy flies, and copies in flight.
  const hidden = useRef(new Set<HTMLElement>());
  const copies = useRef(new Set<HTMLElement>());

  const count = photos.length;
  const current = Math.min(index, count - 1);
  const photo = photos[current];
  const ratio = ratios[photo.id];
  // Loaded ahead, so the next photo is there at once, in its shape.
  const neighbours =
    count > 1
      ? [...new Set([(current + 1) % count, (current - 1 + count) % count])]
      : [];

  const showHidden = () => {
    hidden.current.forEach((el) => (el.style.opacity = ""));
    hidden.current.clear();
  };
  const dropCopies = () => {
    copies.current.forEach((el) => el.remove());
    copies.current.clear();
  };

  useEffect(() => {
    const hiddenPhotos = hidden.current;
    const flying = copies.current;
    return () => {
      hiddenPhotos.forEach((el) => (el.style.opacity = ""));
      hiddenPhotos.clear();
      flying.forEach((el) => el.remove());
      flying.clear();
    };
  }, []);

  const go = useCallback(
    (step: number) => {
      if (count < 2) return;
      setPage(([at]) => [
        (Math.min(at, count - 1) + step + count) % count,
        step,
      ]);
    },
    [count]
  );

  const noteRatio = useCallback((id: string, img: HTMLImageElement) => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const value = img.naturalWidth / img.naturalHeight;
    setRatios((known) => (known[id] ? known : { ...known, [id]: value }));
  }, []);

  useEffect(() => {
    if (closing || count < 2) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closing, count, go]);

  // Opening: before the first paint, so the photo never shows before its
  // copy lands.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const panel = root?.closest<HTMLElement>("[data-gallery-viewer]");
    if (!root || !panel) return;
    const frame = root.querySelector<HTMLElement>("[data-viewer-frame]");
    const from = opening.from;
    // Where the photo lands, measured before anything starts to move.
    const to = from && frame && onScreen(frame) ? boxOf(frame) : null;
    const running: Animation[] = [];

    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!panel.contains(document.activeElement)) {
          panel.focus({ preventScroll: true });
        }
      })
    );
    running.push(
      panel.animate(
        to
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: "scale(1.03)" },
              { opacity: 1, transform: "none" },
            ],
        { duration: to ? 360 : 420, easing: EASE }
      )
    );
    // The counter and the caption come up from below as the photo flies.
    root.querySelectorAll("[data-reveal]").forEach((el, i) => {
      running.push(
        el.animate(
          [
            { opacity: 0, transform: "translateY(40px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 680,
            delay: 160 + i * 80,
            easing: EASE,
            fill: "backwards",
          }
        )
      );
    });

    showHidden();
    if (!frame) {
      return () => running.forEach((animation) => animation.cancel());
    }
    if (!from || !to) {
      // No card to fly from: the photo grows in by itself.
      running.push(
        frame.animate(
          [
            { opacity: 0, transform: "scale(0.92)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: OPEN_MS, delay: 80, easing: EASE, fill: "backwards" }
        )
      );
      return () => running.forEach((animation) => animation.cancel());
    }

    // The card keeps its frame while its photo is away, so there's never two.
    cardsOf(photo.id, panel).forEach((card) => {
      const img = card.querySelector("img");
      if (!img) return;
      img.style.opacity = "0";
      hidden.current.add(img);
    });

    const { frame: copy } = flyingCopy(from.src, to, {
      radii: SQUARE,
      position: "50% 50%",
    });
    // The clip would cut the shadow off anyway.
    copy.style.boxShadow = "none";
    const flying = copies.current;
    flying.add(copy);
    panel.setAttribute("data-flying", "");
    const flight = copy.animate(
      [
        {
          transform: placeOnto(to, from.photo),
          clipPath: clipOnto(to, from.photo, from.clip, from.radii),
        },
        { transform: "none", clipPath: clipOnto(to, to, to, radiiOf(frame)) },
      ],
      { duration: OPEN_MS, easing: EASE }
    );
    running.push(flight);

    let cancelled = false;
    flight.finished
      // Swap only once the view's own photo has something to show.
      .then(() => loaded(frame.querySelector("img")))
      .then(() => {
        if (cancelled) return;
        panel.removeAttribute("data-flying");
        // The card's photo comes back under the glass as the copy fades.
        hidden.current.forEach((el) =>
          el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 300,
            easing: "ease-out",
          })
        );
        showHidden();
        return copy.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          easing: "ease-out",
        }).finished;
      })
      .catch(() => undefined)
      .finally(() => {
        copy.remove();
        flying.delete(copy);
      });

    return () => {
      cancelled = true;
      running.forEach((animation) => animation.cancel());
      copy.remove();
      flying.delete(copy);
      panel.removeAttribute("data-flying");
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Closing: the caption drops away and the photo flies home to its card
  // when both are on screen, its crop closing in; otherwise the view fades.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const panel = root?.closest<HTMLElement>("[data-gallery-viewer]");
    if (!closing || !root || !panel) return;
    dropCopies();
    panel.removeAttribute("data-flying");
    panel.style.pointerEvents = "none";

    const frame = root.querySelector<HTMLElement>(
      `[data-viewer-frame="${CSS.escape(photo.id)}"]`
    );
    const img = frame?.querySelector("img");
    const card = cardsOf(photo.id, panel).find((el) => onScreen(el));
    const cardImg = card?.querySelector("img");
    // Only a frame in the photo's own shape flies: one still waiting for its
    // photo is the whole stage.
    const fly = ratio && frame && img && card && cardImg && onScreen(frame);

    root.querySelectorAll("[data-reveal]").forEach((el) => {
      el.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(40px)" },
        ],
        { duration: 240, easing: "ease-in", fill: "forwards" }
      );
    });
    const panelOut = panel.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: fly ? CLOSE_MS : 320,
      easing: "ease-out",
      fill: "forwards",
    });

    if (!fly) {
      panelOut.finished.catch(() => undefined).finally(onClosed);
      return;
    }

    const start = boxOf(frame);
    const end = coverBox(cardImg, ratio);
    const { frame: copy } = flyingCopy(img.currentSrc || img.src, start, {
      radii: SQUARE,
      position: "50% 50%",
    });
    copy.style.boxShadow = "none";
    copies.current.add(copy);
    frame.style.opacity = "0";
    cardImg.style.opacity = "0";
    hidden.current.add(cardImg);
    copy
      .animate(
        [
          {
            transform: "none",
            clipPath: clipOnto(start, start, start, radiiOf(frame)),
          },
          {
            transform: placeOnto(start, end),
            clipPath: clipOnto(start, end, visibleBox(card), radiiOf(card)),
          },
        ],
        { duration: CLOSE_MS, easing: EASE_BACK, fill: "forwards" }
      )
      .finished.catch(() => undefined)
      .finally(() => {
        showHidden();
        dropCopies();
        onClosed();
      });
  }, [closing]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={rootRef} className="relative flex h-dvh w-full flex-col">
      <DialogPrimitive.Title className="sr-only">
        {photo.title}
      </DialogPrimitive.Title>

      <div className="flex h-20 shrink-0 items-center px-5 sm:h-24 sm:px-8">
        {count > 1 && (
          <p
            data-reveal
            className="text-sm font-semibold tracking-wider text-secondary-foreground tabular-nums"
          >
            <span className="text-pBlue">{pad(current + 1)}</span>
            <span aria-hidden className="mx-1.5 opacity-50">
              /
            </span>
            <span className="sr-only">of</span>
            {pad(count)}
          </p>
        )}
      </div>

      {/* The photo as large as the screen allows */}
      <div className="relative min-h-0 flex-1 px-4 select-none perspective-distant sm:px-8 md:px-24">
        <div className="relative h-full w-full [container-type:size]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={photo.id}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.55, ease: EASE_OUT }}
              drag={count > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              onDragEnd={(_, { offset, velocity }) => {
                const swipe = offset.x + velocity.x * 0.2;
                if (swipe < -100) go(1);
                else if (swipe > 100) go(-1);
              }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div
                data-viewer-frame={photo.id}
                className={
                  ratio
                    ? "relative overflow-hidden rounded-lg bg-brand-navy/5 shadow-2xl ring-1 ring-brand-navy/10 dark:bg-white/5 dark:ring-white/10"
                    : "relative h-full w-full"
                }
                // The photo's shape, as large as fits: the same place the
                // whole stage would show it in, so nothing moves once known.
                style={
                  ratio
                    ? {
                        aspectRatio: ratio,
                        width: `min(100cqw, ${ratio} * 100cqh)`,
                      }
                    : undefined
                }
              >
                <Image
                  src={photo.src}
                  alt={photo.title}
                  fill
                  sizes="100vw"
                  loading="eager"
                  draggable={false}
                  onLoad={(event) => noteRatio(photo.id, event.currentTarget)}
                  className={ratio ? "object-cover" : "object-contain"}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="relative shrink-0 px-16 pt-5 pb-8 text-center sm:pb-10 md:px-24">
        <div data-reveal className="mx-auto grid max-w-3xl">
          <AnimatePresence initial={false}>
            <motion.div
              key={photo.id}
              variants={caption}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: EASE_OUT }}
              // Stacked, so the old caption leaves where the new one arrives
              className="[grid-area:1/1]"
            >
              {photo.category && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-liteBlue/10 px-3 py-1.5 text-xs font-bold tracking-wider text-liteBlue uppercase">
                  <Tag size={12} aria-hidden />
                  {photo.category}
                </span>
              )}
              <p className="mt-3 line-clamp-2 text-lg leading-snug font-bold text-balance text-pBlue sm:text-2xl">
                {photo.title}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {count > 1 && (
        <>
          {/* Beside the caption on a phone, beside the photo from md up */}
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => go(-1)}
            className={`${ROUND_BUTTON} absolute bottom-8 left-3 z-10 sm:bottom-10 md:top-1/2 md:bottom-auto md:left-6 md:size-12 md:-translate-y-1/2`}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => go(1)}
            className={`${ROUND_BUTTON} absolute right-3 bottom-8 z-10 sm:bottom-10 md:top-1/2 md:right-6 md:bottom-auto md:size-12 md:-translate-y-1/2`}
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </>
      )}

      <button
        type="button"
        aria-label="Close"
        onClick={() => setClosing(true)}
        className={`${ROUND_BUTTON} absolute top-4 right-4 z-10 sm:top-6 sm:right-6`}
      >
        <X className="size-5" aria-hidden />
      </button>

      <div
        aria-hidden
        className="pointer-events-none invisible absolute size-0 overflow-hidden"
      >
        {neighbours.map((k) => (
          <div key={photos[k].id} className="relative size-px">
            <Image
              src={photos[k].src}
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              onLoad={(event) => noteRatio(photos[k].id, event.currentTarget)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Gallery photos full screen, opened from their cards (viewerOpening). Mark
 * each card's photo frame with data-gallery-photo={id} so the photo can fly
 * home to it on close. Render it only while a photo is open.
 */
const GalleryViewer = (props: GalleryViewerProps) =>
  props.photos.length > 0 ? (
    <DialogPrimitive.Root open>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          data-gallery-viewer
          aria-describedby={undefined}
          // Focus moves in once the motion has started (Viewer): focusing
          // now would make the browser lay the page out before the first
          // frame.
          onOpenAutoFocus={(event) => event.preventDefault()}
          // Only the close button shuts it.
          onEscapeKeyDown={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          // The news view's frosted glass: the page shows through, blurred.
          className="fixed inset-0 z-60 overflow-hidden bg-white/80 text-foreground outline-none backdrop-blur-xl dark:bg-brand-navy/80 [&[data-flying]_[data-viewer-frame]]:opacity-0"
        >
          <Viewer {...props} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  ) : null;

export default GalleryViewer;
