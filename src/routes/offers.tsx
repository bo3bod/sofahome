import { StoreImage } from "@/components/site/StoreImage";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Truck, Banknote, ArrowRight } from "lucide-react";
import { OfferFlame } from "@/components/site/OfferFlame";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useOffers, useProducts, isOfferLive } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { Countdown } from "@/components/site/Countdown";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Offres — SOFAHOME" },
      { name: "description", content: "Offres limitées sur les canapés et fauteuils, profitez-en avant la fin." },
      { property: "og:title", content: "Offres — SOFAHOME" },
      { property: "og:description", content: "Offres limitées sur les canapés et fauteuils." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Offers,
});

function Offers() {
  const { data: offers } = useOffers();
  const { data: products } = useProducts();
  const live = (offers ?? []).filter((o) => isOfferLive(o));
  return (
    <SiteLayout popup={false}>
      <section className="bg-secondary py-14 text-center text-secondary-foreground">
        <Flame className="mx-auto h-10 w-10 text-brand" />
        <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">Offres exclusives</h1>
        <p className="mt-2 opacity-70">Offres pour une durée limitée</p>
      </section>
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-2">
        {live.length === 0 && <div className="col-span-full py-16 text-center text-muted-foreground">Aucune offre pour le moment.</div>}
        {live.map((o) => {
          const p = products?.find((x) => x.id === o.product_id);
          const img = o.images[0]?.url ?? p?.media[0]?.url;
          return (
            <div key={o.id} className={`relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition ${p ? "hover:-translate-y-0.5 hover:shadow-lg" : ""}`}>
              {p && <Link to="/product/$slug" params={{ slug: p.slug }} aria-label={o.title} className="absolute inset-0 z-0" />}
              <div className="pointer-events-none relative aspect-video bg-muted">
                {img && <StoreImage src={img} alt={o.title} className="h-full w-full object-cover" />}
                {o.old_price && <span className="absolute right-3 top-3 rounded-full bg-brand px-3 py-1 text-sm font-bold text-primary-foreground">-{Math.round((1 - o.price / o.old_price) * 100)}%</span>}
              </div>
              {o.images.length > 1 && (
                <div className="pointer-events-none relative z-10 flex gap-2 px-4 pt-3">
                  {o.images.slice(1, 6).map((m, i) => <StoreImage thumbnail key={i} src={m.url} loading="lazy" alt="" className="h-14 w-14 rounded-md object-cover" />)}
                </div>
              )}
              <div className="pointer-events-none relative z-10 flex flex-1 flex-col space-y-3 p-5">
                <h2 className="font-display text-2xl font-bold">{o.title}</h2>
                <p className="text-sm text-muted-foreground">{o.description}</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-price">{formatMAD(o.price)}</span>
                  {o.old_price && <span className="text-muted-foreground line-through">{formatMAD(o.old_price)}</span>}
                </div>
                <Countdown to={o.ends_at} compact />
                {p && p.active && o.price > 0 ? (
                  <div className="pointer-events-auto mt-auto space-y-2 pt-2">
                    <Link to="/product/$slug" params={{ slug: p.slug }} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-center text-sm font-bold uppercase tracking-wide text-primary-foreground transition hover:opacity-90 sm:text-base">
                      Profiter de cette offre <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link to="/product/$slug" params={{ slug: p.slug }} className="block py-1 text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                      Voir les détails du produit
                    </Link>
                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><Banknote className="h-4 w-4 text-brand" />Paiement à la livraison</span>
                      <span className="inline-flex items-center gap-1"><Truck className="h-4 w-4 text-brand" />Livraison partout au Maroc</span>
                    </div>
                  </div>
                ) : p ? (
                  <Link to="/product/$slug" params={{ slug: p.slug }} className="pointer-events-auto block py-1 text-center text-sm text-muted-foreground hover:underline">Voir les détails du produit</Link>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </SiteLayout>
  );
}
