import { StoreImage } from "@/components/site/StoreImage";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Play, Star, Box } from "lucide-react";
import { useReviewStats, type Product } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { useFavorites } from "@/lib/favorites";

export function ProductCard({ p, thumbs = false, insetPrimaryImage = false }: { p: Product; thumbs?: boolean; insetPrimaryImage?: boolean }) {
  const imgs = p.media.filter((m) => m.type === "image");
  const [hovered, setHovered] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const first = hover != null ? imgs[hover] : imgs[0] ?? p.media.find((m) => m.type === "video") ?? p.media.find((m) => m.type === "model") ?? p.media[0];
  const second = imgs[1];
  const off = p.compare_price && p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
  const { data: stats } = useReviewStats();
  const st = stats?.[p.id];
  return (
    <Link to="/product/$slug" params={{ slug: p.slug }} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)} className="group block overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-square overflow-hidden bg-card">
        {first?.type === "video" ? (
          <video src={first.url} preload="none" muted playsInline className="h-full w-full object-contain" />
        ) : first?.type === "model" ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-secondary"><Box className="h-8 w-8 text-secondary-foreground" /><span className="text-[10px] font-bold uppercase text-secondary-foreground">Vue 3D</span></div>
        ) : first ? (
          <>
            <StoreImage thumbnail src={first.url} alt={p.title} loading="lazy" className={`h-full w-full object-contain ${insetPrimaryImage && first === imgs[0] ? "p-[12%]" : "p-2"} transition duration-500 group-hover:scale-105`} />
            {second && hovered && hover == null && <StoreImage thumbnail src={second.url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain p-2 bg-card opacity-0 transition duration-500 group-hover:opacity-100" />}
          </>
        ) : null}
        {off > 0 && <span className="absolute right-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-bold text-primary-foreground">-{off}%</span>}
        <FavButton id={p.id} className="absolute left-3 top-3" />
        {p.media.some((m) => m.type === "video") && <span className="absolute bottom-3 left-3 rounded-full bg-secondary/80 p-1.5 text-secondary-foreground"><Play className="h-3 w-3" /></span>}
        {p.media.some((m) => m.type === "model") && <span className="absolute bottom-3 right-3 rounded-full bg-secondary/80 p-1.5 text-secondary-foreground"><Box className="h-3 w-3" /></span>}
        {thumbs && imgs.length > 1 && (
          <div className="absolute inset-x-3 bottom-3 flex gap-1.5">
            {imgs.slice(0, 4).map((m, i) => (
              <span key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="h-9 w-9 overflow-hidden rounded border bg-card"><StoreImage thumbnail loading="lazy" src={m.url} alt="" className="h-full w-full object-contain" /></span>
            ))}
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="font-display text-sm sm:text-lg font-semibold leading-snug line-clamp-1">{p.title}</h3>
        <Stars id={p.id} real={st} />
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="whitespace-nowrap text-base sm:text-xl font-extrabold text-price">{formatMAD(p.price)}</span>
          {off > 0 && <span className="whitespace-nowrap text-xs sm:text-sm text-muted-foreground line-through">{formatMAD(p.compare_price!)}</span>}
        </div>
      </div>
    </Link>
  );
}

export function FavButton({ id, className = "" }: { id: string; className?: string }) {
  const fav = useFavorites();
  const on = fav.has(id);
  return (
    <button
      type="button"
      aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); fav.toggle(id); }}
      className={`flex h-9 w-9 items-center justify-center rounded-full border bg-card shadow-sm transition hover:text-brand ${on ? "text-brand" : "text-foreground"} ${className}`}
    >
      <Heart className={`h-4 w-4 ${on ? "fill-current" : ""}`} strokeWidth={1.75} />
    </button>
  );
}

export function StarRow({ rating, size = "h-3.5 w-3.5" }: { rating: number; size?: string }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} text-brand ${rating >= n - 0.25 ? "fill-current" : ""}`} strokeWidth={1.5} />
      ))}
    </div>
  );
}

/** Note réelle si le produit a des avis approuvés, sinon note indicative stable. */
function Stars({ id, real }: { id: string; real?: { avg: number; count: number } }) {
  const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rating = real ? real.avg : 4.5 + (h % 6) / 10;
  const count = real ? real.count : 12 + (h % 140);
  return (
    <div className="mt-1.5 flex items-center gap-1" aria-label={`Note ${rating.toFixed(1)} sur 5`}>
      <StarRow rating={rating} />
      <span className="text-[11px] text-muted-foreground">({count})</span>
    </div>
  );
}

/** Compact pieces (armchairs, MILO) fill the square photo more than sofas; inset them so listing cards look balanced. */
export function needsInsetImage(p: Product) {
  return p.slug === "milano-corner" || /fauteuil/i.test(p.category ?? "");
}
