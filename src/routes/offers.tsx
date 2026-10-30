import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useOffers, useProducts, isOfferLive } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { Countdown } from "@/components/site/Countdown";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Offres — SOFAMAROC" },
      { name: "description", content: "Offres limitées sur les canapés et fauteuils, profitez-en avant la fin." },
      { property: "og:title", content: "Offres — SOFAMAROC" },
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
            <div key={o.id} className="overflow-hidden rounded-2xl border bg-card shadow-soft">
              <div className="relative aspect-video bg-muted">
                {img && <img src={img} alt={o.title} className="h-full w-full object-cover" />}
                {o.old_price && <span className="absolute right-3 top-3 rounded-full bg-brand px-3 py-1 text-sm font-bold text-primary-foreground">-{Math.round((1 - o.price / o.old_price) * 100)}%</span>}
              </div>
              {o.images.length > 1 && (
                <div className="flex gap-2 px-4 pt-3">
                  {o.images.slice(1, 6).map((m, i) => <img key={i} src={m.url} alt="" className="h-14 w-14 rounded-md object-cover" />)}
                </div>
              )}
              <div className="space-y-3 p-5">
                <h2 className="font-display text-2xl font-bold">{o.title}</h2>
                <p className="text-sm text-muted-foreground">{o.description}</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-price">{formatMAD(o.price)}</span>
                  {o.old_price && <span className="text-muted-foreground line-through">{formatMAD(o.old_price)}</span>}
                </div>
                <Countdown to={o.ends_at} compact />
                {p && <Link to="/product/$slug" params={{ slug: p.slug }} className="block rounded-xl bg-brand py-3 text-center font-bold text-primary-foreground">Commander maintenant</Link>}
              </div>
            </div>
          );
        })}
      </div>
    </SiteLayout>
  );
}
