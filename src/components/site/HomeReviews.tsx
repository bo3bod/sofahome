import { StoreImage } from "@/components/site/StoreImage";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReviews, type Product } from "@/lib/data";
import { approvedHomeReviews } from "@/lib/homeReviews";
import { StarRow } from "./ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export function HomeReviews({ title, products }: { title: string; products: Product[] }) {
  const { data: reviews = [], isPending, isError } = useReviews();
  const rows = approvedHomeReviews(reviews, products);
  const [viewportRef, carousel] = useEmblaCarousel(
    { align: "start", loop: true, breakpoints: { "(min-width: 768px)": { active: false } } },
    [AutoScroll({ speed: 0.55, direction: "forward", stopOnInteraction: false, stopOnMouseEnter: false })],
  );
  const [selected, setSelected] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);

  useEffect(() => {
    if (!carousel) return;
    // Respect reduced-motion: keep the carousel static.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      carousel.plugins().autoScroll?.stop();
    }
    const sync = () => {
      setSelected(carousel.selectedScrollSnap());
      setCanPrev(carousel.canScrollPrev());
      setCanNext(carousel.canScrollNext());
    };
    sync();
    carousel.on("select", sync).on("reInit", sync);
    return () => { carousel.off("select", sync).off("reInit", sync); };
  }, [carousel]);

  return (
    <section aria-label={title || "Avis clients"} className="bg-muted">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
        {title && <div className="mb-8 text-center">
          <h2 className="font-display text-3xl font-bold md:text-4xl">{title}</h2>
          <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-brand" />
        </div>}
        {isPending ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((n) => <Skeleton key={n} className="h-48 rounded-lg" />)}</div>
          : isError ? <p className="text-center text-muted-foreground">Les avis sont momentanément indisponibles.</p>
          : !rows.length ? <p className="text-center text-muted-foreground">Aucun avis publié pour le moment.</p>
          : <>
          <div ref={viewportRef} className="overflow-hidden" role="region" aria-label="Avis de nos clients" aria-roledescription="carrousel">
          <div className="flex items-start gap-4 md:grid md:items-stretch md:grid-cols-2 lg:grid-cols-3">
            {(rows.length === 2 ? [...rows, ...rows] : rows).map(({ review: r, product }, i) => {
              const index = i % rows.length;
              const date = new Date(r.created_at);
              const photo = product?.media?.find((m) => m.type === "image");
              const isExpanded = expanded.includes(r.id);
              return <article key={`${r.id}-${i}`} aria-label={`Avis ${index + 1} sur ${rows.length}`} className="flex min-w-0 shrink-0 basis-[94%] flex-col rounded-lg border bg-card p-4 text-card-foreground md:p-5">
              <div aria-label={`Note ${r.rating} sur 5`}><StarRow rating={r.rating} size="h-5 w-5" /></div>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-3">
                <span className="min-w-0 break-words text-left font-semibold">{r.name}</span>
                {r.city && <span className="min-w-0 break-words text-right text-sm text-muted-foreground">{r.city}</span>}
              </div>
              {!Number.isNaN(date.getTime()) && <time dateTime={r.created_at} className="mt-1 text-xs text-muted-foreground">{date.toLocaleDateString("fr-MA", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca" })}</time>}
              {r.title && <h3 className="mt-3 break-words font-display font-semibold">{r.title}</h3>}
              {r.body && <p className={`mt-2 whitespace-pre-line break-words text-base leading-relaxed text-muted-foreground md:text-sm ${r.body.length > 220 && !isExpanded ? "line-clamp-4" : ""}`}>{r.body}</p>}
              {r.body?.length > 220 && <Button variant="link" className="h-auto self-start px-0 py-1 text-xs text-muted-foreground" aria-expanded={isExpanded} onClick={() => setExpanded((ids) => isExpanded ? ids.filter((id) => id !== r.id) : [...ids, r.id])}>{isExpanded ? "Réduire l’avis" : "Lire la suite"}</Button>}
              {!!r.photos?.length && <div className="mt-3 flex gap-2 overflow-x-auto">{r.photos.map((photo, i) => <a key={i} href={photo.url} target="_blank" rel="noreferrer" className="shrink-0" aria-label={`Photo ${i + 1} de l’avis de ${r.name}`}><StoreImage thumbnail src={photo.url} alt={`Photo client ${i + 1}`} loading="lazy" className="h-16 w-16 rounded object-cover" /></a>)}</div>}
              {product && <div className="mt-auto pt-4"><div className="flex min-h-11 items-center gap-3 border-t pt-3 text-sm font-semibold">
                {photo && <StoreImage thumbnail src={photo.url} alt={product.title} loading="lazy" className="h-14 w-14 shrink-0 object-contain" />}
                <div className="min-w-0">
                  <p className="break-words leading-snug">{product.title}</p>
                  {product.active && <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-1 inline-flex min-h-8 items-center text-brand underline-offset-4 hover:underline">Voir le produit →</Link>}
                </div>
              </div></div>}
            </article>;
            })}
          </div>
          </div>
          {rows.length > 1 && <div className="mt-4 flex items-center justify-center gap-4 md:hidden">
            <Button variant="outline" size="icon" className="h-10 w-10 rounded-full" aria-label="Avis précédent" title="Avis précédent" disabled={!canPrev} onClick={() => carousel?.scrollPrev()}><ChevronLeft /></Button>
            <span aria-live="polite" aria-atomic="true" className="min-w-12 text-center text-sm tabular-nums text-muted-foreground">{(selected % rows.length) + 1} / {rows.length}</span>
            <Button variant="outline" size="icon" className="h-10 w-10 rounded-full" aria-label="Avis suivant" title="Avis suivant" disabled={!canNext} onClick={() => carousel?.scrollNext()}><ChevronRight /></Button>
          </div>}
          </>}
      </div>
    </section>
  );
}