import { useMemo } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { Button } from "@/components/ui/button";
import type { Review } from "@/lib/data";
import { StoreImage } from "./StoreImage";

export function ReviewPhotoCarousel({ review, onPhoto }: { review: Review; onPhoto: (review: Review, index: number) => void }) {
  const photos = review.photos ?? [];
  const autoScroll = useMemo(() => AutoScroll({
    speed: 0.65,
    startDelay: 1200,
    stopOnInteraction: false,
    stopOnMouseEnter: true,
    breakpoints: { "(prefers-reduced-motion: reduce)": { active: false } },
  }), []);
  const [viewportRef] = useEmblaCarousel({ loop: true, active: photos.length > 1 }, [autoScroll]);
  const slides = photos.length === 2 ? [...photos, ...photos] : photos;

  if (!photos.length) return null;
  return <div ref={viewportRef} className="overflow-hidden rounded-lg" aria-label={`Photos de ${review.name}`} onPointerDown={(event) => event.stopPropagation()} onTouchStart={(event) => event.stopPropagation()}>
    <div className="flex touch-pan-y">
      {slides.map((photo, index) => <div key={`${photo.url}-${index}`} className="min-w-0 shrink-0 grow-0 basis-full">
        <Button variant="ghost" className="relative block h-auto w-full overflow-hidden rounded-none p-0" aria-label={`Ouvrir la photo ${index % photos.length + 1} de ${review.name}`} onClick={() => onPhoto(review, index % photos.length)}>
          <StoreImage src={photo.url} alt={`Photo du produit partagée par ${review.name}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </Button>
      </div>)}
    </div>
  </div>;
}