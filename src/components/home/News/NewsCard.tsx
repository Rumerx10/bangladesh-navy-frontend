import Image from "next/image";
import { INewsItem } from "../../types";
import { ArrowRight, Calendar } from "lucide-react";
import { htmlToPlainText } from "@/src/utils/sanitize";
import { NewsLink } from "@/src/components/news/NewsLink";

interface NewsCardProps {
  item: INewsItem;
  hideImage?: boolean;
}

const NewsCard = ({ item, hideImage = false }: NewsCardProps) => {
  return (
    // A plain click opens the story over the page, the photo flying out of
    // the card (NewsQuickView)
    <NewsLink
      news={item}
      className="bg-transparent group flex flex-col h-full rounded-md backdrop-blur-sm border border-border overflow-hidden hover:shadow-xl hover:border-liteBlue/15 transition-all duration-300"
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
