import { StoreImage } from "@/components/site/StoreImage";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, Flame } from "lucide-react";
import { useOffers, useProducts, isOfferLive, type Offer } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { Countdown } from "./Countdown";

export function OfferPopup() {
  const { data: offers } = useOffers();
  const { data: products } = useProducts();
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState<Offer | null>(null);

  useEffect(() => {
    if (!offers) return;
    const live = offers.find((o) => o.show_popup && isOfferLive(o));
    if (!live) return;
    if (sessionStorage.getItem("offer-seen") === live.id) return;
    const t = setTimeout(() => {
      setOffer(live);
      setOpen(true);
      sessionStorage.setItem("offer-seen", live.id);
    }, 5000);
    return () => clearTimeout(t);
  }, [offers]);

  if (!open || !offer) return null;
  const product = products?.find((p) => p.id === offer.product_id);
  const img = offer.images[0]?.url ?? product?.media[0]?.url;
  const discount =
    offer.old_price && offer.old_price > offer.price
      ? Math.round((1 - offer.price / offer.old_price) * 100)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/70 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div className="animate-pop relative w-full max-w-3xl overflow-hidden rounded-2xl bg-card shadow-brand md:grid md:grid-cols-2" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => setOpen(false)} className="absolute right-3 top-3 z-10 rounded-full bg-brand p-2 text-primary-foreground shadow transition hover:opacity-90" aria-label="Fermer">
          <X className="h-4 w-4" />
        </button>
        <div className="relative bg-muted">
          {img && <StoreImage src={img} alt={offer.title} className="h-60 w-full object-cover md:h-full" />}
          <div className="animate-slide-in-left absolute left-0 top-4 flex items-center gap-1 rounded-r-full bg-brand px-4 py-1.5 text-sm font-bold text-primary-foreground">
            <Flame className="h-4 w-4" /> Offre limitée
          </div>
          {discount !== null && (
            <div className="animate-slide-in-left absolute bottom-4 right-4 flex h-24 w-24 flex-col items-center justify-center gap-0.5 rounded-full bg-brand text-primary-foreground ring-4 ring-white/90 shadow-brand md:h-28 md:w-28">
              <span className="text-2xl font-extrabold leading-none tabular-nums md:text-3xl">-{discount}%</span>
              <span className="text-[9px] font-bold uppercase tracking-widest opacity-90 md:text-[10px]">de remise</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 bg-secondary p-6 text-secondary-foreground">
          <h3 className="font-display text-3xl font-bold">{offer.title}</h3>
          <p className="text-sm opacity-80">{offer.description}</p>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-brand">{formatMAD(offer.price)}</span>
            {offer.old_price && <span className="text-lg line-through opacity-60">{formatMAD(offer.old_price)}</span>}
          </div>
          <div>
            <div className="mb-2 text-xs opacity-70">L'offre se termine dans</div>
            <Countdown to={offer.ends_at} compact />
          </div>
          <Link
            to={product ? "/product/$slug" : "/offers"}
            params={product ? { slug: product.slug } : (undefined as any)}
            onClick={() => setOpen(false)}
            className="mt-auto rounded-xl bg-brand py-3 text-center font-bold text-primary-foreground transition hover:opacity-90"
          >
            Profitez de l'offre maintenant
          </Link>
        </div>
      </div>
    </div>
  );
}
