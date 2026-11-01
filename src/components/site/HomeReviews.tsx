import { Link } from "@tanstack/react-router";
import { useReviews, type Product } from "@/lib/data";
import { approvedHomeReviews } from "@/lib/homeReviews";
import { StarRow } from "./ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

export function HomeReviews({ title, products }: { title: string; products: Product[] }) {
  const { data: reviews = [], isPending, isError } = useReviews();
  const rows = approvedHomeReviews(reviews, products);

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
          : <div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rows.map(({ review: r, product }) => <article key={r.id} className="flex min-w-0 flex-col rounded-lg border bg-card p-5 text-card-foreground">
              <div aria-label={`Note ${r.rating} sur 5`}><StarRow rating={r.rating} size="h-4 w-4" /></div>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <span className="min-w-0 break-words font-semibold">{r.name}</span>
                {r.city && <span className="break-words text-sm text-muted-foreground">{r.city}</span>}
              </div>
              {r.title && <h3 className="mt-3 break-words font-display font-semibold">{r.title}</h3>}
              {r.body && <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">{r.body}</p>}
              {!!r.photos?.length && <div className="mt-4 flex flex-wrap gap-2">{r.photos.map((photo, i) => <a key={i} href={photo.url} target="_blank" rel="noreferrer" aria-label={`Photo ${i + 1} de l’avis de ${r.name}`}><img src={photo.url} alt={`Photo client ${i + 1}`} loading="lazy" className="h-20 w-20 rounded object-cover" /></a>)}</div>}
              {product && <div className="mt-auto pt-4"><Link to="/product/$slug" params={{ slug: product.slug }} className="flex min-h-11 items-center gap-3 border-t pt-3 text-sm font-semibold transition hover:text-brand">
                {product.media?.find((m) => m.type === "image") && <img src={product.media.find((m) => m.type === "image")?.url} alt="" loading="lazy" className="h-12 w-12 shrink-0 object-contain" />}
                <span className="min-w-0 break-words">{product.title}</span>
              </Link></div>}
            </article>)}
          </div>}
      </div>
    </section>
  );
}