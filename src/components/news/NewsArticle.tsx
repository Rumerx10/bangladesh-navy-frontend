"use client";

import NewsCard from "@/src/components/home/News/NewsCard";
import { useGet } from "@/src/hooks/useGet";
import { sanitizeRichText } from "@/src/utils/sanitize";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Newspaper, Share2, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";
import { toast } from "react-toastify";
import { INewsItem } from "../types";

const share = async (news: INewsItem) => {
  const url = `${window.location.origin}/about/news/${news.id}`;
  if (navigator.share) {
    // Closing the share sheet rejects: nothing to do then.
    await navigator.share({ title: news.titleEn, url }).catch(() => undefined);
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  } catch {
    toast.error("Couldn't copy the link");
  }
};

// Like the leadership messages: from lg up the photo is on the left and
// stays in view, the story on the right.
const LAYOUT =
  "mx-auto grid w-full max-w-7xl items-start gap-8 px-5 pt-20 pb-16 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:py-24";

// 16:9 and cropped alike, the shape of a card's photo, so the card's flies
// into it without its crop changing.
const PHOTO_FRAME = "relative aspect-video overflow-hidden rounded-lg";

const ArticleSkeleton = () => (
  <div aria-busy="true" className={LAYOUT}>
    <div className={`${PHOTO_FRAME} animate-pulse bg-light-silver`} />
    <div className="space-y-4 lg:pt-2">
      <div className="h-7 w-28 animate-pulse rounded-full bg-light-silver" />
      <div className="h-10 w-4/5 animate-pulse rounded bg-light-silver" />
      <div className="h-4 w-full animate-pulse rounded bg-light-silver" />
      <div className="h-4 w-full animate-pulse rounded bg-light-silver" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-light-silver" />
    </div>
  </div>
);

const NotFound = () => (
  <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
    <Newspaper size={44} aria-hidden className="text-light-silver" />
    <p className="mt-4 text-secondary-foreground">
      This story couldn&apos;t be found.
    </p>
    <Link
      href="/about/news"
      className="mt-3 text-sm font-semibold text-liteBlue hover:underline"
    >
      All news
    </Link>
  </div>
);

/** More stories from the category; they open in this one's place. */
const RelatedNews = ({
  items,
  category,
}: {
  items: INewsItem[];
  category?: string;
}) => (
  <motion.section
    // It may arrive after the story: it comes up on its own.
    initial={{ opacity: 0, y: 56 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.68, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
    aria-labelledby="news-view-related"
    className="border-t border-brand-navy/10 dark:border-white/10"
  >
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
      <h2
        id="news-view-related"
        className="text-xl font-bold text-pBlue lg:text-2xl"
      >
        More {category ? `in ${category}` : "news"}
      </h2>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id}>
            <NewsCard item={item} />
          </li>
        ))}
      </ul>
    </div>
  </motion.section>
);

interface NewsArticleProps {
  id: string;
  /** The card's story, shown until the full one arrives. */
  placeholder?: INewsItem;
}

/**
 * A story in the quick view: its photo on the left (where the card's lands,
 * data-news-frame), the story on the right, and more from its category
 * below. The blocks marked data-reveal slide up one after another as it
 * opens.
 */
const NewsArticle = memo(function NewsArticle({
  id,
  placeholder,
}: NewsArticleProps) {
  const { data, isLoading } = useGet<INewsItem>(`/news-events/${id}`, [
    "news-event-detail",
    id,
  ]);
  const news = data?.data ?? placeholder;
  const categoryId = news?.newsCategory?.id;
  const { data: relatedData } = useGet<INewsItem[]>(
    `/news-events/related/${categoryId}/${id}`,
    ["news-events-related", categoryId ?? "", id],
    {},
    { enabled: !!categoryId }
  );
  const related = Array.isArray(relatedData?.data)
    ? relatedData.data.slice(0, 3)
    : [];

  if (!news) return isLoading ? <ArticleSkeleton /> : <NotFound />;

  return (
    <>
      <div className={LAYOUT}>
        {/* The photo stays in view beside a long story */}
        <div className="lg:sticky lg:top-24">
          <div
            data-news-frame
            className={`${PHOTO_FRAME} bg-brand-navy/5 shadow-2xl ring-1 ring-brand-navy/10 dark:bg-white/5 dark:ring-white/10`}
          >
            <Image
              src={news.imageUrl}
              alt={news.titleEn}
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        </div>

        <article className="min-w-0 lg:pt-2">
          <div
            data-reveal
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-secondary-foreground"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-liteBlue/10 px-3 py-1.5 font-bold tracking-wider text-liteBlue uppercase">
              <Tag size={12} aria-hidden />
              {news.newsCategory?.nameEn || "News"}
            </span>
            {news.createdAt && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} aria-hidden />
                {new Date(news.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            )}
          </div>

          <h1
            data-reveal
            className="mt-5 text-3xl leading-tight font-bold text-balance text-pBlue sm:text-4xl"
          >
            {news.titleEn}
          </h1>
          <div
            data-reveal
            aria-hidden
            className="mt-6 h-1 w-14 rounded-full bg-linear-to-r from-liteBlue to-sky-400"
          />

          <div
            data-reveal
            className="mt-6 text-base leading-[1.8] text-foreground/85 sm:text-lg [&_a]:font-medium [&_a]:text-liteBlue [&_a]:underline [&_a]:underline-offset-2 [&_img]:rounded-lg [&_li]:mb-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-5 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-pBlue [&_ul]:list-disc [&_ul]:pl-6 after:table after:clear-both after:content-['']"
            dangerouslySetInnerHTML={{
              __html: sanitizeRichText(news.contentEn),
            }}
          />

          <footer
            data-reveal
            className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-brand-navy/10 pt-6 dark:border-white/10"
          >
            <button
              type="button"
              onClick={() => share(news)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-brand-navy/15 bg-white/60 px-4 text-sm font-medium text-secondary-foreground transition-colors hover:bg-white hover:text-pBlue dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
            >
              <Share2 size={16} aria-hidden />
              Share
            </button>
            <Link
              href="/about/news"
              className="group/all inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-brand-navy/15 bg-white/60 px-4 font-semibold transition-colors hover:bg-white hover:text-pBlue dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10 text-sm text-liteBlue"
            >
              All news
              <ArrowRight
                size={16}
                aria-hidden
                className="transition-transform group-hover/all:translate-x-1"
              />
            </Link>
          </footer>
        </article>
      </div>

      {related.length > 0 && (
        <RelatedNews items={related} category={news.newsCategory?.nameEn} />
      )}
    </>
  );
});

export default NewsArticle;
