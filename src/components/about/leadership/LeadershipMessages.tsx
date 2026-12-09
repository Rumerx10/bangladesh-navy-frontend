"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { EffectCoverflow, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper/types";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import { cn } from "@/src/lib/utils";
import LeaderCard, { LeaderCardSkeleton } from "./LeaderCard";
import LeaderMessageOverlay, {
  Closing,
  LeaderView,
} from "./LeaderMessageOverlay";
import { ILeaderMessage, useLeaders } from "./leaders";
import { onScreen, startFrom } from "@/src/utils/flyTransition";

// Our mark in history.state. The entry keeps the router's own fields (__NA),
// so Next.js leaves the page underneath as it is on Back and Forward.
const HISTORY_KEY = "__leaderMessage";
const SITE_NAME = "Bangladesh Navy Hydrographic & Oceanographic Center";

type OverlayState = { view: LeaderView | null; closing: Closing | null };

/** Narrow on a phone; wide from sm, where the message runs beside the
 *  photo. Every card as tall as the tallest. Swiper's own styles beat
 *  plain utilities, hence the `!`. */
const SLIDE_CLASS = "h-auto! w-72! sm:w-136! lg:w-160!";

/** How the coverflow turns the side cards; the loading carousel copies it. */
const COVERFLOW = {
  rotate: 50,
  stretch: "-5%",
  depth: 250,
  modifier: 1,
  slideShadows: true,
} as const;

/** The loading carousel's cards: left, middle, right. */
const SKELETON_SIDES = [-1, 0, 1];

/** Swiper's coverflow transform for a card one place to the side (-1 on
 *  the left, 1 on the right). */
const sideTransform = (side: number) => {
  // The coverflow's offset from the centre, positive on the left
  const offset = -side;
  return `translate3d(${parseFloat(COVERFLOW.stretch) * offset}%, 0, ${-COVERFLOW.depth}px) rotateY(${COVERFLOW.rotate * offset}deg)`;
};

/**
 * The carousel while the biographies load, drawn without Swiper: three
 * skeleton cards where the coverflow puts them, the middle one in front
 * where position 1 will stand, with Swiper's slide shadows and dots. Swiper
 * lays itself out only once the page's scripts have run, so before them a
 * loading Swiper showed its cards in a flat row; this one is right from the
 * first paint.
 */
const CarouselSkeleton = () => (
  <div
    aria-hidden
    // 1200px, Swiper's perspective for 3D effects
    className="relative flex justify-center pt-4 pb-14 perspective-distant"
  >
    {SKELETON_SIDES.map((side) => (
      <div
        key={side}
        style={side === 0 ? undefined : { transform: sideTransform(side) }}
        // In 3D, so the turned cards' glass still blurs the page behind
        className={cn("relative shrink-0 transform-3d", SLIDE_CLASS)}
      >
        <LeaderCardSkeleton />
        {side !== 0 && (
          // Darker towards the outer edge
          <span
            className={cn(
              "absolute inset-0 rounded-lg",
              side < 0
                ? "bg-[linear-gradient(to_left,rgb(0_0_0/0.5),rgb(0_0_0/0))]"
                : "bg-[linear-gradient(to_right,rgb(0_0_0/0.5),rgb(0_0_0/0))]"
            )}
          />
        )}
      </div>
    ))}
    <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2">
      {SKELETON_SIDES.map((side) => (
        <span
          key={side}
          className={cn(
            "size-2 rounded-full",
            side === 0
              ? "bg-sky-500"
              : "scale-66 bg-[rgb(0_24_54/0.25)] dark:bg-white/25"
          )}
        />
      ))}
    </div>
  </div>
);

/** Turns the carousel to a leader's card at once, if it isn't already in
 *  the centre. */
const bringForward = (swiper: SwiperType | null, id: string) => {
  if (!swiper || swiper.destroyed) return;
  const position = swiper.slides.findIndex((slide) =>
    slide.querySelector(`[data-leader-photo="${CSS.escape(id)}"]`)
  );
  if (position >= 0 && position !== swiper.activeIndex) {
    swiper.slideTo(position, 0);
  }
};

/**
 * The leadership's messages as cards. Clicking one opens the full message
 * over the page: the portrait flies out of the card, the message slides in,
 * and on close the portrait flies back. The address becomes
 * `?leader=<id>`, so Back closes it, and a link with it opens that message
 * straight away.
 */
const LeadershipMessages = () => {
  const { leaders, isLoading } = useLeaders();
  const [overlay, setOverlay] = useState<OverlayState>({
    view: null,
    closing: null,
  });
  // Read by history and dismiss handlers, which outlive a render.
  const overlayRef = useRef(overlay);
  useLayoutEffect(() => {
    overlayRef.current = overlay;
  });
  const seq = useRef(0);
  // The page's title, put back on close unless something else changed it.
  const pageTitle = useRef("");
  const ownTitle = useRef("");
  // Set while our own history.back() is on its way, so its popstate isn't
  // read as the visitor pressing Back.
  const goingBack = useRef(false);
  const swiperRef = useRef<SwiperType | null>(null);

  // The leaders come in position order; on the carousel position 1 stands in
  // the middle, 2 on its left and 3 on its right, the rest after.
  const slides = useMemo(() => {
    const [head, second, ...rest] = leaders;
    return [second, head, ...rest].filter((leader) => leader !== undefined);
  }, [leaders]);
  const headSlide = Math.max(0, slides.indexOf(leaders[0]));

  const show = useCallback(
    (leader: ILeaderMessage, frame: HTMLElement | null) => {
      if (!overlayRef.current.view) pageTitle.current = document.title;
      ownTitle.current = `Message from the ${leader.role} | ${SITE_NAME}`;
      document.title = ownTitle.current;
      // The carousel turns to this leader under the view, so the photo flies
      // back to a card facing the screen (measured after the turn).
      bringForward(swiperRef.current, leader.id);
      seq.current += 1;
      setOverlay({
        view: {
          leader,
          from: frame && onScreen(frame) ? startFrom(frame) : undefined,
          seq: seq.current,
        },
        closing: null,
      });
    },
    []
  );

  const open = useCallback(
    (leader: ILeaderMessage, frame: HTMLElement | null) => {
      const state = window.history.state as Record<string, unknown> | null;
      // Only with the router's fields: without them Next.js would treat the
      // entry as a navigation.
      if (state?.__NA) {
        const entry = { ...state, [HISTORY_KEY]: leader.id };
        const url = `${window.location.pathname}?leader=${leader.id}`;
        if (overlayRef.current.view && state[HISTORY_KEY]) {
          window.history.replaceState(entry, "", url);
        } else {
          window.history.pushState(entry, "", url);
        }
      }
      show(leader, frame);
    },
    [show]
  );

  /** Closes, the portrait flying back into its card when it can. */
  const close = useCallback(() => {
    setOverlay((current) =>
      current.view && !current.closing
        ? { ...current, closing: { fly: true } }
        : current
    );
  }, []);

  // Close button, Escape or a click on the background: leave the history
  // entry too.
  const dismiss = useCallback(() => {
    const { view, closing } = overlayRef.current;
    if (!view || closing) return;
    const state = window.history.state as Record<string, unknown> | null;
    if (state?.[HISTORY_KEY]) {
      goingBack.current = true;
      window.history.back();
    } else if (new URLSearchParams(window.location.search).has("leader")) {
      // Opened from a link straight to the message: take it off the address
      // without leaving the page.
      window.history.replaceState(state, "", window.location.pathname);
    }
    close();
  }, [close]);

  const finished = useCallback(() => {
    setOverlay({ view: null, closing: null });
    if (document.title === ownTitle.current) {
      document.title = pageTitle.current;
    }
  }, []);

  // Back closes the message; Forward onto one of its entries opens it again.
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      if (goingBack.current) {
        goingBack.current = false;
        return;
      }
      const id = (event.state as Record<string, unknown> | null)?.[HISTORY_KEY];
      const leader = leaders.find((item) => item.id === id);
      if (!leader) {
        close();
        return;
      }
      const { view, closing } = overlayRef.current;
      if (view?.leader.id === leader.id && !closing) return;
      show(
        leader,
        document.querySelector<HTMLElement>(
          `[data-leader-photo="${CSS.escape(leader.id)}"]`
        )
      );
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [leaders, close, show]);

  // A link straight to a message (?leader=cns, from a new tab, the home page
  // or the old Chief Hydrographer address) opens it once its data is in.
  const deepLinked = useRef(false);
  useEffect(() => {
    if (deepLinked.current) return;
    const id = new URLSearchParams(window.location.search).get("leader");
    const leader = leaders.find((item) => item.id === id);
    if (!leader) {
      // The Chief Hydrographer's message may still be on its way.
      if (!id || !isLoading) deepLinked.current = true;
      return;
    }
    // A frame later, so the page underneath has painted first.
    const frame = requestAnimationFrame(() => {
      deepLinked.current = true;
      show(leader, null);
    });
    return () => cancelAnimationFrame(frame);
  }, [leaders, isLoading, show]);

  // While a message is open the cards step back, so they don't show through
  // the glass behind it. They come back as it closes, ready for the photo to
  // land.
  const covered = overlay.view !== null && overlay.closing === null;

  return (
    <>
      <div
        className={cn(
          "transition-opacity duration-300 ease-out",
          covered && "pointer-events-none opacity-0"
        )}
      >
        {/* A coverflow starting on position 1: the centred card faces the
            screen, the others turn away and recede, all the same size.
            Pushed well back, so the near edges of the wide side cards come
            no taller than the centred one, and they run on past the
            container to the screen's edges. In 3D the track and the slides
            are flat layers that would catch the pointer in front of
            whatever is turned or tilted behind them, so they ignore it and
            each card takes it back (LeaderCard); drags still reach Swiper
            from the cards. Swiper starts only once the biographies are in,
            as it reads initialSlide just the once. */}
        {isLoading ? (
          <CarouselSkeleton />
        ) : (
          <Swiper
            effect="coverflow"
            grabCursor
            centeredSlides
            slidesPerView="auto"
            initialSlide={headSlide}
            coverflowEffect={COVERFLOW}
            pagination={{ dynamicBullets: true, clickable: true }}
            modules={[EffectCoverflow, Pagination]}
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
              // Swiper renders the track itself, so it's styled here
              swiper.wrapperEl.style.pointerEvents = "none";
            }}
            className="overflow-visible! pt-4! pb-14! [--swiper-pagination-bullet-inactive-color:rgb(0_24_54)] [--swiper-pagination-bullet-inactive-opacity:0.25] [--swiper-pagination-color:rgb(14_165_233)] dark:[--swiper-pagination-bullet-inactive-color:rgb(255_255_255)] [&_.swiper-slide-shadow-left]:rounded-lg [&_.swiper-slide-shadow-right]:rounded-lg"
          >
            {slides.map((leader, index) => (
              <SwiperSlide key={leader.id} className={SLIDE_CLASS}>
                <LeaderCard leader={leader} index={index} onOpen={open} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>

      {overlay.view && (
        <LeaderMessageOverlay
          view={overlay.view}
          closing={overlay.closing}
          onDismiss={dismiss}
          onClosed={finished}
        />
      )}
    </>
  );
};

export default LeadershipMessages;
