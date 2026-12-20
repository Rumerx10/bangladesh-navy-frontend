"use client";
<<<<<<< HEAD
import { useState } from "react";
import { ImageOff } from "lucide-react";
import SectionTitle from "../../SectionTitle";
=======

import { ImageOff } from "lucide-react";
import SectionTitle from "../../SectionTitle";
import { useState } from "react";
>>>>>>> 0a998ec4e61138313728a37a60482e387ad8a2ad
import GalleryViewer, {
  viewerOpening,
  type GalleryViewerOpening,
} from "@/src/components/shared/GalleryViewer";
import { useGalleryList } from "./useGalleryList";
import Container from "@/src/components/shared/Container";
import GalleryLiveTiles, {
  GalleryLiveTilesSkeleton,
  LIVE_TILE_PHOTOS,
} from "./GalleryLiveTiles";

const GallerySection = () => {
  const [viewing, setViewing] = useState<GalleryViewerOpening | null>(null);
<<<<<<< HEAD
  const { galleryItems, isLoading } = useGalleryList();
  const galleryImages = galleryItems.slice(0, LIVE_TILE_PHOTOS);
 
=======

  const { galleryItems, isLoading } = useGalleryList();

  // The lowest positions, as many as the tiles hold — the hook has already
  // ordered them ascending.
  const galleryImages = galleryItems.slice(0, LIVE_TILE_PHOTOS);

  // Both bring their own section, sized to the screen under the header
>>>>>>> 0a998ec4e61138313728a37a60482e387ad8a2ad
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
      <GalleryLiveTiles
        items={galleryImages}
        more={galleryItems.slice(LIVE_TILE_PHOTOS)}
        paused={viewing !== null}
        onOpen={(index, frame) => setViewing(viewerOpening(index, frame))}
      />

      {viewing && (
        <GalleryViewer
          photos={galleryImages.map((image) => ({
            id: image.id,
            src: image.imageUrl,
            title: image.titleEn,
            category: image.galleryCategory?.nameEn,
          }))}
          opening={viewing}
          onClosed={() => setViewing(null)}
        />
      )}
    </>
  );
};

export default GallerySection;
