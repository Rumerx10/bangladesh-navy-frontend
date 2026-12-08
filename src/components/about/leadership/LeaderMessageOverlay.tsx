"use client";

import { sanitizeRichText } from "@/src/utils/sanitize";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Quote, X } from "lucide-react";
import Image from "next/image";
import { memo, useEffect, useLayoutEffect, useRef } from "react";
import { SampleTag } from "./LeaderCard";
import { ILeaderMessage } from "./leaders";
import {
  boxOf,
  FlightStart,
  flyingCopy,
  loaded,
  onScreen,
  placeOnto,
  radiusOf,
} from "./portraitFlight";

// The portrait flies out of its card into the view, and back on close.
// Motion that answers a click plays even when the system asks for reduced
// motion, like the rest of the site's transitions.
const OPEN_MS = 640;
const CLOSE_MS = 480;
// Quick to leave, long soft landing.
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_BACK = "cubic-bezier(0.32, 0.72, 0, 1)";

export interface LeaderView {
  leader: ILeaderMessage;
  /** The card's portrait at the click; absent when it can't fly (a link
   *  straight to the message, or the card scrolled away). */
  from?: FlightStart;
  seq: number;
}

export type Closing = { fly: boolean };

const cardFrames = (id: string) =>
  document.querySelectorAll<HTMLElement>(
    `[data-leader-photo="${CSS.escape(id)}"]`
  );

/** The message itself; not drawn again when the view starts closing. */
const Message = memo(function Message({ leader }: { leader: ILeaderMessage }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-10 px-5 pt-20 pb-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-24">
      {/* The portrait (where the photo lands) stays in view beside a long
          message */}
      <div className="mx-auto w-full max-w-72 sm:max-w-sm lg:sticky lg:top-24 lg:max-w-none">
        <div
          data-portrait-frame
          className="relative aspect-4/5 overflow-hidden rounded-lg bg-brand-navy/5 shadow-2xl ring-1 ring-brand-navy/10 dark:bg-white/5 dark:ring-white/10"
        >
          <Image
            src={leader.photo}
            alt={leader.name}
            fill
            sizes="(max-width: 1024px) 384px, 460px"
            className="object-cover object-top"
          />
        </div>
        <div data-reveal="left" className="mt-5 text-center lg:text-left">
          <p className="text-lg font-bold">{leader.name}</p>
          <p className="mt-0.5 text-sm text-secondary-foreground dark:text-sky-200/80">
            {leader.designation}
          </p>
        </div>
      </div>

      <article className="min-w-0 lg:pt-6">
        <div data-reveal="right" className="flex flex-wrap items-center gap-3">
          <span
            aria-hidden
            className="h-px w-10 bg-sky-600/70 dark:bg-sky-300/70"
          />
          <p className="text-xs font-semibold tracking-[0.2em] text-sky-700 uppercase dark:text-sky-300">
            Message from the {leader.role}
          </p>
          {leader.isSample && <SampleTag />}
        </div>
        <div data-reveal="right" className="mt-6">
          <Quote
            aria-hidden
            className="size-12 text-sky-600/30 dark:text-sky-300/40"
          />
        </div>
        <div
          data-reveal="right"
          className="mt-4 text-base leading-relaxed text-secondary-foreground lg:text-lg dark:text-white/80 [&_a]:text-sky-700 [&_a]:underline dark:[&_a]:text-sky-300 [&_li]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-5 [&_p:last-child]:mb-0 [&_strong]:text-brand-navy dark:[&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{
            __html: sanitizeRichText(leader.messageHtml),
          }}
        />
        <footer
          data-reveal="right"
          className="mt-10 border-t border-brand-navy/10 pt-6 dark:border-white/10"
        >
          <p className="text-lg font-semibold italic">{leader.name}</p>
          <p className="mt-1 text-xs font-medium tracking-[0.14em] text-secondary-foreground uppercase dark:text-sky-200/70">
            {leader.designation}
          </p>
        </footer>
      </article>
    </div>
  );
});

interface StageProps {
  view: LeaderView;
  closing: Closing | null;
  onClosed: () => void;
  onDismiss: () => void;
}

// The scrolling content and the motion. It finds the panel from its own
// element: Radix mounts the portal a render late, and a parent's refs aren't
// set yet when this runs, before the first paint.
function Stage({ view, closing, onClosed, onDismiss }: StageProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  // The view covers the page, so its empty background works as an overlay:
  // pressed and released there (not the end of a text selection), it closes.
  const pressedOnBackground = useRef(false);
  const firstSeq = useRef(view.seq);
  // Card photos hidden while their copy is up here, and copies in flight.
  const hidden = useRef(new Set<HTMLElement>());
  const copies = useRef(new Set<HTMLElement>());

  const isBackground = (target: EventTarget) =>
    target === scrollRef.current ||
    target === scrollRef.current?.firstElementChild;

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

  // Opening: before the first paint, so the portrait never shows before its
  // copy lands. The photo comes in from its card (or from the left), the
  // message from the right.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    const panel = scroller?.closest<HTMLElement>("[data-leader-view]");
    if (!scroller || !panel) return;
    const opening = view.seq === firstSeq.current;
    scroller.scrollTop = 0;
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
          view.from
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, transform: "scale(1.03)" },
                { opacity: 1, transform: "none" },
              ],
          { duration: view.from ? 360 : 420, easing: EASE }
        )
      );
    }

    scroller.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el, i) => {
      const fromLeft = el.dataset.reveal === "left";
      running.push(
        el.animate(
          [
            {
              opacity: 0,
              transform: `translateX(${fromLeft ? -40 : 64}px)`,
            },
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
    const target = scroller.querySelector<HTMLElement>("[data-portrait-frame]");
    if (!target)
      return () => running.forEach((animation) => animation.cancel());

    if (!view.from || !onScreen(target)) {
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

    // The page shows through the glass, so the card's own photo hides only
    // while its copy flies: two photos at once would show.
    cardFrames(view.leader.id).forEach((frame) => {
      if (panel.contains(frame)) return;
      frame.style.opacity = "0";
      hidden.current.add(frame);
    });

    const from = view.from;
    const to = boxOf(target);
    const radius = radiusOf(target);
    const { frame: copy, img } = flyingCopy(from.src, to, radius);
    const flying = copies.current;
    flying.add(copy);
    panel.setAttribute("data-flying", "");
    const scale = from.box.width / to.width;
    const flight = copy.animate(
      [
        {
          transform: placeOnto(to, from.box),
          borderRadius: `${from.radius / scale}px`,
        },
        { transform: "none", borderRadius: `${radius}px` },
      ],
      { duration: OPEN_MS, easing: EASE }
    );
    running.push(flight);
    // The card's photo was drawn zoomed (hover): the copy starts that way.
    if (Math.abs(from.zoom - 1) > 0.005) {
      running.push(
        img.animate(
          [{ transform: `scale(${from.zoom})` }, { transform: "none" }],
          {
            duration: OPEN_MS,
            easing: EASE,
          }
        )
      );
    }

    let cancelled = false;
    flight.finished
      // Swap only once the portrait itself has something to show.
      .then(() => loaded(target.querySelector("img")))
      .then(() => {
        if (cancelled) return;
        panel.removeAttribute("data-flying");
        // The card's photo comes back under the glass as the copy fades.
        hidden.current.forEach((frame) =>
          frame.animate([{ opacity: 0 }, { opacity: 1 }], {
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

  // Closing: the message slides away and the portrait flies back into its
  // card when both are on screen; otherwise the view just fades.
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    const panel = scroller?.closest<HTMLElement>("[data-leader-view]");
    if (!closing || !scroller || !panel) return;
    dropCopies();
    panel.removeAttribute("data-flying");
    panel.style.pointerEvents = "none";

    const from = scroller.querySelector<HTMLElement>("[data-portrait-frame]");
    const card = [...cardFrames(view.leader.id)].find(
      (frame) => !panel.contains(frame) && onScreen(frame)
    );
    const fly = closing.fly && from && card && onScreen(from);

    scroller.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      const toLeft = el.dataset.reveal === "left";
      el.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: `translateX(${toLeft ? -24 : 40}px)` },
        ],
        { duration: 240, easing: "ease-in", fill: "forwards" }
      );
    });
    const panelOut = panel.animate(
      fly
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: "scale(0.98)" },
          ],
      {
        duration: fly ? 380 : 320,
        easing: fly ? "ease-out" : "ease-in",
        fill: "forwards",
      }
    );

    if (!fly) {
      panelOut.finished.catch(() => undefined).finally(onClosed);
      return;
    }

    const start = boxOf(from);
    const end = boxOf(card);
    const startRadius = radiusOf(from);
    const src = from.querySelector("img")?.currentSrc || view.leader.photo;
    const { frame: copy } = flyingCopy(src, start, startRadius);
    copies.current.add(copy);
    from.style.opacity = "0";
    card.style.opacity = "0";
    hidden.current.add(card);
    const scale = end.width / start.width;
    copy
      .animate(
        [
          { transform: "none", borderRadius: `${startRadius}px` },
          {
            transform: placeOnto(start, end),
            borderRadius: `${radiusOf(card) / scale}px`,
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
      onPointerDown={(event) => {
        pressedOnBackground.current = isBackground(event.target);
      }}
      onClick={(event) => {
        if (pressedOnBackground.current && isBackground(event.target)) {
          onDismiss();
        }
      }}
      // The blur is the panel's (LeaderMessageOverlay): one in here would
      // see only the panel's tint, and drop out while the panel fades.
      className="relative h-dvh w-full overflow-y-auto overscroll-contain scrollbar-modern"
    >
      <Message leader={view.leader} />
    </div>
  );
}

interface LeaderMessageOverlayProps {
  view: LeaderView;
  closing: Closing | null;
  /** Close button, Escape or a click on the background. */
  onDismiss: () => void;
  /** The closing motion has finished: unmount. */
  onClosed: () => void;
}

/** A leader's full message over the whole screen, on frosted glass that
 *  lets the page (and its compass) show through blurred: the portrait on the
 *  left, the message on the right. Light or navy with the site theme. */
const LeaderMessageOverlay = ({
  view,
  closing,
  onDismiss,
  onClosed,
}: LeaderMessageOverlayProps) => (
  <DialogPrimitive.Root open onOpenChange={(open) => !open && onDismiss()}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Content
        data-leader-view
        aria-describedby={undefined}
        // Focus moves in once the motion has started (Stage): focusing now
        // would make the browser lay the page out before the first frame.
        onOpenAutoFocus={(event) => event.preventDefault()}
        // Solid at the top, so the site header doesn't show through the glass
        className="fixed inset-0 z-60 overflow-hidden bg-linear-to-b from-white from-15% via-white/80 via-30% to-white/70 text-brand-navy outline-none backdrop-blur-sm dark:from-brand-navy dark:via-brand-navy/80 dark:to-brand-navy/70 dark:text-white [&[data-flying]_[data-portrait-frame]]:opacity-0"
      >
        <DialogPrimitive.Title className="sr-only">
          Message from the {view.leader.role}
        </DialogPrimitive.Title>
        <Stage
          view={view}
          closing={closing}
          onClosed={onClosed}
          onDismiss={onDismiss}
        />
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

export default LeaderMessageOverlay;
