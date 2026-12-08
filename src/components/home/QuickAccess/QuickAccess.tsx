"use client";
import { motion } from "framer-motion";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import QuickAccessCard from "./QuickAccessCard";
import { quickAccessItems } from "@/src/data/homeData";
import Container from "@/src/components/shared/Container";
import NavyWatermark from "@/src/components/shared/NavyWatermark";
import { cn } from "@/src/lib/utils";

// Grid placement by position, written out so Tailwind's scanner sees it. On
// large screens four tiles fill three columns by two rows with no empty
// corner: the lead runs down the first column, the second spans the top of
// the other two and the last two sit under it. Tiles past these flow on.
const TILE_PLACEMENT = [
  "sm:col-span-2 lg:col-span-1 lg:row-span-2",
  "sm:col-span-2",
];

const EASE = [0.22, 1, 0.36, 1] as const;

/** A random tile other than `current`, or any tile when none is lit. */
const pickOther = (count: number, current: number) => {
  if (current < 0) return Math.floor(Math.random() * count);
  const next = Math.floor(Math.random() * (count - 1));
  return next >= current ? next + 1 : next;
};

/**
 * Which tile holds the highlight: it hops to a random other tile every few
 * seconds, at a random pace. None holds it at first, so the server render
 * matches and the tiles have finished arriving before it lands.
 */
const useRoamingHighlight = (count: number) => {
  const [lit, setLit] = useState(-1);
  useEffect(() => {
    if (count < 2) return;
    let current = -1;
    let timer: ReturnType<typeof setTimeout>;
    const hop = () => {
      current = pickOther(count, current);
      setLit(current);
      timer = setTimeout(hop, 3500 + Math.random() * 3000);
    };
    timer = setTimeout(hop, 1500);
    return () => clearTimeout(timer);
  }, [count]);
  return lit;
};

const QuickAccess = () => {
  const lit = useRoamingHighlight(quickAccessItems.length);
  return (
    // No background of its own: the site backdrop shows through
    <section className="relative overflow-hidden py-10 lg:py-20">
      {/* Watermarks */}
      <div className="absolute top-1/2 -right-10 -translate-y-1/2 text-pBlue">
        <NavyWatermark
          variant="helm"
          size={400}
          opacity={0.025}
          animate="rotate"
        />
      </div>
      <Container className="relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mb-10"
        >
          <div>
            <p className="flex items-center gap-2 font-mono text-xs text-sky-700 dark:text-sky-300">
              <span aria-hidden className="relative flex size-1.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-sky-500/70 dark:bg-sky-400/70" />
                <span className="relative size-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />
              </span>
              Hydrographic services
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-pBlue lg:text-5xl">
              Quick Access
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-pretty text-secondary-foreground lg:text-base">
              The charts, tables and notices mariners ask for most, one click
              away.
            </p>
          </div>
          <Link
            href="/product-service"
            className={cn(
              "group inline-flex shrink-0 items-center gap-3 self-start rounded-full border py-1.5 pr-1.5 pl-4 text-sm font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 sm:self-auto",
              "border-sky-900/10 bg-white/80 text-pBlue hover:border-sky-900/20 hover:bg-white focus-visible:outline-sky-600",
              "dark:border-white/10 dark:bg-white/5 dark:text-white/80 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-sky-300"
            )}
          >
            All products & services
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-full transition-colors duration-300",
                "bg-sky-900/5 group-hover:bg-brand-blue group-hover:text-white",
                "dark:bg-white/10 dark:group-hover:bg-sky-300 dark:group-hover:text-brand-navy"
              )}
            >
              <ArrowRightIcon
                aria-hidden
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2 lg:auto-rows-[minmax(15rem,auto)] lg:grid-cols-3 lg:gap-4">
          {quickAccessItems.map((item, i) => (
            // Each tile flips up off the bottom edge as it arrives
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 40, rotateX: -20 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.1, ease: EASE }}
              style={{ transformPerspective: 1200 }}
              className={cn("origin-bottom", TILE_PLACEMENT[i])}
            >
              <QuickAccessCard
                item={item}
                index={i}
                lead={i === 0}
                lit={i === lit}
              />
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default QuickAccess;
