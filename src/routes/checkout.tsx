import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { CustomerForm, type Customer } from "@/components/site/CustomerForm";
import { useCart } from "@/lib/cart";
import { formatMAD } from "@/lib/pricing";
import { useSettings, useProducts, btnStyle } from "@/lib/data";
import { createOrder } from "@/lib/orders.functions";
import { trackConfirmedPurchase } from "@/lib/shopTracking";
import { checkoutCopy } from "@/lib/checkoutCopy";
import { StoreImage } from "@/components/site/StoreImage";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, Headset, Minus, Plus, ShieldCheck, ShoppingCart, Trash2, Truck } from "lucide-react";

const ADD_MORE_CLASS = "mt-4 w-full justify-start gap-2 whitespace-nowrap rounded-xl border-brand/40 py-5 pl-4 pr-14 text-base font-bold text-brand hover:bg-brand/5 hover:text-brand sm:justify-center sm:pr-4";

// createOrder caps every line at 99 pieces (src/lib/orders.functions.ts).
const MAX_QTY = 99;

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
  const { data: products } = useProducts();
  const copy = checkoutCopy(s?.theme.checkout);
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const deliveryForm = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      deliveryForm.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 4000);
    return () => window.clearTimeout(timer);
  }, []);

  const lastItem = c.items[c.items.length - 1];
  const addMoreCategory = lastItem ? products?.find((p) => p.id === lastItem.product_id)?.category : undefined;

  const submit = async (cu: Customer) => {
    setBusy(true);
    try {
      const r = await createOrder({ data: { ...cu, source: "site", items: c.items.map((i) => ({ product_id: i.product_id, qty: i.qty, options: i.options, ...(i.fabric_color_index !== undefined ? { fabric_color_index: i.fabric_color_index } : {}) })) } });
      await trackConfirmedPurchase(r).catch(() => {});
      await nav({ to: "/thank-you", search: { id: r.id } });
      c.clear();
    } catch (e: any) {
      toast.error(e.message ?? "Erreur");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SiteLayout popup={false} checkout>
      <div className="checkout-page mx-auto max-w-6xl px-3 pb-8 pt-4 sm:px-6 sm:pt-6">
        <nav aria-label={copy.informationStep} className="relative mx-auto mb-5 grid max-w-2xl grid-cols-3 text-center sm:mb-8">
          <div className="absolute left-[16.67%] right-[16.67%] top-5 h-0.5 bg-input"><div className="h-full w-1/2 bg-brand" /></div>
          {[{ label: copy.cartStep, Icon: ShoppingCart, state: "done" }, { label: copy.informationStep, Icon: Truck, state: "active" }, { label: copy.confirmationStep, Icon: Check, state: "pending" }].map(({ label, Icon, state }) => <div key={state} className="relative min-w-0 px-1" aria-current={state === "active" ? "step" : undefined}>
            <span className={`mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full ${state === "active" ? "bg-brand text-primary-foreground" : state === "done" ? "bg-accent text-brand" : "bg-input text-primary-foreground"}`}><Icon className="h-5 w-5" /></span>
            {state === "done" ? <Link to="/cart" className="text-sm text-muted-foreground sm:text-base">{label}</Link> : <span className={`block break-words text-sm sm:text-base ${state === "active" ? "font-bold text-brand" : "text-muted-foreground"}`}>{label}</span>}
          </div>)}
        </nav>
        {c.items.length === 0 ? <div className="py-16 text-center"><p className="mb-3">{copy.empty}</p><Link to="/" className="font-bold text-brand">{copy.shop}</Link></div> : <>
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-6">
            <section className="checkout-panel min-w-0 p-4 sm:p-6">
              <h2 className="checkout-heading mb-4 flex items-center gap-3"><ShoppingCart className="h-7 w-7 shrink-0 text-brand" /><span>{copy.orderTitle}</span></h2>
              <div className="space-y-4">{c.items.map((i) => {
                const product = products?.find((p) => p.id === i.product_id);
                const oldPrice = product?.price === i.price && product.compare_price && product.compare_price > i.price ? product.compare_price * i.qty : null;
                return <div key={i.key} className="min-w-0">
                  <div className="grid grid-cols-[80px_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
                  {i.image ? <StoreImage src={i.image} alt={i.title} className="aspect-[1.6] w-full rounded-lg bg-muted object-cover" /> : <div className="aspect-[1.6] rounded-lg bg-muted" />}
                  <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2">
                    <div className="min-w-0"><h3 className="checkout-product-title text-base font-bold leading-snug sm:text-lg">{i.title}</h3>
                      {Object.entries(i.options).map(([key, value]) => <p key={key} className="mt-1 break-words text-sm">{value}</p>)}
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm"><span className="font-bold">{copy.quantity}</span>
                        <div className="flex items-center gap-1">
                          <Button type="button" variant="outline" size="icon" disabled={busy || i.qty <= 1} className="h-8 w-8 shrink-0 text-brand" aria-label={`− ${copy.quantity} : ${i.title}`} title={`− ${copy.quantity}`} onClick={() => c.setQty(i.key, i.qty - 1)}><Minus className="h-4 w-4" /></Button>
                          <span className="min-w-8 text-center text-base font-bold tabular-nums">{i.qty}</span>
                          <Button type="button" variant="outline" size="icon" disabled={busy} className="h-8 w-8 shrink-0 text-brand" aria-label={`+ ${copy.quantity} : ${i.title}`} title={`+ ${copy.quantity}`} onClick={() => { if (i.qty >= MAX_QTY) { toast.error(copy.quantityMax); return; } c.setQty(i.key, i.qty + 1); }}><Plus className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    </div>
                    <div className="text-right"><p className="text-sm font-bold leading-snug text-price sm:text-xl">{formatMAD(i.price * i.qty)}</p>{oldPrice && <p className="text-xs text-muted-foreground line-through sm:text-sm">{formatMAD(oldPrice)}</p>}{c.items.length > 1 && <button type="button" onClick={() => c.remove(i.key)} aria-label={copy.removeItem} title={copy.removeItem} className="mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground hover:text-destructive sm:text-sm"><Trash2 className="h-4 w-4" />{copy.removeItem}</button>}</div>
                  </div>
                  </div>
                  <Link to="/product/$slug" params={{ slug: i.slug }} className="mt-2 inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-bold text-brand hover:underline"><ArrowLeft className="h-4 w-4 shrink-0" />{copy.backToProduct}</Link>
                </div>;
              })}</div>
              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t px-1 py-3 text-sm sm:text-base"><span className="flex items-center gap-3"><Truck className="h-6 w-6 shrink-0" />{copy.delivery}</span><span className="font-bold text-checkout-success">{copy.freeDelivery}</span></div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-brand/5 p-2 pl-3"><span className="text-base font-bold sm:text-lg">{copy.total}</span><span className="rounded-lg bg-brand px-3 py-1.5 text-lg font-bold text-primary-foreground sm:text-xl">{formatMAD(c.total)}</span></div>
              {addMoreCategory ? <Button asChild variant="outline" className={ADD_MORE_CLASS}><Link to="/category/$name" params={{ name: addMoreCategory }}><Plus className="h-5 w-5" />{copy.addMore}</Link></Button> : <Button asChild variant="outline" className={ADD_MORE_CLASS}><Link to="/" hash="products"><Plus className="h-5 w-5" />{copy.addMore}</Link></Button>}
            </section>
            <div ref={deliveryForm} className="min-w-0 scroll-mt-28"><CustomerForm onSubmit={submit} busy={busy} copy={copy} submitLabel={copy.submit} submitStyle={btnStyle(s, "checkout")} /></div>
          </div>
          <div className="checkout-panel mt-4 grid grid-cols-3 px-2 py-4 sm:mt-5 sm:px-5 lg:mt-6">
            {[{ Icon: Truck, title: copy.deliveryTrust, detail: copy.deliveryTrustDetail }, { Icon: ShieldCheck, title: copy.paymentTrust, detail: copy.paymentTrustDetail }, { Icon: Headset, title: copy.serviceTrust, detail: copy.serviceTrustDetail }].map(({ Icon, title, detail }, index) => <div key={index} className="flex min-w-0 flex-col items-center gap-2 px-1 text-center sm:flex-row sm:px-4 sm:text-left [&:not(:first-child)]:border-l"><Icon className="h-7 w-7 shrink-0 text-brand sm:h-9 sm:w-9" strokeWidth={1.5} /><div className="min-w-0 text-xs leading-snug sm:text-sm"><p className="font-bold">{title}</p><p className="text-muted-foreground">{detail}</p></div></div>)}
          </div>
        </>}
      </div>
    </SiteLayout>
  );
}
