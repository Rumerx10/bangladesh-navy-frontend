import Image from "next/image";
import { INewsItem } from "../../types";
import { ArrowRight, Calendar } from "lucide-react";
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
    // The same card surface as the Quick Access tiles: one radius, border
    // and shadow for every card on the home page
    <NewsLink
      news={item}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1",
        "border-sky-900/10 bg-white/90 shadow-[0_1px_2px_rgb(0_24_54/0.05),0_18px_40px_-24px_rgb(0_24_54/0.35)] hover:border-sky-700/25 hover:shadow-[0_1px_2px_rgb(0_24_54/0.05),0_30px_60px_-28px_rgb(0_24_54/0.45)]",
        "dark:border-white/10 dark:bg-[#0a111c]/90 dark:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.6)] dark:hover:border-white/20 dark:hover:shadow-[0_30px_60px_-28px_rgb(0_0_0/0.7)]"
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
            className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent"
          />
        </div>
      )}

      <div className="flex-1 p-5 lg:p-6 flex flex-col">
        {item.createdAt && (
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={14} className="text-liteBlue" />
            <span className="text-xs font-semibold text-liteBlue">
              {new Date(item.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        )}

        <h3 className="text-base font-bold text-pBlue group-hover:text-liteBlue transition-colors line-clamp-2 leading-snug mb-2">
          {item.titleEn}
        </h3>

        <p className="line-clamp-2 text-sm! text-secondary-foreground leading-relaxed mb-4 flex-1">
          {htmlToPlainText(item.contentEn)}
        </p>

        <span className="inline-flex items-center gap-1.5 text-sm text-liteBlue font-medium group-hover:gap-2.5 transition-all">
          Read More <ArrowRight size={14} />
        </span>
      </div>
    </NewsLink>
  );
};

export default NewsCard;
