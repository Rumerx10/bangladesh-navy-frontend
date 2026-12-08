"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/src/lib/utils";
import LeaderCard, { CardSeat, LeaderCardSkeleton } from "./LeaderCard";
import LeaderMessageOverlay, {
  Closing,
  LeaderView,
} from "./LeaderMessageOverlay";
import { ILeaderMessage, useLeaders } from "./leaders";
import { onScreen, startFrom } from "./portraitFlight";

// Our mark in history.state. The entry keeps the router's own fields (__NA),
// so Next.js leaves the page underneath as it is on Back and Forward.
const HISTORY_KEY = "__leaderMessage";
const SITE_NAME = "Bangladesh Navy Hydrographic & Oceanographic Center";

/** Seats in order of rank: the head in the middle, the next on his left,
 *  the third on his right. */
const SEATS: CardSeat[] = ["center", "left", "right"];

/** Each heading line rises in turn. */
const RISE =
  "animate-in fade-in-0 slide-in-from-bottom-3 duration-700 ease-out [--tw-animation-fill-mode:both]";

type OverlayState = { view: LeaderView | null; closing: Closing | null };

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

  const show = useCallback(
    (leader: ILeaderMessage, frame: HTMLElement | null) => {
      if (!overlayRef.current.view) pageTitle.current = document.title;
      ownTitle.current = `Message from the ${leader.role} | ${SITE_NAME}`;
      document.title = ownTitle.current;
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

  // While a message is open the page's heading and cards step back, so only
  // the chart backdrop (and its compass) shows through the glass. They come
  // back as it closes, ready for the photo to land.
  const covered = overlay.view !== null && overlay.closing === null;

  return (
    <>
      <div
        className={cn(
          "transition-opacity duration-300 ease-out",
          covered && "pointer-events-none opacity-0"
        )}
      >
        <div className="text-center">
          <h1
            className={cn(
              "mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl",
              RISE,
              "delay-100"
            )}
          >
            Leadership{" "}
            <span className="text-sky-600 dark:text-sky-300">Message</span>
          </h1>
          <p
            className={cn(
              "mx-auto mt-3 max-w-xl text-base leading-relaxed text-secondary-foreground dark:text-white/70",
              RISE,
              "delay-200"
            )}
          >
            Words from the leaders of the Bangladesh Navy and its hydrographic
            service. Choose one to read the full message.
          </p>
        </div>

        <ul className="mt-12 flex flex-wrap items-stretch justify-center gap-8 lg:mt-16 lg:grid lg:grid-cols-[repeat(3,auto)] lg:items-center lg:gap-10">
          {leaders.map((leader, index) => (
            <LeaderCard
              key={leader.id}
              leader={leader}
              index={index}
              position={index + 1}
              seat={SEATS[index] ?? "right"}
              featured={index === 0}
              onOpen={open}
            />
          ))}
          {isLoading && (
            <LeaderCardSkeleton seat={SEATS[leaders.length] ?? "right"} />
          )}
        </ul>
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
