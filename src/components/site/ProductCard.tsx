import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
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
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="whitespace-nowrap text-base sm:text-xl font-extrabold text-price">{formatMAD(p.price)}</span>
          {off > 0 && <span className="whitespace-nowrap text-xs sm:text-sm text-muted-foreground line-through">{formatMAD(p.compare_price!)}</span>}
        </div>
      </div>
    </Link>
  );
}
