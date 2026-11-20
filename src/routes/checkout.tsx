import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CustomerForm, type Customer } from "@/components/site/CustomerForm";
import { useCart } from "@/lib/cart";
import { formatMAD } from "@/lib/pricing";
import { useSettings, btnStyle } from "@/lib/data";
import { createOrder } from "@/lib/orders.functions";
import { safelyTrack } from "@/lib/shopTracking";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Finaliser la commande — SOFAHOME" },
      { name: "description", content: "Saisissez vos informations pour confirmer la commande, paiement à la livraison." },
      { property: "og:title", content: "Finaliser la commande — SOFAHOME" },
      { property: "og:description", content: "Confirmation de commande et paiement à la livraison." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const c = useCart();
  const { data: s } = useSettings();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const began = useRef(false);
  useEffect(() => {
    if (began.current || !c.items.length) return;
    began.current = true;
    safelyTrack("InitiateCheckout", { content_ids: c.items.map(i => i.product_id), currency: "MAD", value: c.total, num_items: c.count, items: c.items.map(i => ({ item_id: i.product_id, price: i.price, quantity: i.qty })) });
  }, [c.items, c.total, c.count]);

  const submit = async (cu: Customer) => {
    setBusy(true);
    try {
      const r = await createOrder({ data: { ...cu, source: "site", items: c.items.map((i) => ({ product_id: i.product_id, qty: i.qty, options: i.options })) } });
      c.clear();
      nav({ to: "/thank-you", search: { id: r.id } });
    } catch (e: any) {
      toast.error(e.message ?? "Erreur");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SiteLayout popup={false}>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-5">
        <div className="md:col-span-3">
          <h1 className="mb-6 font-display text-3xl font-bold">Informations de livraison</h1>
          {c.items.length === 0 ? (
            <div className="text-muted-foreground">Le panier est vide. <Link to="/" className="text-brand">Acheter maintenant</Link></div>
          ) : (
            <CustomerForm onSubmit={submit} busy={busy} submitLabel="Confirmer la commande" submitStyle={btnStyle(s, "checkout")} />
          )}
        </div>
        <aside className="h-fit rounded-2xl border p-5 md:col-span-2">
          <h2 className="mb-4 font-bold">Récapitulatif de la commande</h2>
          <div className="space-y-3">
            {c.items.map((i) => (
              <div key={i.key} className="flex gap-3 text-sm">
                {i.image && <img src={i.image} alt="" className="h-14 w-14 rounded-md object-cover" />}
                <div className="flex-1">
                  <div className="font-medium">{i.title} × {i.qty}</div>
                  <div className="text-xs text-muted-foreground">{Object.values(i.options).join(" · ")}</div>
                </div>
                <div className="font-bold">{formatMAD(i.price * i.qty)}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t pt-4 font-bold">
            <span>Total</span><span className="text-price text-xl">{formatMAD(c.total)}</span>
          </div>
        </aside>
      </div>
    </SiteLayout>
  );
}
