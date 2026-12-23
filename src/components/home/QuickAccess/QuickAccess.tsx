"use client";
import { motion } from "framer-motion";
import SectionHeading, { SectionLink } from "../SectionHeading";
import QuickAccessCard from "./QuickAccessCard";
import { quickAccessItems } from "@/src/data/homeData";
import Container from "@/src/components/shared/Container";
import NavyWatermark from "@/src/components/shared/NavyWatermark";

// Grid placement by position, written out so Tailwind's scanner sees it. On
// large screens four tiles fill three columns by two rows with no empty
// corner: the lead runs down the first column, the second spans the top of
// the other two and the last two sit under it. Tiles past these flow on.
const TILE_PLACEMENT = [
  "sm:col-span-2 lg:col-span-1 lg:row-span-2",
  "sm:col-span-2",
];

const EASE = [0.22, 1, 0.36, 1] as const;

const QuickAccess = () => {
  return (
    // A solid ground, so the tiles' chart colours read true over the site
    // backdrop
    <section className="relative overflow-hidden bg-white py-12 lg:py-20 dark:bg-[#0b1a2b]">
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
          className="mb-5 lg:mb-6"
          title="Quick Access"
          description="The charts, tables and notices mariners ask for most, one click away."
          action={
            <SectionLink href="/product-service">
              All products & services
            </SectionLink>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:auto-rows-[minmax(18rem,auto)] lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-5">
          {quickAccessItems.map((item, i) => (
            // Each tile rises into place as it arrives
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
              className={TILE_PLACEMENT[i]}
            >
              <QuickAccessCard item={item} lead={i === 0} />
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
};

export default QuickAccess;
