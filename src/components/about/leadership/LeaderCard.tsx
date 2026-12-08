"use client";

import { trackPointer } from "@/src/components/layout/rootLayout/Header/desktop-nav/kit";
import { cn } from "@/src/lib/utils";
import { htmlToPlainText } from "@/src/utils/sanitize";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
  type Transition,
  type Variants,
} from "framer-motion";
import { ArrowRight, Quote } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  MouseEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { useSwiper, useSwiperSlide } from "swiper/react";
import { ILeaderMessage } from "./leaders";

// The centred card tilts under the pointer in 3D, its photo and text
// floating above it, as on the home page's Quick Access tiles.
const TILT_SPRING = { stiffness: 220, damping: 20, mass: 0.5 };

/** How far, in px, the edge under the pointer sinks. The angle follows from
 *  the card's size, so the wide card turns no stiffer than the narrow one. */
const TILT_TRAVEL = 30;
const MAX_TILT = 8;

/** How high, in px, the photo and the text float above the card. */
const PHOTO_DEPTH = 40;
const TEXT_DEPTH = 20;

const sinDeg = (deg: number) => Math.sin((deg * Math.PI) / 180);

/** The tilt angle that sinks an edge `TILT_TRAVEL` px on a card this size. */
const tiltFor = (size: number) =>
  Math.min(MAX_TILT, ((2 * TILT_TRAVEL) / size) * (180 / Math.PI));

/** The shift of a layer floating `depth` px above the card at this tilt:
 *  what true 3D shows, without translateZ scaling the layer outwards. */
const useFloat = (
  rotateX: MotionValue<number>,
  rotateY: MotionValue<number>,
  depth: number
) => ({
  x: useTransform(rotateY, (deg) => depth * sinDeg(deg)),
  y: useTransform(rotateX, (deg) => -depth * sinDeg(deg)),
});

/** Marks stand-in text, so it isn't mistaken for a published message. */
export const SampleTag = () => (
  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold tracking-wider text-brand-navy uppercase">
    Sample
  </span>
);

/** How many lines of text fit in a box whose height the card sets (the
 *  text is out of the flow, so it doesn't stretch the box), for a clamp
 *  that ends in an ellipsis just where the card does. */
const useLinesThatFit = () => {
  const box = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<number>();
  useLayoutEffect(() => {
    const element = box.current;
    const text = element?.firstElementChild;
    if (!element || !text) return;
    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
      if (lineHeight > 0) {
        setLines(Math.max(1, Math.floor(element.clientHeight / lineHeight)));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [box, lines] as const;
};

interface LeaderCardProps {
  leader: ILeaderMessage;
  index: number;
  /** Opens the message over the page, the photo flying out of `frame`. */
  onOpen: (leader: ILeaderMessage, frame: HTMLElement | null) => void;
}

/** A leader's card: a slide in the coverflow. The centred card opens its
 *  message over the page; a card to the side comes to the centre first, so
 *  the photo always flies from a card facing the screen. A new-tab click
 *  follows the link, which opens the message there. */
const LeaderCard = ({ leader, index, onOpen }: LeaderCardProps) => {
  const swiper = useSwiper();
  const { isActive } = useSwiperSlide();
  const excerpt = useMemo(
    () => htmlToPlainText(leader.messageHtml),
    [leader.messageHtml]
  );
  const [excerptBox, lines] = useLinesThatFit();

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, TILT_SPRING);
  const rotateY = useSpring(tiltY, TILT_SPRING);
  const photoFloat = useFloat(rotateX, rotateY, PHOTO_DEPTH);
  const textFloat = useFloat(rotateX, rotateY, TEXT_DEPTH);

  const settle = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  // Turned away from the centre, it lies flat again
  useEffect(() => {
    if (isActive) return;
    tiltX.set(0);
    tiltY.set(0);
  }, [isActive, tiltX, tiltY]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    trackPointer(event);
    // Only the centred card tilts: the side ones are turned already. And
    // only under a mouse: a finger on it is swiping.
    if (!isActive || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    // The side under the pointer presses away, as if pushed
    tiltX.set(-y * 2 * tiltFor(box.height));
    tiltY.set(x * 2 * tiltFor(box.width));
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    if (!isActive) {
      const slide = event.currentTarget.closest<HTMLElement>(".swiper-slide");
      const position = slide ? swiper.slides.indexOf(slide) : -1;
      if (position >= 0) swiper.slideTo(position);
      return;
    }
    // Flat again by the time the photo flies back into it
    settle();
    onOpen(
      leader,
      event.currentTarget.querySelector<HTMLElement>("[data-leader-photo]")
    );
  };

  // The card rises into place as it fades in. The fade is on its layers,
  // not on the card: a fading parent leaves the glass nothing to blur but
  // itself until the fade ends.
  const enter: Transition = {
    duration: 0.8,
    delay: 0.25 + index * 0.12,
    ease: [0.22, 1, 0.36, 1],
  };
  const fadeIn: Variants = {
    hidden: { opacity: 0 },
    shown: { opacity: 1, transition: enter },
  };

  return (
    // 3D all the way down from Swiper's slide (`transform-3d`, and nothing
    // that flattens: isolation, opacity, overflow or filters), so the glass
    // is a layer of the coverflow's 3D scene and blurs the page behind it.
    // Anything flattening in between left it nothing to blur.
    <motion.div
      initial="hidden"
      animate="shown"
      variants={{ hidden: { y: 40 }, shown: { y: 0, transition: enter } }}
      className="relative h-full transform-3d"
    >
      {/* Tilts in the coverflow's own perspective. Every layer tilts with
          it, a pixel apart in depth, so they never cut through each other.
          The card alone takes the pointer: the flat layers around it ignore
          it (see LeadershipMessages), or the half tilting away would slip
          behind them and the card lose the pointer it is following. */}
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={settle}
        style={{ rotateX, rotateY }}
        className={cn(
          "group/card pointer-events-auto relative h-full rounded-lg transition-shadow duration-500 transform-3d [--spot-x:50%] [--spot-y:50%]",
          isActive
            ? "shadow-[0_40px_70px_-30px_rgb(0_24_54/0.5)] dark:shadow-[0_45px_80px_-35px_rgb(0_0_0/0.9)]"
            : "shadow-[0_30px_60px_-30px_rgb(0_24_54/0.4)] dark:shadow-[0_40px_70px_-35px_rgb(0_0_0/0.85)]"
        )}
      >
        {/* The centred card is lit from behind */}
        <motion.span
          aria-hidden
          variants={fadeIn}
          className="pointer-events-none absolute -inset-3 -z-10 -translate-z-px"
        >
          <span
            className={cn(
              "absolute inset-0 rounded-2xl bg-sky-400/30 blur-2xl transition-opacity duration-500 dark:bg-sky-400/25",
              isActive ? "opacity-100" : "opacity-0"
            )}
          />
        </motion.span>
        {/* Frosted glass */}
        <motion.span
          aria-hidden
          variants={fadeIn}
          className={cn(
            "absolute inset-0 rounded-[inherit] bg-linear-to-b from-white/85 to-white/60 ring-1 backdrop-blur-xs transition-shadow duration-500 dark:from-white/15 dark:to-white/5",
            isActive
              ? "ring-sky-500/50 dark:ring-sky-300/50"
              : "ring-brand-navy/10 dark:ring-white/15"
          )}
        />
        {/* On a phone the message's opening sits under the name; from sm
            the card widens and it runs beside the photo */}
        <motion.div
          variants={fadeIn}
          className="relative h-full rounded-[inherit] translate-z-px"
        >
          <Link
            href={`/about/leadership-message?leader=${leader.id}`}
            scroll={false}
            onClick={handleClick}
            aria-label={`Read the message from the ${leader.role}, ${leader.name}`}
            className="group relative flex h-full flex-col gap-x-6 rounded-[inherit] p-3 focus-visible:ring-2 focus-visible:ring-sky-500/70 focus-visible:outline-none sm:flex-row dark:focus-visible:ring-sky-300/70"
          >
            <div className="shrink-0 sm:w-52 lg:w-60">
              <motion.div
                data-leader-photo={leader.id}
                style={photoFloat}
                className="relative aspect-4/5 overflow-hidden rounded-md bg-brand-navy shadow-[0_24px_40px_-24px_rgb(0_0_0/0.9)]"
              >
                <Image
                  src={leader.photo}
                  alt=""
                  fill
                  sizes="(max-width: 639px) 264px, (max-width: 1023px) 208px, 240px"
                  className="object-cover object-top transition-transform duration-500 group-hover/card:scale-[1.04]"
                />
              </motion.div>

              <motion.div style={textFloat} className="px-2 pt-4 pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-sky-700 uppercase dark:text-sky-300">
                    {leader.role}
                  </p>
                  {leader.isSample && <SampleTag />}
                </div>
                <h2 className="mt-1.5 text-lg leading-snug font-bold text-brand-navy dark:text-white">
                  {leader.name}
                </h2>
              </motion.div>
            </div>

            {/* The message's opening, as much as the card's height holds,
              cut off with an ellipsis */}
            <motion.div
              style={textFloat}
              className="flex min-w-0 flex-1 flex-col px-2 pt-2 pb-2 sm:px-0 sm:pt-1 sm:pr-2"
            >
              <Quote
                aria-hidden
                className="hidden size-8 shrink-0 text-sky-600/30 sm:block dark:text-sky-300/40"
              />
              <div
                ref={excerptBox}
                className="relative min-h-18 flex-1 sm:mt-3"
              >
                <p
                  className="absolute inset-x-0 top-0 line-clamp-3 text-sm leading-6 text-secondary-foreground dark:text-white/75"
                  style={lines ? { WebkitLineClamp: String(lines) } : undefined}
                >
                  {excerpt}
                </p>
              </div>
              <span className="mt-3 flex items-center gap-2 border-t border-brand-navy/10 pt-3 text-sm font-medium text-secondary-foreground transition-colors group-hover:text-brand-navy dark:border-white/10 dark:text-white/70 dark:group-hover:text-white">
                Read the message
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </span>
            </motion.div>
          </Link>
        </motion.div>

        {/* Light catches the glass under the pointer… */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(260px_circle_at_var(--spot-x)_var(--spot-y),rgb(255_255_255/0.35),transparent_70%)] opacity-0 transition-opacity duration-300 translate-z-0.5 group-hover/card:opacity-100 dark:bg-[radial-gradient(260px_circle_at_var(--spot-x)_var(--spot-y),rgb(125_211_252/0.1),transparent_70%)]"
        />
        {/* …and runs along the edge */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(220px_circle_at_var(--spot-x)_var(--spot-y),rgb(2_132_199/0.65),transparent_70%)] p-px opacity-0 transition-opacity duration-300 translate-z-0.5 [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] group-hover/card:opacity-100 dark:bg-[radial-gradient(220px_circle_at_var(--spot-x)_var(--spot-y),rgb(125_211_252/0.7),transparent_70%)]"
        />
      </motion.div>
    </motion.div>
  );
};

/** Widths of the skeleton's message lines: as many show as the card has
 *  room for, three on a phone. */
const SKELETON_LINES = [
  "w-full",
  "w-11/12",
  "w-full",
  "w-4/5",
  "w-full",
  "w-11/12",
  "w-full",
  "w-5/6",
  "w-full",
  "w-3/4",
  "w-full",
  "w-2/3",
];

/** Holds a card's place while the API answers, laid out as one: the photo
 *  with the role and name under it, and the message beside it (under it on
 *  a phone) ending in the link, at the same heights, so nothing jumps when
 *  the cards come in. */
export const LeaderCardSkeleton = () => (
  <div
    aria-hidden
    className="flex h-full animate-pulse flex-col gap-x-6 rounded-lg bg-white/60 p-3 ring-1 ring-brand-navy/10 backdrop-blur-xs sm:flex-row dark:bg-white/8 dark:ring-white/10"
  >
    <div className="shrink-0 sm:w-52 lg:w-60">
      <div className="aspect-4/5 rounded-md bg-brand-navy/10 dark:bg-white/10" />
      <div className="px-2 pt-4 pb-2">
        <div className="flex h-4 items-center">
          <div className="h-2.5 w-28 rounded bg-brand-navy/15 dark:bg-white/15" />
        </div>
        <div className="mt-1.5 flex h-6 items-center">
          <div className="h-4 w-3/4 rounded bg-brand-navy/15 dark:bg-white/15" />
        </div>
      </div>
    </div>

    <div className="flex min-w-0 flex-1 flex-col px-2 pt-2 pb-2 sm:px-0 sm:pt-1 sm:pr-2">
      <div className="hidden size-8 rounded-md bg-brand-navy/10 sm:block dark:bg-white/10" />
      {/* Out of the flow like the real text, so the lines never make the
          card taller; the last ones fade, as if the text ran on */}
      <div className="relative min-h-18 flex-1 overflow-hidden sm:mt-3 sm:mask-[linear-gradient(to_bottom,#000_70%,transparent)]">
        <div className="absolute inset-x-0 top-0 space-y-3 pt-1.5">
          {SKELETON_LINES.map((width, line) => (
            <div
              key={line}
              className={cn(
                "h-3 rounded bg-brand-navy/10 dark:bg-white/10",
                width
              )}
            />
          ))}
        </div>
      </div>
      <div className="mt-3 flex h-5 items-center border-t border-brand-navy/10 pt-3 box-content dark:border-white/10">
        <div className="h-3 w-32 rounded bg-brand-navy/15 dark:bg-white/15" />
      </div>
    </div>
  </div>
);

export default LeaderCard;
