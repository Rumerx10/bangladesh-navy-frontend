"use client";

import NewsCard from "./NewsCard";
import SectionHeading, { SectionLink } from "../SectionHeading";
import { motion, type Variants } from "framer-motion";
import { A11y, Pagination } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/a11y";
import "swiper/css/pagination";
import { cn } from "@/src/lib/utils";
import { INewsItem } from "../../types";
import { useGet } from "@/src/hooks/useGet";
import { ArrowLeft, ArrowRight, Newspaper } from "lucide-react";
import { useState } from "react";
import NavyWatermark from "@/src/components/shared/NavyWatermark";
import Container from "@/src/components/shared/Container";

/** How many of the latest stories the carousel holds; the rest are on the
 *  news page. */
const LATEST_COUNT = 9;

// The cards rise in one after another when the carousel scrolls into view.
const CAROUSEL_REVEAL: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.1 } },
};
const CARD_REVEAL: Variants = {
  hidden: { opacity: 0, y: 20 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

/** The arrows straddle the outer edges of the cards. The 20px takes the
 *  carousel's own padding (8px above, 48px below) out of the centring, so they
 *  sit at the middle of the cards themselves. The `!` on the cursor beats the
 *  unlayered `button` rule in globals.css. */
const ARROW_CLASS =
  "absolute top-[calc(50%-20px)] z-10 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#0a5c9e] text-white shadow-[0_0_0_4px_#edf6fa,0_8px_20px_rgb(8_33_63/0.35)] transition-[background-color,scale] duration-200 hover:bg-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 active:scale-95 disabled:cursor-not-allowed! disabled:bg-[#cfdde7] disabled:text-[#4c6178] disabled:active:scale-100 dark:shadow-[0_0_0_4px_#0b1a2b,0_8px_20px_rgb(0_0_0/0.5)] dark:hover:bg-sky-600 dark:focus-visible:outline-sky-300 dark:disabled:bg-[#1c3a5c] dark:disabled:text-white/50";

const NewsEvents = () => {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  // Which ends the carousel is at. When every card already fits it is at both
  const [edge, setEdge] = useState({ start: true, end: true });
  const syncEdge = ({ isBeginning, isEnd }: SwiperInstance) =>
    setEdge({ start: isBeginning, end: isEnd });

  const { data, isLoading } = useGet<INewsItem[]>("/news-events/list", [
    "news-events-list",
  ]);

  const allNews = Array.isArray(data?.data) ? data.data : [];
  const latestNews = allNews.slice(0, LATEST_COUNT);

  return (
    <>
      {/* ─── News & Events Section ─── */}
      {/* A pale blue ground, so the white cards stand out from it */}
      <section className="relative overflow-hidden bg-[#edf6fa] py-12 lg:py-20 dark:bg-[#0b1a2b]">
        {/* Watermark */}
        <div className="absolute -right-16 top-20 text-pBlue">
          <NavyWatermark
            variant="ship"
            size={400}
            opacity={0.025}
            animate="float"
          />
        </div>

        <Container className="relative">
          <SectionHeading
            className="mb-5 lg:mb-6"
            title="News and Events"
            description="Hydrographic updates and maritime events from BNHOC."
            action={
              latestNews.length > 0 && (
                <SectionLink href="/about/news">All news</SectionLink>
              )
            }
          />

          {/* News Cards Carousel */}
          {isLoading ? (
            // As many placeholders as the carousel shows at this width
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-xl bg-card border border-border overflow-hidden",
                    i === 1 && "hidden md:block",
                    i === 2 && "hidden lg:block"
                  )}
                >
                  <div className="aspect-video bg-light-silver animate-pulse" />
                  <div className="p-5 lg:p-6 space-y-3">
                    <div className="h-4 w-20 bg-light-silver animate-pulse rounded" />
                    <div className="h-5 w-full bg-light-silver animate-pulse rounded" />
                    <div className="h-4 w-3/4 bg-light-silver animate-pulse rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : latestNews.length === 0 ? (
            <div className="text-center py-10">
              <Newspaper size={48} className="mx-auto text-light-silver mb-4" />
              <p className="text-secondary-foreground">
                No news or events available.
              </p>
            </div>
          ) : (
            <motion.div
              variants={CAROUSEL_REVEAL}
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true }}
              className="relative"
            >
              {/* `!` because Swiper's unlayered stylesheet outranks plain
                  utilities. Clip rather than hide, so focusing a card off
                  screen can't scroll the carousel out of step with Swiper.
                  The 16px overhang keeps a hovered card's shadow from being
                  cut off, the top padding leaves room for its lift, the
                  bottom padding holds the bullets, and h-auto gives every
                  slide the tallest card's height. */}
              <Swiper
                slidesPerView={1}
                spaceBetween={20}
                breakpoints={{
                  768: { slidesPerView: 2 },
                  // Two stories share the full width rather than leave a
                  // third of it empty
                  1024: { slidesPerView: latestNews.length < 3 ? 2 : 3 },
                }}
                pagination={{ dynamicBullets: true, clickable: true }}
                watchSlidesProgress
                onSwiper={(instance) => {
                  setSwiper(instance);
                  syncEdge(instance);
                }}
                onSlideChange={syncEdge}
                onFromEdge={syncEdge}
                onToEdge={syncEdge}
                onResize={syncEdge}
                onBreakpoint={syncEdge}
                modules={[A11y, Pagination]}
                className="-mx-4! overflow-clip! px-4! pt-2! pb-12! [--swiper-pagination-bullet-inactive-color:var(--brand-ink)] [--swiper-pagination-bullet-inactive-opacity:0.25] [--swiper-pagination-color:var(--brand-ink-accent)]"
              >
                {latestNews.map((item) => (
                  <SwiperSlide key={item.id} className="h-auto!">
                    <motion.div variants={CARD_REVEAL} className="h-full">
                      <NewsCard item={item} />
                    </motion.div>
                  </SwiperSlide>
                ))}
              </Swiper>
              {/* Nothing to slide when every card fits */}
              {!(edge.start && edge.end) && (
                <>
                  <button
                    type="button"
                    aria-label="Previous news"
                    disabled={edge.start}
                    onClick={() => swiper?.slidePrev()}
                    className={cn(ARROW_CLASS, "-left-3 sm:-left-5.5")}
                  >
                    <ArrowLeft aria-hidden className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next news"
                    disabled={edge.end}
                    onClick={() => swiper?.slideNext()}
                    className={cn(ARROW_CLASS, "-right-3 sm:-right-5.5")}
                  >
                    <ArrowRight aria-hidden className="size-5" />
                  </button>
                </>
              )}
            </motion.div>
          )}
        </Container>
      </section>
    </>
  );
};

export default NewsEvents;
