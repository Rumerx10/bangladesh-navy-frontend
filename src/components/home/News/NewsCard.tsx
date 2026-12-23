import Image from "next/image";
import { INewsItem } from "../../types";
import { ArrowRight } from "lucide-react";
import { htmlToPlainText } from "@/src/utils/sanitize";
import { NewsLink } from "@/src/components/news/NewsLink";
import { cn } from "@/src/lib/utils";

interface NewsCardProps {
  item: INewsItem;
  hideImage?: boolean;
}

const NewsCard = ({ item, hideImage = false }: NewsCardProps) => {
  return (
    // A plain click opens the story over the page, the photo flying out of
    // the card (NewsQuickView)
    // The same radius and chart colours as the Quick Access tiles
    <NewsLink
      news={item}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1",
        "border-[#cfdde7] bg-white hover:border-[#0a5c9e]/40 hover:shadow-[0_22px_40px_-24px_rgb(8_33_63/0.45)]",
        "dark:border-white/10 dark:bg-[#0d2745] dark:hover:border-white/25 dark:hover:shadow-[0_22px_40px_-24px_rgb(0_0_0/0.7)]"
      )}
    >
      {/* Image */}
      {!hideImage && (
        <div
          data-news-image={item.id}
          className="relative aspect-video overflow-hidden rounded-t-[inherit] bg-linear-to-br from-brand-navy to-brand-blue"
        >
          <Image
            src={item.imageUrl}
            alt={item.titleEn}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div
            data-flight-shade
            className="absolute inset-0 bg-linear-to-t from-brand-navy/25 via-transparent to-transparent"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 lg:p-7">
        {item.createdAt && (
          <p className="mb-2 text-sm text-[#4c6178] dark:text-white/70">
            {new Date(item.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        )}

        <h3 className="line-clamp-2 text-lg leading-snug font-semibold tracking-tight text-brand-navy transition-colors group-hover:text-[#0a5c9e] lg:text-xl dark:text-white dark:group-hover:text-sky-300">
          {item.titleEn}
        </h3>

        <p className="mt-2 line-clamp-2 text-base leading-relaxed text-[#4c6178] dark:text-white/75">
          {htmlToPlainText(item.contentEn)}
        </p>

        {/* mt-auto lines the links up across cards of different text length */}
        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-base font-semibold text-[#0a5c9e] dark:text-sky-300">
          Read more
          <ArrowRight
            aria-hidden
            className="size-4.5 transition-transform duration-300 group-hover:translate-x-1"
          />
        </span>
      </div>
    </NewsLink>
  );
};

export default NewsCard;
