"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import SectionHeading, { SectionLink } from "../SectionHeading";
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
    <section className="relative overflow-hidden py-12 lg:py-20">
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
        <SectionHeading
          label="Hydrographic services"
          title="Quick Access"
          description="The charts, tables and notices mariners ask for most, one click away."
          action={
            <SectionLink href="/product-service">
              All products & services
            </SectionLink>
          }
        />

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
