import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StoreImage } from "./StoreImage";
import type { Review } from "@/lib/data";

export type ReviewPhotoSelection = { review: Review; index: number } | null;
export function ReviewPhotoLightbox({ selection, onChange }: { selection: ReviewPhotoSelection; onChange: (selection: ReviewPhotoSelection) => void }) {
  const photos = selection?.review.photos ?? [];
  const move = (delta: number) => { if (selection && photos.length) onChange({ ...selection, index: (selection.index + delta + photos.length) % photos.length }); };
  return <Dialog open={Boolean(selection)} onOpenChange={(open) => !open && onChange(null)}><DialogContent className="w-[calc(100%-2rem)] max-w-4xl rounded-[20px] p-4 pt-10" onKeyDown={(event) => { if (event.key === "ArrowRight") move(1); if (event.key === "ArrowLeft") move(-1); }}>
    <DialogTitle className="tracking-normal">Photos de {selection?.review.name}</DialogTitle><DialogDescription>Photo {(selection?.index ?? 0) + 1} sur {photos.length}</DialogDescription>
    {selection && photos[selection.index] && <StoreImage src={photos[selection.index].url} alt={`Photo ${selection.index + 1} de ${selection.review.name}`} className="max-h-[65dvh] w-full object-contain" />}
    {photos.length > 1 && <div className="flex justify-center gap-3"><Button size="icon" variant="outline" aria-label="Photo précédente" onClick={() => move(-1)}><ChevronLeft /></Button><Button size="icon" variant="outline" aria-label="Photo suivante" onClick={() => move(1)}><ChevronRight /></Button></div>}
  </DialogContent></Dialog>;
}