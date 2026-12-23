"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";

interface IHeroManagement {
  id: string;
  titleEn: string;
  titleBn: string;
  subTitleEn: string;
  subTitleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  imageUrls: string[];
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
}

/** Only used when the hero record can't be loaded or doesn't exist yet. */
const FALLBACK_IMAGE = "/heroImages/heroImg1.jpg";
const FALLBACK_TITLE =
  "Ensuring Safe & Efficient Marine Activities for Sustainable Bangladesh";

/** Splits off the closing two words, which the headline sets in its accent
 *  colour. Short titles stay in one colour. */
const splitTitle = (title: string) => {
  const words = title.split(/\s+/);
  if (words.length < 5) return { lead: title, accent: "" };
  return {
    lead: words.slice(0, -2).join(" "),
    accent: words.slice(-2).join(" "),
  };
};

const NavyHeroCarousel = () => {
  const { data, isLoading } = useGet<IHeroManagement>("/hero-management", [
    "hero-management",
  ]);

  const heroData = data?.data;

  // While the request is in flight nothing is shown but a navy placeholder.
  // Filling that gap with the fallback photo and headline is what made a
  // refresh flash unrelated content before the real hero replaced it.
  const imageUrl =
    heroData?.imageUrls?.[0]?.trim() || (isLoading ? null : FALLBACK_IMAGE);
  const title = heroData?.titleEn?.trim() || (isLoading ? "" : FALLBACK_TITLE);

  const { lead, accent } = splitTitle(title);

  // Fade the photo in once it has actually decoded, rather than letting it
  // paint in top-down over the placeholder.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imageReady = imageUrl !== null && loadedSrc === imageUrl;

  return (
    <div
      className="relative w-full h-screen overflow-hidden bg-brand-navy"
      aria-busy={isLoading}
    >
      {/* Placeholder: a soft shimmer on the brand navy until the photo is in */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-linear-to-br from-brand-navy via-brand-blue/70 to-brand-navy transition-opacity duration-700",
          imageReady ? "opacity-0" : "opacity-100 animate-pulse"
        )}
      />

      {/* Background image */}
      {imageUrl && (
        <Image
          key={imageUrl}
          src={imageUrl}
          alt={title || "Bangladesh Navy Maritime Heritage"}
          fill
          priority
          onLoad={() => setLoadedSrc(imageUrl)}
          className={cn(
            "object-cover object-center transition-opacity duration-700 ease-out",
            imageReady ? "opacity-100" : "opacity-0"
          )}
        />
      )}

      {/* Navy shade: an even tint, deepest behind the centred headline, so the
          text reads on any photo while the edges keep their colour. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#08213f]/25 bg-[radial-gradient(ellipse_75%_60%_at_50%_50%,rgb(8_33_63/0.6),transparent)]"
      />

      {/* Content */}
      <div className="absolute top-33 lg:top-0 inset-0 flex items-center">
        <div className="mx-auto w-full max-w-[96rem] px-6 md:px-12">
          {title ? (
            <motion.h1
              key={title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="hero-headline mb-4 text-center text-balance"
            >
              {lead}
              {accent && <span className="text-[#f5e6a3]"> {accent}</span>}
            </motion.h1>
          ) : (
            // Headline-shaped skeleton while the title loads.
            <div
              aria-hidden="true"
              className="mx-auto flex max-w-3xl flex-col items-center gap-3 md:gap-4"
            >
              <div className="h-7 w-11/12 animate-pulse rounded-lg bg-white/15 md:h-20" />
              <div className="h-7 w-2/3 animate-pulse rounded-lg bg-white/10 md:h-12" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NavyHeroCarousel;
