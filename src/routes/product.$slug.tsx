import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Camera, Box, ShoppingCart, Zap, Check, Banknote, Truck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useProduct, useSettings, useOffers, isOfferLive, btnStyle, DEFAULT_BUTTONS } from "@/lib/data";
import { computePrice, formatMAD, buildWhatsAppMessage } from "@/lib/pricing";
import { useCart } from "@/lib/cart";
import { WhatsAppIcon, CornerSofaIcon } from "@/components/site/BrandIcons";
import { Spin360 } from "@/components/site/Spin360";
import { ModelViewer } from "@/components/site/ModelViewer";
import { ARCamera } from "@/components/site/ARCamera";
import { CustomerForm, type Customer } from "@/components/site/CustomerForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { createOrder } from "@/lib/orders.functions";

export const Route = createFileRoute("/product/$slug")({
  head: () => ({
    meta: [
      { title: "Détails du produit — SOFAMAROC" },
      { name: "description", content: "Découvrez les images du produit, ses variantes, et essayez-le chez vous avec la caméra." },
      { property: "og:title", content: "Détails du produit — SOFAMAROC" },
      { property: "og:description", content: "Canapé ou fauteuil de haute qualité, paiement à la livraison." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

const DIRECTION = "Orientation";

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useProduct(slug);
  const { data: s } = useSettings();
  const { data: offers } = useOffers();
  const cart = useCart();
  const nav = useNavigate();
  const [active, setActive] = useState(0);
  const [view, setView] = useState<"media" | "3d">("media");
  const [sel, setSel] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [ar, setAr] = useState(false);
  const [wa, setWa] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"specs" | "desc">("specs");

  useEffect(() => {
    if (!p) return;
    const init: Record<string, string> = {};
    p.variant_groups.forEach((g) => g.values[0] && (init[g.name] = g.values[0].label));
    if (p.has_direction) init[DIRECTION] = "Droite";
    setSel(init);
  }, [p?.id]);

  const offer = p ? offers?.find((o) => o.product_id === p.id && isOfferLive(o)) : undefined;
  const price = useMemo(() => (p ? computePrice(offer ? offer.price : p.price, p.variant_groups, sel) : 0), [p, sel, offer]);
  if (isLoading) return <SiteLayout popup={false}><div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2"><Skeleton className="aspect-square rounded-2xl" /><Skeleton className="h-96" /></div></SiteLayout>;
  if (!p) return <SiteLayout popup={false}><div className="py-32 text-center">Produit introuvable. <Link to="/" className="text-brand">Accueil</Link></div></SiteLayout>;

  const dirImgs = p.has_direction ? (["Droite", "Gauche"] as const).map((d) => p.direction_images?.[d]).filter((u): u is string => !!u && !p.media.some((m) => m.url === u)) : [];
  const media = [...p.media, ...dirImgs.map((url) => ({ url, type: "image" as const }))];
  const cur = media[active];
  const has3d = !!p.model_url || p.spin_images.length > 1;
  const arImage = (() => {
    for (const g of p.variant_groups) {
      const v = g.values.find((x) => x.label === sel[g.name]);
      if (v?.image) return v.image;
    }
    return media.find((m) => m.type === "image")?.url;
  })();

  const pick = (g: string, label: string, image?: string) => {
    setSel({ ...sel, [g]: label });
    if (image) {
      const idx = media.findIndex((m) => m.url === image);
      if (idx >= 0) { setActive(idx); setView("media"); }
    }
  };

  const item = { product_id: p.id, slug: p.slug, title: p.title, image: arImage, price, qty, options: sel };
  const addToCart = () => { cart.add(item); toast.success("Ajouté au panier"); };

  const orderWhatsApp = async (c: Customer) => {
    setBusy(true);
    try {
      const r = await createOrder({ data: { ...c, source: "whatsapp", items: [{ product_id: p.id, qty, options: sel }] } });
      const msg = buildWhatsAppMessage({ name: c.customer_name, city: c.city, address: c.address, phone: c.phone, items: [{ title: p.title, qty, price, options: sel }], total: r.total });
      window.open(`https://wa.me/${s?.whatsapp ?? ""}?text=${encodeURIComponent(msg)}`, "_blank");
      setWa(false);
      nav({ to: "/thank-you", search: { id: r.id } });
    } catch (e: any) {
      toast.error(e.message ?? "Erreur");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SiteLayout popup={false}>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-8 md:grid-cols-2 md:py-12">
        {/* Gallery */}
        <div className="md:sticky md:top-24 md:self-start">
          <div className="relative aspect-square overflow-hidden rounded-2xl border bg-muted">
            {view === "3d" ? (
              p.model_url ? <ModelViewer src={p.model_url} poster={media[0]?.url} alt={p.title} /> : <Spin360 images={p.spin_images} />
            ) : cur?.type === "video" ? (
              <video key={cur.url} src={cur.url} controls autoPlay muted playsInline className="h-full w-full object-contain bg-secondary" />
            ) : cur ? (
              <img src={cur.url} alt={p.title} className="h-full w-full object-contain" />
            ) : null}
            <div className="absolute bottom-3 right-3 flex gap-2">
              {has3d && (
                <button onClick={() => setView(view === "3d" ? "media" : "3d")} className="flex items-center gap-1 rounded-full bg-secondary/90 px-3 py-2 text-xs font-bold text-secondary-foreground shadow">
                  <Box className="h-4 w-4" /> {view === "3d" ? "Images" : "Vue 3D"}
                </button>
              )}
              {arImage && (
                <button onClick={() => setAr(true)} className="flex items-center gap-1 rounded-full bg-brand px-3 py-2 text-xs font-bold text-primary-foreground shadow-brand" aria-label="Essayer avec la caméra">
                  <Camera className="h-4 w-4" /> Essayez-le chez vous
                </button>
              )}
            </div>
          </div>
          {media.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {media.map((m, idx) => (
                <button key={idx} onClick={() => { setActive(idx); setView("media"); }} className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-muted transition ${idx === active && view === "media" ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  {m.type === "video" ? <video src={m.url} muted className="h-full w-full object-cover" /> : <img src={m.url} alt="" className="h-full w-full object-cover" />}
                  {m.type === "video" && <span className="absolute inset-0 flex items-center justify-center text-lg text-primary-foreground">▶</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="font-display text-3xl font-bold md:text-4xl">{p.title}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-price">{formatMAD(price)}</span>
            {offer && <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-primary-foreground">Offre limitée</span>}
            {p.compare_price && p.compare_price > price && <span className="text-lg text-muted-foreground line-through">{formatMAD(p.compare_price)}</span>}
          </div>

          <div className="mt-6 space-y-5">
            {p.variant_groups.map((g) => (
              <div key={g.name}>
                <div className="mb-2 text-sm font-bold">{g.name}: <span className="font-normal text-muted-foreground">{sel[g.name]}</span></div>
                <div className="flex flex-wrap gap-2">
                  {g.values.map((v) => {
                    const on = sel[g.name] === v.label;
                    return (
                      <button key={v.label} onClick={() => pick(g.name, v.label, v.image)} className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm transition ${on ? "border-brand bg-accent" : "border-border hover:border-foreground/30"}`}>
                        {v.image ? <img src={v.image} alt="" className="h-9 w-9 rounded-md object-cover" /> : v.color ? <span className="h-6 w-6 rounded-full border" style={{ backgroundColor: v.color }} /> : null}
                        <span className="text-start">
                          <span className="block font-medium">{v.label}</span>
                          {(v.size || v.price != null) && (
                            <span className="block text-[11px] text-muted-foreground">{[v.size, v.price != null ? formatMAD(v.price) : ""].filter(Boolean).join(" · ")}</span>
                          )}
                        </span>
                        {on && <Check className="h-4 w-4 text-brand" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {p.has_direction && (
              <div>
                <div className="mb-2 text-sm font-bold">{DIRECTION}: <span className="font-normal text-muted-foreground">{sel[DIRECTION] === "Gauche" ? "Angle à gauche" : "Angle à droite"}</span></div>
                <div className="flex gap-2">
                  {(["Droite", "Gauche"] as const).map((d) => {
                    const on = sel[DIRECTION] === d;
                    return (
                      <button key={d} onClick={() => pick(DIRECTION, d, p.direction_images?.[d])} aria-label={d === "Droite" ? "Angle à droite" : "Angle à gauche"} className={`flex h-14 w-20 items-center justify-center border-2 transition ${on ? "border-header bg-header text-header-foreground" : "border-border bg-background text-foreground hover:border-foreground/40"}`}>
                        <CornerSofaIcon side={d === "Droite" ? "right" : "left"} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold">Quantité</span>
              <div className="flex items-center rounded-xl border">
                <button className="px-4 py-2" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span className="w-8 text-center tabular-nums">{qty}</span>
                <button className="px-4 py-2" onClick={() => setQty(qty + 1)}>+</button>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-3">
            <button onClick={() => { cart.add(item); nav({ to: "/checkout" }); }} className="flex items-center justify-center gap-2 rounded-xl py-4 text-base font-bold shadow-soft transition hover:opacity-90" style={btnStyle(s, "order")}>
              <Zap className="h-5 w-5" /> {DEFAULT_BUTTONS.order.label}
            </button>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setWa(true)} className="flex items-center justify-center gap-2 rounded-xl py-3.5 font-bold transition hover:opacity-90" style={btnStyle(s, "whatsapp")}>
                <WhatsAppIcon className="h-5 w-5" /> WhatsApp
              </button>
              <button onClick={addToCart} className="flex items-center justify-center gap-2 rounded-xl py-3.5 font-bold transition hover:opacity-90" style={btnStyle(s, "add_to_cart")}>
                <ShoppingCart className="h-5 w-5" /> Panier
              </button>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border p-5">
            <div className="mb-4 flex gap-6 border-b">
              {(p.specs?.length ? ["specs", "desc"] : ["desc"]).map((t) => (
                <button key={t} onClick={() => setTab(t as any)} className={`-mb-px border-b-2 pb-2 text-sm font-bold ${tab === t || (!p.specs?.length && t === "desc") ? "border-brand text-brand" : "border-transparent text-muted-foreground"}`}>
                  {t === "specs" ? "Caractéristiques" : "Description"}
                </button>
              ))}
            </div>
            {tab === "specs" && p.specs?.length ? (
              <dl className="divide-y text-sm">
                {p.specs.map((x, i) => (
                  <div key={i} className="grid grid-cols-3 gap-3 py-2.5"><dt className="font-bold">{x.label}</dt><dd className="col-span-2 text-muted-foreground">{x.value}</dd></div>
                ))}
              </dl>
            ) : (
              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{p.description}</p>
            )}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="flex flex-col items-center gap-1 rounded-xl border p-3"><Banknote className="h-5 w-5" strokeWidth={1.5} />Paiement à la livraison</div>
            <div className="flex flex-col items-center gap-1 rounded-xl border p-3"><Truck className="h-5 w-5" strokeWidth={1.5} />Livraison dans toutes les villes</div>
            <div className="flex flex-col items-center gap-1 rounded-xl border p-3"><ShieldCheck className="h-5 w-5" strokeWidth={1.5} />Qualité garantie</div>
          </div>
        </div>
      </div>

      {ar && arImage && <ARCamera image={arImage} onClose={() => setAr(false)} />}
      <Dialog open={wa} onOpenChange={setWa}>
        <DialogContent>
          <DialogHeader><DialogTitle>Commande via WhatsApp</DialogTitle></DialogHeader>
          <div className="mb-2 text-sm text-muted-foreground">{p.title} × {qty} — <b className="text-price">{formatMAD(price * qty)}</b></div>
          <CustomerForm onSubmit={orderWhatsApp} busy={busy} submitLabel="Envoyer la commande sur WhatsApp" submitStyle={btnStyle(s, "whatsapp")} />
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
