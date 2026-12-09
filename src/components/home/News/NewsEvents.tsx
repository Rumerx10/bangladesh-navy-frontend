"use client";

import Link from "next/link";
import NewsCard from "./NewsCard";
import { motion, type Variants } from "framer-motion";
import { A11y, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/a11y";
import "swiper/css/pagination";
import { cn } from "@/src/lib/utils";
import { INewsItem } from "../../types";
import { useGet } from "@/src/hooks/useGet";
import SectionTitle from "../../SectionTitle";
import { ArrowRight, Newspaper } from "lucide-react";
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

const NewsEvents = () => {
  const { data, isLoading } = useGet<INewsItem[]>("/news-events/list", [
    "news-events-list",
  ]);

  const allNews = Array.isArray(data?.data) ? data.data : [];
  const latestNews = allNews.slice(0, LATEST_COUNT);

  return (
    <>
      {/* ─── News & Events Section ─── */}
      {/* No background of its own: the site backdrop shows through */}
      <section className="relative py-8 lg:py-20 overflow-hidden">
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
          {/* Section header */}
          <div>
            <div className="flex items-center justify-center gap-2 mb-3">
              <Newspaper size={20} className="text-liteBlue" />
            </div>
            <SectionTitle
              title="News and Events"
              desc="Stay informed about the latest hydrographic updates and maritime events"
            />
          </div>

          {/* News Cards Carousel */}
          {isLoading ? (
            // As many placeholders as the carousel shows at this width
            <div className="grid gap-7.5 md:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-md bg-card border border-border overflow-hidden",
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
            >
              {/* `!` because Swiper's unlayered stylesheet outranks plain
                  utilities. Clip rather than hide, so focusing a card off
                  screen can't scroll the carousel out of step with Swiper.
                  The 16px overhang keeps a hovered card's shadow from being
                  cut off, the bottom padding holds the bullets, and h-auto
                  gives every slide the tallest card's height. */}
              <Swiper
                slidesPerView={1}
                spaceBetween={30}
                breakpoints={{
                  768: { slidesPerView: 2 },
                  1024: { slidesPerView: 3 },
                }}
                pagination={{ dynamicBullets: true, clickable: true }}
                watchSlidesProgress
                modules={[A11y, Pagination]}
                className="-mx-4! overflow-clip! px-4! pb-12! [--swiper-pagination-bullet-inactive-color:var(--brand-ink)] [--swiper-pagination-bullet-inactive-opacity:0.25] [--swiper-pagination-color:var(--brand-ink-accent)]"
              >
                {latestNews.map((item) => (
                  <SwiperSlide key={item.id} className="h-auto!">
                    <motion.div variants={CARD_REVEAL} className="h-full">
                      <NewsCard item={item} />
                    </motion.div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </motion.div>
          )}

          {/* View All Button */}
          {latestNews.length > 0 && (
            <motion.div
              className="text-center mt-6"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              <Link
                href="/about/news"
                className="inline-flex items-center justify-center gap-2 px-8 h-11 py-4 rounded-lg bg-brand-blue text-white font-medium text-base hover:bg-brand-blue transition-colors"
              >
                View All News <ArrowRight size={18} />
              </Link>
            </motion.div>
          )}
        </Container>
      </section>
    </>
  );
};

export default NewsEvents;
