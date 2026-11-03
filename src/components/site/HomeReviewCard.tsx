import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreImage } from "./StoreImage";
import type { Product, Review } from "@/lib/data";

export function ReviewStars({ rating, large = false }: { rating: number; large?: boolean }) {
  return <div className="flex gap-0.5 text-review-gold" aria-label={`Note ${rating.toFixed(1)} sur 5`}>
    {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${large ? "h-8 w-8" : "h-5 w-5"} ${rating >= n - 0.5 ? "fill-current" : "fill-none"}`} strokeWidth={1.5} />)}
  </div>;
}

export function HomeReviewCard({ review: r, product, onPhoto }: { review: Review; product?: Product; onPhoto: (review: Review, index: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const productPhoto = product?.media?.find((m) => m.type === "image");
  const date = new Date(r.created_at);
  return <article className="flex h-full min-w-0 flex-col rounded-[20px] border bg-card p-4 text-card-foreground shadow-review md:p-5" aria-label={`Avis de ${r.name}`}>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-muted text-lg font-bold text-muted-foreground" aria-hidden="true">{r.name.trim().slice(0, 1).toUpperCase()}</div>
        <div className="min-w-0"><p dir="auto" className="break-words text-sm font-bold">{r.name}</p>{r.city && <p className="mt-1 flex min-w-0 items-center gap-1 text-xs"><MapPin className="h-3.5 w-3.5 shrink-0 text-brand" /><span dir="auto" className="break-words">{r.city}</span></p>}</div>
      </div>
      {r.order_id && <span className="inline-flex items-center gap-1 rounded-full bg-review-verified-bg px-2 py-1 text-[10px] font-bold text-review-verified"><Check className="h-3 w-3 shrink-0" />Achat vérifié</span>}
    </div>
    <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2"><ReviewStars rating={r.rating} />{!Number.isNaN(date.getTime()) && <time dateTime={r.created_at} className="text-[10px] text-muted-foreground">{date.toLocaleDateString("fr-MA", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Casablanca" })}</time>}</div>
    {r.title && <h3 dir="auto" className="mt-3 break-words text-sm font-bold">{r.title}</h3>}
    <p dir="auto" className={`mt-2 whitespace-pre-line break-words text-sm leading-relaxed ${!expanded ? "line-clamp-6" : ""}`}>{r.body}</p>
    {r.body.length > 260 && <Button variant="link" className="h-auto self-start px-0 py-1 text-xs text-muted-foreground" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Réduire l’avis" : "Lire la suite"}</Button>}
    <div className="mt-auto pt-4">
      {!!r.photos?.length && <div className="grid grid-cols-2 gap-2">{r.photos.slice(0, 2).map((photo, index) => <Button key={photo.url} variant="ghost" className={`relative h-auto overflow-hidden rounded-lg p-0 ${r.photos?.length === 1 ? "col-span-2" : ""}`} aria-label={`Ouvrir la photo ${index + 1} de ${r.name}`} onClick={() => onPhoto(r, index)}><StoreImage src={photo.url} alt={`Photo du produit partagée par ${r.name}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />{index === 1 && (r.photos?.length ?? 0) > 2 && <span className="absolute inset-0 grid place-items-center bg-header/60 text-xl font-bold text-header-foreground">+{(r.photos?.length ?? 0) - 2}</span>}</Button>)}</div>}
      {product && <div className="mt-3 flex min-w-0 items-center gap-2 border-t pt-3">{productPhoto && <StoreImage thumbnail src={productPhoto.url} alt={product.title} className="h-9 w-9 shrink-0 rounded object-contain" loading="lazy" />}<div className="min-w-0"><p className="truncate text-xs font-semibold">{product.title}</p>{product.active && <Link to="/product/$slug" params={{ slug: product.slug }} className="text-xs font-semibold text-brand hover:underline">Voir le produit →</Link>}</div></div>}
    </div>
  </article>;
}