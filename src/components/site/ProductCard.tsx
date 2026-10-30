import { Link } from "@tanstack/react-router";
import { Play, Star } from "lucide-react";
import type { Product } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";

export function ProductCard({ p }: { p: Product }) {
  const first = p.media.find((m) => m.type === "image") ?? p.media[0];
  const second = p.media.filter((m) => m.type === "image")[1];
  const off = p.compare_price && p.compare_price > p.price ? Math.round((1 - p.price / p.compare_price) * 100) : 0;
  return (
    <Link to="/product/$slug" params={{ slug: p.slug }} className="group block overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-square overflow-hidden bg-card">
        {first?.type === "video" ? (
          <video src={first.url} muted playsInline className="h-full w-full object-contain" />
        ) : first ? (
          <>
            <img src={first.url} alt={p.title} loading="lazy" className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105" />
            {second && <img src={second.url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain p-2 bg-card opacity-0 transition duration-500 group-hover:opacity-100" />}
          </>
        ) : null}
        {off > 0 && <span className="absolute right-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-bold text-primary-foreground">-{off}%</span>}
        {p.media.some((m) => m.type === "video") && <span className="absolute left-3 top-3 rounded-full bg-secondary/80 p-1.5 text-secondary-foreground"><Play className="h-3 w-3" /></span>}
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="font-display text-sm sm:text-lg font-semibold leading-snug line-clamp-1">{p.title}</h3>
        <Stars id={p.id} />
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="whitespace-nowrap text-base sm:text-xl font-extrabold text-price">{formatMAD(p.price)}</span>
          {off > 0 && <span className="whitespace-nowrap text-xs sm:text-sm text-muted-foreground line-through">{formatMAD(p.compare_price!)}</span>}
        </div>
      </div>
    </Link>
  );
}

/** Note affichée (4,5 à 5 étoiles), stable par produit. */
function Stars({ id }: { id: string }) {
  const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rating = 4.5 + (h % 6) / 10;
  const count = 12 + (h % 140);
  return (
    <div className="mt-1.5 flex items-center gap-1" aria-label={`Note ${rating.toFixed(1)} sur 5`}>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={`h-3.5 w-3.5 text-brand ${rating >= n - 0.25 ? "fill-current" : ""}`} strokeWidth={1.5} />
        ))}
      </div>
      <span className="text-[11px] text-muted-foreground">({count})</span>
    </div>
  );
}
