"use client";

import { ImageOff } from "lucide-react";
import SectionTitle from "../../SectionTitle";
import { useState } from "react";
import GalleryLightbox from "@/src/components/shared/GalleryLightbox";
import { useGalleryList } from "./useGalleryList";
import Container from "@/src/components/shared/Container";
import GalleryLiveTiles, {
  GalleryLiveTilesSkeleton,
  LIVE_TILE_PHOTOS,
} from "./GalleryLiveTiles";

const GallerySection = () => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { galleryItems, isLoading } = useGalleryList();

  // The lowest positions, as many as the tiles hold — the hook has already
  // ordered them ascending.
  const galleryImages = galleryItems.slice(0, LIVE_TILE_PHOTOS);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  // Both bring their own section, sized to the screen under the header
  if (isLoading) return <GalleryLiveTilesSkeleton />;

  if (galleryImages.length === 0) {
    return (
      <section className="py-20 lg:py-28">
        <Container>
          <div className="text-center mb-12 lg:mb-16">
            <SectionTitle title="Gallery" />
          </div>
          <div className="text-center py-10">
            <ImageOff size={48} className="mx-auto text-light-silver mb-4" />
            <p className="text-secondary-foreground">
              No gallery images available.
            </p>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <>
      <GalleryLiveTiles items={galleryImages} onOpen={openLightbox} />

      <GalleryLightbox
        images={galleryImages.map((image) => ({
          id: image.id,
          src: image.imageUrl,
          alt: image.titleEn,
        }))}
        activeIndex={lightboxIndex}
        onClose={closeLightbox}
        onIndexChange={setLightboxIndex}
      />
    </>
  );
};

export default GallerySection;
