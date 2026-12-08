"use client";

import {
  boxOf,
  FlightStart,
  flyingCopy,
  loaded,
  onScreen,
  placeOnto,
  radiiCss,
  radiiOf,
  showInCarousel,
  startFrom,
} from "@/src/utils/flyTransition";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { INewsItem } from "../types";
import NewsArticle from "./NewsArticle";
import { NewsQuickViewContext, type OpenNews } from "./NewsLink";

// Clicking a story (NewsLink: the home carousel, the news page, related
// stories) opens it full screen over the page instead of leaving it, like
// the leadership messages: the card's photo flies to the left while the
// story comes up from below. The address becomes the story's own (a reload
// or a shared link opens the full page), Back closes it, and the photo flies
// home to its card. Motion that answers a click plays even when the system
// asks for reduced motion, like the rest of the site's transitions.

const OPEN_MS = 640;
const CLOSE_MS = 480;
// Quick to leave, long soft landing.
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_BACK = "cubic-bezier(0.32, 0.72, 0, 1)";
// Our mark in history.state. The entry keeps the router's own fields (__NA),
// so Next.js leaves the page underneath as it is on Back and Forward.
const HISTORY_KEY = "__newsView";
const SITE_NAME = "Bangladesh Navy Hydrographic & Oceanographic Center";

interface NewsView {
  id: string;
  /** The story as the card had it, shown while the full one loads. */
  news?: INewsItem;
  /** The card's photo at the click; absent when it can't fly. */
  from?: FlightStart;
  seq: number;
}

type Closing = { fly: boolean };
type OverlayState = { view: NewsView | null; closing: Closing | null };

/** A story the site has loaded already: its own, or in a list. */
const cachedNews = (queryClient: QueryClient, id: string) => {
  const own = queryClient.getQueryData<{ data?: INewsItem }>([
    "news-event-detail",
    id,
  ])?.data;
  if (own) return own;
  for (const queryKey of [["news-events-list"], ["news-events-related"]]) {
    for (const [, list] of queryClient.getQueriesData<{ data?: INewsItem[] }>({
      queryKey,
    })) {
      const found = Array.isArray(list?.data)
        ? list.data.find((item) => item.id === id)
        : undefined;
      if (found) return found;
    }
  }
  return undefined;
};

/** The story's photo frames on the page underneath. */
const cardFrames = (id: string, panel: Element) =>
  [
    ...document.querySelectorAll<HTMLElement>(
      `[data-news-image="${CSS.escape(id)}"]`
    ),
  ].filter((frame) => !panel.contains(frame));

interface StageProps {
  view: NewsView;
  closing: Closing | null;
  onClosed: () => void;
}

// The scrolling content and the motion. It finds the panel from its own
// element: Radix mounts the portal a render late, and a parent's refs aren't
// set yet when this runs, before the first paint.
function Stage({ view, closing, onClosed }: StageProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const firstSeq = useRef(view.seq);
  // Card photos hidden while their copy is up here, and copies in flight.
  const hidden = useRef(new Set<HTMLElement>());
  const copies = useRef(new Set<HTMLElement>());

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

  // Opening, or another story opened from inside: before the first paint, so
  // the article's photo never shows before its copy lands.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    const panel = scroller?.closest<HTMLElement>("[data-news-view]");
    if (!scroller || !panel) return;
    const opening = view.seq === firstSeq.current;
    scroller.scrollTop = 0;
    const target = scroller.querySelector<HTMLElement>("[data-news-frame]");
    // Where the photo lands, measured before anything starts to move.
    const to = view.from && target && onScreen(target) ? boxOf(target) : null;
    const running: Animation[] = [];

    if (opening) {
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
    }
    // The story comes up from below, one part after another, as the photo
    // flies to the left.
    scroller.querySelectorAll("[data-reveal]").forEach((el, i) => {
      running.push(
        el.animate(
          [
            { opacity: 0, transform: "translateY(56px)" },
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
    if (!target) {
      return () => running.forEach((animation) => animation.cancel());
    }
    if (!view.from || !to) {
      // No card to fly from: the photo comes in from the left by itself.
      running.push(
        target.animate(
          [
            { opacity: 0, transform: "translateX(-72px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 720, delay: 80, easing: EASE, fill: "backwards" }
        )
      );
      return () => running.forEach((animation) => animation.cancel());
    }

    // The card keeps its frame while its photo is away, so there's never two.
    cardFrames(view.id, panel).forEach((frame) => {
      const img = frame.querySelector("img");
      if (!img) return;
      img.style.opacity = "0";
      hidden.current.add(img);
    });

    const from = view.from;
    const radii = radiiOf(target);
    const {
      frame: copy,
      img,
      shade,
    } = flyingCopy(from.src, to, {
      radii,
      position: from.position,
      shade: from.shade,
    });
    const flying = copies.current;
    flying.add(copy);
    panel.setAttribute("data-flying", "");
    const scale = from.box.width / to.width;
    const flight = copy.animate(
      [
        {
          transform: placeOnto(to, from.box),
          borderRadius: radiiCss(from.radii, scale),
        },
        { transform: "none", borderRadius: radiiCss(radii) },
      ],
      { duration: OPEN_MS, easing: EASE }
    );
    running.push(flight);
    // The card's photo was drawn zoomed (hover): the copy starts that way.
    if (Math.abs(from.zoom - 1) > 0.005) {
      running.push(
        img.animate(
          [{ transform: `scale(${from.zoom})` }, { transform: "none" }],
          { duration: OPEN_MS, easing: EASE }
        )
      );
    }
    // The card's shading lifts as the photo leaves it.
    if (shade) {
      running.push(
        shade.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: OPEN_MS * 0.6,
          easing: "ease-out",
          fill: "forwards",
        })
      );
    }

    let cancelled = false;
    flight.finished
      // Swap only once the article's own photo has something to show.
      .then(() => loaded(target.querySelector("img")))
      .then(() => {
        if (cancelled) return;
        panel.removeAttribute("data-flying");
        // The card's photo comes back under the scrim as the copy fades.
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
  }, [view.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  // Closing: the story drops away and the photo flies home to its card when
  // both are on screen; otherwise the view just fades.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    const panel = scroller?.closest<HTMLElement>("[data-news-view]");
    if (!closing || !scroller || !panel) return;
    dropCopies();
    panel.removeAttribute("data-flying");
    panel.style.pointerEvents = "none";

    const from = scroller.querySelector<HTMLElement>("[data-news-frame]");
    const start = from && onScreen(from) ? startFrom(from) : undefined;
    const frames = cardFrames(view.id, panel);
    // A card in a carousel turns into view first, so the photo can land.
    if (closing.fly && start) frames.forEach(showInCarousel);
    const card = frames.find((frame) => onScreen(frame));
    const end = card ? startFrom(card) : undefined;
    const fly = closing.fly && from && start && card && end;

    scroller.querySelectorAll("[data-reveal]").forEach((el) => {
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

    const { frame: copy, shade } = flyingCopy(start.src, start.box, {
      radii: start.radii,
      position: start.position,
      shade: end.shade,
    });
    copies.current.add(copy);
    from.style.opacity = "0";
    const cardImg = card.querySelector("img");
    if (cardImg) {
      cardImg.style.opacity = "0";
      hidden.current.add(cardImg);
    }
    const scale = end.box.width / start.box.width;
    shade?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: CLOSE_MS,
      easing: "ease-in",
      fill: "forwards",
    });
    copy
      .animate(
        [
          { transform: "none", borderRadius: radiiCss(start.radii) },
          {
            transform: placeOnto(start.box, end.box),
            borderRadius: radiiCss(end.radii, scale),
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
    <div
      ref={scrollRef}
      className="relative h-dvh w-full overflow-y-auto overscroll-contain scrollbar-modern"
    >
      <NewsArticle key={view.id} id={view.id} placeholder={view.news} />
    </div>
  );
}

interface NewsQuickViewDialogProps {
  view: NewsView;
  closing: Closing | null;
  /** Close button or Escape. */
  onDismiss: () => void;
  /** A link in the story leads to another page. */
  onLinkClick: () => void;
  /** The closing motion has finished: unmount. */
  onClosed: () => void;
}

/** A story over the whole screen, on frosted glass like the leadership
 *  messages: the page shows through, blurred. Light or navy with the theme. */
const NewsQuickViewDialog = ({
  view,
  closing,
  onDismiss,
  onLinkClick,
  onClosed,
}: NewsQuickViewDialogProps) => (
  <DialogPrimitive.Root open onOpenChange={(open) => !open && onDismiss()}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Content
        data-news-view
        aria-describedby={undefined}
        // Focus moves in once the motion has started (Stage): focusing now
        // would make the browser lay the page out before the first frame.
        onOpenAutoFocus={(event) => event.preventDefault()}
        // Links in the story go to other pages: the view gets out of the way.
        onClick={(event) => {
          const link = (event.target as Element).closest("a[href]");
          if (
            link &&
            !event.defaultPrevented &&
            !event.metaKey &&
            !event.ctrlKey &&
            !event.shiftKey &&
            link.getAttribute("target") !== "_blank" &&
            link.getAttribute("href")?.startsWith("/")
          ) {
            onLinkClick();
          }
        }}
        // A little more opaque and blurred than the leadership view's glass:
        // the pages under a story are busier, and it's longer to read.
        className="fixed inset-0 z-60 overflow-hidden bg-white/80 text-foreground outline-none backdrop-blur-xl dark:bg-brand-navy/80 [&[data-flying]_[data-news-frame]]:opacity-0"
      >
        <DialogPrimitive.Title className="sr-only">
          {view.news?.titleEn ?? "News story"}
        </DialogPrimitive.Title>
        <Stage view={view} closing={closing} onClosed={onClosed} />
        <DialogPrimitive.Close
          aria-label="Close"
          className="absolute top-4 right-4 z-10 grid size-11 cursor-pointer place-items-center rounded-full border border-brand-navy/15 bg-white/70 text-brand-navy transition-[background-color,scale] hover:bg-white focus-visible:ring-2 focus-visible:ring-sky-500/70 focus-visible:outline-none active:scale-95 sm:top-6 sm:right-6 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 dark:focus-visible:ring-sky-300/70"
        >
          <X className="size-5" aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

/**
 * Lets every NewsLink on the public pages open its story over the page.
 * Mounted once, in the public layout.
 */
export const NewsQuickViewProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const queryClient = useQueryClient();
  const pathname = usePathname();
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

  const show = useCallback(
    (id: string, given: INewsItem | undefined, frame: HTMLElement | null) => {
      if (!overlayRef.current.view) pageTitle.current = document.title;
      const news = given ?? cachedNews(queryClient, id);
      if (news) {
        ownTitle.current = `${news.titleEn} | ${SITE_NAME}`;
        document.title = ownTitle.current;
      }
      seq.current += 1;
      setOverlay({
        view: {
          id,
          news,
          from: frame && onScreen(frame) ? startFrom(frame) : undefined,
          seq: seq.current,
        },
        closing: null,
      });
    },
    [queryClient]
  );

  const open = useCallback<OpenNews>(
    (news, frame) => {
      const state = window.history.state as Record<string, unknown> | null;
      // Only with the router's fields: without them Next.js would treat the
      // entry as a navigation.
      if (state?.__NA) {
        const entry = { ...state, [HISTORY_KEY]: news.id };
        const url = `/about/news/${news.id}`;
        // A story opened from inside the view takes the last one's place.
        if (overlayRef.current.view && state[HISTORY_KEY]) {
          window.history.replaceState(entry, "", url);
        } else {
          window.history.pushState(entry, "", url);
        }
      }
      show(news.id, news, frame);
    },
    [show]
  );

  /** Closes, the photo flying home when `fly` and it can. */
  const close = useCallback((fly: boolean) => {
    setOverlay((current) =>
      current.view && !current.closing
        ? { ...current, closing: { fly } }
        : current
    );
  }, []);

  // Close button or Escape: leave the history entry too.
  const dismiss = useCallback(() => {
    const { view, closing } = overlayRef.current;
    if (!view || closing) return;
    const state = window.history.state as Record<string, unknown> | null;
    if (state?.[HISTORY_KEY]) {
      goingBack.current = true;
      window.history.back();
    }
    close(true);
  }, [close]);

  const finished = useCallback(() => {
    setOverlay({ view: null, closing: null });
    if (document.title === ownTitle.current) {
      document.title = pageTitle.current;
    }
  }, []);

  // Back closes the story; Forward onto one of its entries opens it again.
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      if (goingBack.current) {
        goingBack.current = false;
        return;
      }
      const id = (event.state as Record<string, unknown> | null)?.[HISTORY_KEY];
      if (typeof id !== "string") {
        close(true);
        return;
      }
      const { view, closing } = overlayRef.current;
      if (view?.id === id && !closing) return;
      show(
        id,
        undefined,
        document.querySelector<HTMLElement>(
          `[data-news-image="${CSS.escape(id)}"]`
        )
      );
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [close, show]);

  // The page changed under an open story (a link in it was followed): the
  // story fades away; there's no card to fly home to.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    if (overlayRef.current.view) close(false);
  }, [pathname, close]);

  return (
    <NewsQuickViewContext.Provider value={open}>
      {children}
      {overlay.view && (
        <NewsQuickViewDialog
          view={overlay.view}
          closing={overlay.closing}
          onDismiss={dismiss}
          onLinkClick={() => close(false)}
          onClosed={finished}
        />
      )}
    </NewsQuickViewContext.Provider>
  );
};
