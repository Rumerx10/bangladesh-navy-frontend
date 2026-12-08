"use client";

import TiltCard, {
  TiltGlare,
  TiltLayer,
} from "@/src/components/shared/TiltCard";
import { cn } from "@/src/lib/utils";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MouseEvent } from "react";
import { ILeaderMessage } from "./leaders";

/** Where a card stands on desktop: the head in the middle, the next in rank
 *  on the left, the third on the right. */
export type CardSeat = "center" | "left" | "right";

// Desktop is a three-column grid placed by seat. Below it the list wraps in
// rank order: the head alone on top on tablets, then the other two side by
// side; one column on phones.
const SEAT_CLASS: Record<CardSeat, string> = {
  center: "w-full lg:col-start-2 lg:row-start-1 lg:w-auto lg:-translate-y-5",
  left: "w-full sm:w-auto lg:col-start-1 lg:row-start-1",
  right: "w-full sm:w-auto lg:col-start-3 lg:row-start-1",
};
const CARD_WIDTH = "mx-auto w-full max-w-76 sm:w-76";
const HEAD_WIDTH = "mx-auto w-full max-w-84 sm:w-84";

/** Marks stand-in text, so it isn't mistaken for a published message. */
export const SampleTag = () => (
  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold tracking-wider text-brand-navy uppercase">
    Sample
  </span>
);

/** 1 → "1st", 2 → "2nd", 3 → "3rd". */
const ordinal = (n: number) => {
  const tens = n % 100;
  const suffix =
    tens >= 11 && tens <= 13
      ? "th"
      : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th");
  return `${n}${suffix}`;
};

interface LeaderCardProps {
  leader: ILeaderMessage;
  index: number;
  /** Rank, shown on the card: 1 for the head. */
  position: number;
  seat: CardSeat;
  /** The head: larger, raised off the page and lit, before any hover. */
  featured?: boolean;
  /** Opens the message over the page, the photo flying out of `frame`. */
  onOpen: (leader: ILeaderMessage, frame: HTMLElement | null) => void;
}

/** A leader's card, in 3D on the page's chart backdrop. A plain click opens
 *  the message over the page; a new-tab click follows the link, which opens
 *  the message there. */
const LeaderCard = ({
  leader,
  index,
  position,
  seat,
  featured = false,
  onOpen,
}: LeaderCardProps) => {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onOpen(
      leader,
      event.currentTarget.querySelector<HTMLElement>("[data-leader-photo]")
    );
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 48 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay: 0.25 + index * 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={SEAT_CLASS[seat]}
    >
      <div
        className={cn(
          "relative isolate h-full",
          featured ? HEAD_WIDTH : CARD_WIDTH
        )}
      >
        {featured && (
          <span
            aria-hidden
            className="absolute -inset-4 -z-10 rounded-2xl bg-sky-400/30 blur-2xl dark:bg-sky-400/25"
          />
        )}
        <TiltCard
          raised={featured}
          className="h-full"
          bodyClassName={cn(
            "rounded-lg",
            featured
              ? "shadow-[0_40px_70px_-30px_rgb(0_24_54/0.5)] dark:shadow-[0_45px_80px_-35px_rgb(0_0_0/0.9)]"
              : "shadow-[0_30px_60px_-30px_rgb(0_24_54/0.4)] dark:shadow-[0_40px_70px_-35px_rgb(0_0_0/0.85)]"
          )}
        >
          {/* Frosted glass, as its own layer: a backdrop filter on the
              turning body would flatten the layers rising off it */}
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-[inherit] bg-linear-to-b from-white/80 to-white/55 ring-1 backdrop-blur-sm transition-shadow duration-500 dark:from-white/15 dark:to-white/5",
              featured
                ? "ring-sky-500/40 dark:ring-sky-300/40"
                : "ring-brand-navy/10 group-hover/tilt:ring-sky-500/40 dark:ring-white/15 dark:group-hover/tilt:ring-sky-300/40"
            )}
          />
          <Link
            href={`/about/leadership-message?leader=${leader.id}`}
            scroll={false}
            onClick={handleClick}
            aria-label={`Read the message from the ${leader.role}, ${leader.name}`}
            className="group relative flex h-full flex-col rounded-[inherit] p-3 transform-3d focus-visible:ring-2 focus-visible:ring-sky-500/70 focus-visible:outline-none dark:focus-visible:ring-sky-300/70"
          >
            {/* Shallow enough that the raised photo stays inside the card */}
            <TiltLayer depth={30}>
              <div
                data-leader-photo={leader.id}
                className="relative aspect-4/5 overflow-hidden rounded-md bg-brand-navy shadow-[0_24px_40px_-24px_rgb(0_0_0/0.9)]"
              >
                <span
                  className={cn(
                    "absolute top-2.5 left-2.5 z-10 rounded-sm px-2 py-1 text-xs font-bold tracking-wide shadow-md",
                    position === 1
                      ? "bg-amber-400 text-brand-navy"
                      : "bg-brand-navy/85 text-white ring-1 ring-white/25"
                  )}
                >
                  {ordinal(position)}
                </span>
                <Image
                  src={leader.photo}
                  alt=""
                  fill
                  sizes={
                    featured
                      ? "(max-width: 640px) 90vw, 336px"
                      : "(max-width: 640px) 90vw, 304px"
                  }
                  className="object-cover object-top"
                />
                <TiltGlare />
              </div>
            </TiltLayer>

            <TiltLayer
              depth={18}
              className="flex flex-1 flex-col px-2 pt-4 pb-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-sky-700 uppercase dark:text-sky-300">
                  {leader.role}
                </p>
                {leader.isSample && <SampleTag />}
              </div>
              <h2
                className={cn(
                  "mt-1.5 leading-snug font-bold text-brand-navy dark:text-white",
                  featured ? "text-xl" : "text-lg"
                )}
              >
                {leader.name}
              </h2>
              <span className="mt-auto inline-flex items-center gap-2 pt-3 text-sm font-medium text-secondary-foreground transition-colors group-hover:text-brand-navy dark:text-white/70 dark:group-hover:text-white">
                Read the message
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </span>
            </TiltLayer>
          </Link>
        </TiltCard>
      </div>
    </motion.li>
  );
};

/** Holds the Chief Hydrographer's place while the API answers. */
export const LeaderCardSkeleton = ({ seat }: { seat: CardSeat }) => (
  <li aria-hidden className={SEAT_CLASS[seat]}>
    <div
      className={cn(
        "h-full animate-pulse rounded-lg bg-white/60 p-3 ring-1 ring-brand-navy/10 dark:bg-white/8 dark:ring-white/10",
        CARD_WIDTH
      )}
    >
      <div className="aspect-4/5 rounded-md bg-brand-navy/10 dark:bg-white/10" />
      <div className="space-y-2.5 px-2 pt-4 pb-2">
        <div className="h-2.5 w-28 rounded bg-brand-navy/15 dark:bg-white/15" />
        <div className="h-4 w-3/4 rounded bg-brand-navy/15 dark:bg-white/15" />
        <div className="h-3 w-1/2 rounded bg-brand-navy/10 dark:bg-white/10" />
      </div>
    </div>
  </li>
);

export default LeaderCard;
