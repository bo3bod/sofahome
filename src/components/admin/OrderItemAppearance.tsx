import { useState } from "react";
import type { Product } from "@/lib/data";
import { adminOrderAppearance, type OrderAppearanceItem } from "@/lib/orderImage";
import { formatMAD } from "@/lib/pricing";
import { StoreImage } from "@/components/site/StoreImage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

type Item = OrderAppearanceItem & { title: string; qty: number; price: number };

export function OrderItemAppearance({ item, product }: { item: Item; product?: Product }) {
  const [zoom, setZoom] = useState(false);
  const appearance = adminOrderAppearance(item, product);
  const [failed, setFailed] = useState<string | null>(null);
  const image = failed === appearance.image ? appearance.fallback : appearance.image;
  const options = Object.entries(item.options ?? {}).filter(([key, value]) => key !== "Couleur" && value);
  const label = `${item.title}${appearance.name ? ` — ${appearance.name}` : ""}`;

  return <div className="min-w-0 space-y-2 p-3">
    <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
      <div className="min-w-0 flex-1 break-words font-semibold">{item.title} × {item.qty}</div>
      <b className="whitespace-nowrap">{formatMAD(item.price * item.qty)}</b>
    </div>
    <div className="flex min-w-0 items-center gap-3">
      {image && <Button variant="outline" className="h-20 w-20 shrink-0 overflow-hidden rounded-md p-1" aria-label={`Agrandir la photo : ${label}`} title="Agrandir la photo" onClick={() => setZoom(true)}>
        <StoreImage src={image} alt={label} className="h-full w-full object-contain" onError={() => setFailed(appearance.image ?? null)} />
      </Button>}
      <div className="min-w-0 space-y-1 break-words">
        {appearance.name && <div className="font-medium">Couleur : {appearance.name}</div>}
        <div className="text-xs text-muted-foreground">{options.map(([key, value]) => `${key} : ${value}`).join(" · ")}</div>
      </div>
    </div>
    <Dialog open={zoom} onOpenChange={setZoom}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-3xl rounded-lg p-4 sm:p-6">
        <DialogTitle className="pr-8 leading-snug">{item.title}</DialogTitle>
        <DialogDescription>{appearance.name ? `Couleur : ${appearance.name}` : "Photo du produit commandé"}</DialogDescription>
        {image && <StoreImage src={image} alt={label} className="max-h-[70dvh] w-full object-contain" onError={() => setFailed(appearance.image ?? null)} />}
      </DialogContent>
    </Dialog>
  </div>;
}