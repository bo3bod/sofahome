import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Review } from "@/lib/data";
import { StoreImage } from "./StoreImage";

export function ReviewPhotoCarousel({ review, onPhoto, compact = false }: { review: Review; onPhoto: (review: Review, index: number) => void; compact?: boolean }) {
  const photos = review.photos ?? [];
  const [viewportRef, carousel] = useEmblaCarousel({ loop: true, active: photos.length > 1 });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!carousel) return;
    const sync = () => setSelected(carousel.selectedScrollSnap());
    sync();
    carousel.on("select", sync).on("reInit", sync);
    return () => { carousel.off("select", sync).off("reInit", sync); };
  }, [carousel]);

  if (!photos.length) return null;
  return <div className="relative overflow-hidden rounded-lg" role="region" aria-label={`Photos de ${review.name}`} onPointerDown={(event) => event.stopPropagation()} onTouchStart={(event) => event.stopPropagation()} onMouseDown={(event) => event.stopPropagation()}>
    <div ref={viewportRef} className="overflow-hidden">
    <div className="flex touch-pan-y">
      {photos.map((photo, index) => <div key={`${photo.url}-${index}`} className="min-w-0 shrink-0 grow-0 basis-full">
        <Button variant="ghost" className="relative block h-auto w-full overflow-hidden rounded-none p-0" aria-label={`Ouvrir la photo ${index + 1} de ${review.name}`} onClick={() => { if (carousel?.clickAllowed() !== false) onPhoto(review, index); }}>
          <StoreImage src={photo.url} alt={`Photo du produit partagée par ${review.name}`} loading="lazy" className={compact ? "h-28 w-full object-cover" : "aspect-[4/3] w-full object-cover"} />
        </Button>
      </div>)}
    </div>
    </div>
    {photos.length > 1 && <>
      <Button type="button" variant="secondary" size="icon" className="absolute left-2 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full shadow-sm" aria-label={`Photo précédente de ${review.name}`} onClick={() => carousel?.scrollPrev()}><ChevronLeft className="h-4 w-4" /></Button>
      <Button type="button" variant="secondary" size="icon" className="absolute right-2 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full shadow-sm" aria-label={`Photo suivante de ${review.name}`} onClick={() => carousel?.scrollNext()}><ChevronRight className="h-4 w-4" /></Button>
      <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-card/95 px-2 py-0.5 text-xs font-medium tabular-nums text-card-foreground" aria-live="polite" aria-atomic="true">{selected + 1} / {photos.length}</span>
    </>}
  </div>;
}