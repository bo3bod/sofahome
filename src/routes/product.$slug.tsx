import { StoreImage } from "@/components/site/StoreImage";
import { storefrontImage } from "@/lib/storefrontImages";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { normalizeLayout, layoutRows } from "@/lib/productLayout";
import { Camera, Box, Check, ChevronRight, ChevronDown, ChevronLeft, FileText, ScrollText } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useProduct, useProducts, useSettings, useOffers, useReviews, isOfferLive, btnStyle } from "@/lib/data";
import { computePrice, formatMAD, buildWhatsAppMessage } from "@/lib/pricing";
import { useCart } from "@/lib/cart";
import { CornerSofaIcon } from "@/components/site/BrandIcons";
import { Spin360 } from "@/components/site/Spin360";
import { TrustBadges } from "@/components/site/TrustBadges";
import { CompositionBadges } from "@/components/site/Composition";
import { ModelViewer } from "@/components/site/ModelViewer";
import { ARCamera } from "@/components/site/ARCamera";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard, FavButton, StarRow } from "@/components/site/ProductCard";
import { ProductReviews } from "@/components/site/Reviews";
import { ProductFAQ } from "@/components/site/ProductFAQ";
import { Button } from "@/components/ui/button";
import { productRating } from "@/lib/productRating";
import { productBannerMedia } from "@/lib/productBannerMedia";
import { initialProductSelection, selectFabric, productVariantGroups, resetPieceSelection, PIECES } from "@/lib/productSelection";

export const Route = createFileRoute("/product/$slug")({
  head: () => ({
    meta: [
      { title: "Détails du produit — SOFAHOME" },
      { name: "description", content: "Découvrez les images du produit, ses variantes, et essayez-le chez vous avec la caméra." },
      { property: "og:title", content: "Détails du produit — SOFAHOME" },
      { property: "og:description", content: "Canapé ou fauteuil de haute qualité, paiement à la livraison." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

const DIRECTION = "Orientation";
const FABRIC = "Tissu";
const COLOR = "Couleur";

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: p, isLoading } = useProduct(slug);
  const { data: s } = useSettings();
  const layout = normalizeLayout(s?.product_layout);
  const { data: offers } = useOffers();
  const cart = useCart();
  const nav = useNavigate();
  const [active, setActive] = useState(0);
  const [view, setView] = useState<"media" | "3d">("media");
  const { data: prodReviews = [] } = useReviews(p?.id);
  const [sel, setSel] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [ar, setAr] = useState(false);
  const touchX = useRef<number | null>(null);
  const [colorIdx, setColorIdx] = useState(-1);
  const { data: all = [] } = useProducts();
  const [listOpen, setListOpen] = useState(true);
  const [specsOpen, setSpecsOpen] = useState(true);
  const [descOpen, setDescOpen] = useState(false);

  useEffect(() => {
    if (!p) return;
    const init = initialProductSelection(p);
    setColorIdx(-1);
    setSpecsOpen(true);
    setDescOpen(false);
    setSel(init);
  }, [p?.id]);

  // Warm the browser cache with every gallery/variant image so switching colors is instant.
  useEffect(() => {
    if (!p) return;
    const urls = new Set<string>();
    const isImg = (u?: string) => !!u && !/\.(mp4|webm|mov|m4v|ogg|glb|gltf)(\?|$)/i.test(u);
    (p.media ?? []).forEach((m) => m.type === "image" && urls.add(m.url));
    Object.values(p.direction_images ?? {}).forEach((u) => isImg(u as string) && urls.add(u as string));
    p.fabrics?.forEach((f) => f.colors?.forEach((c) => { c.images?.forEach((u) => isImg(u) && urls.add(u)); c.piece_options?.forEach((v) => { if (v.image && isImg(v.image)) urls.add(v.image); }); }));
    const run = () => [...urls].forEach((u) => { const im = new Image(); im.decoding = "async"; im.src = storefrontImage(u); });
    const t = window.setTimeout(run, 300);
    return () => window.clearTimeout(t);
  }, [p?.id]);

  const offer = p ? offers?.find((o) => o.product_id === p.id && isOfferLive(o)) : undefined;
  const groups = p ? productVariantGroups(p, sel, colorIdx) : [];
  const price = useMemo(() => (p ? computePrice(offer ? offer.price : p.price, productVariantGroups(p, sel, colorIdx), sel) : 0), [p, sel, offer, colorIdx]);
  if (isLoading) return <SiteLayout popup={false}><div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2"><Skeleton className="aspect-square rounded-2xl" /><Skeleton className="h-96" /></div></SiteLayout>;
  if (!p) return <SiteLayout popup={false}><div className="py-32 text-center">Produit introuvable. <Link to="/" className="text-brand">Accueil</Link></div></SiteLayout>;

  const fabric = p.fabrics?.find((f) => f.name === sel[FABRIC]);
  const color = sel[COLOR] ? fabric?.colors[colorIdx] : undefined;
  const pieceImage = color?.piece_options?.find((v) => v.label === sel[PIECES])?.image;
  const colorImgs = (color?.images ?? []).map((url) => ({ url, type: (/\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url) ? "video" : "image") as "video" | "image" }));
  const dirImgs = p.has_direction ? (["Droite", "Gauche"] as const).map((d) => p.direction_images?.[d]).filter((u): u is string => !!u && !(p.media ?? []).some((m) => m.url === u) && !colorImgs.some((c) => c.url === u)) : [];
  const dirMedia = dirImgs.map((url) => ({ url, type: "image" as const }));
  const modelItems = (p.media ?? []).filter((m) => m.type === "model");
  const baseMedia = colorImgs.length ? [...colorImgs, ...dirMedia, ...modelItems] : [...(p.media ?? []), ...dirMedia];
  const allMedia = pieceImage ? [{ url: pieceImage, type: "image" as const }, ...baseMedia.filter((m) => m.url !== pieceImage)] : baseMedia;
  const bannerMedia = productBannerMedia(p.media ?? [], color);
  const media = allMedia.filter((m) => m.type !== "video");
  const bundle = (p.bundle_ids ?? []).map((id) => all.find((x) => x.id === id)).filter(Boolean) as typeof all;
  const related = (p.related_ids ?? []).map((id) => all.find((x) => x.id === id && x.active)).filter(Boolean) as typeof all;
  const off = p.compare_price && p.compare_price > price ? Math.round((1 - price / p.compare_price) * 100) : 0;
  const { count: reviewCount, avg: reviewAvg } = productRating(prodReviews, p.id);
  const pickFabric = (name: string) => { setColorIdx(-1); setSel((previous) => resetPieceSelection(p, selectFabric(previous, name))); setActive(0); setView("media"); };
  const pickColor = (i: number, label: string) => { const on = sel[COLOR] === label && colorIdx === i; setColorIdx(on ? -1 : i); setSel(resetPieceSelection(p, { ...sel, [COLOR]: on ? "" : label }, on ? undefined : i)); setActive(0); setView("media"); };
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const openCollapse = (id: "specs" | "desc") => { id === "specs" ? setSpecsOpen(true) : setDescOpen(true); setTimeout(() => go(id), 60); };
  const cur = media[active] ?? media[0];
  const has3d = !!p.model_url || p.spin_images.length > 1;
  const arImage = (() => {
    if (pieceImage) return pieceImage;
    for (const g of groups) {
      const v = g.values.find((x) => x.label === sel[g.name]);
      if (v?.image) return v.image;
    }
    return media.find((m) => m.type === "image")?.url;
  })();

  const pick = (g: string, label: string, image?: string) => {
    setSel({ ...sel, [g]: label });
    if (g === PIECES) { setActive(0); setView("media"); return; }
    if (image) {
      const idx = media.findIndex((m) => m.url === image);
      if (idx >= 0) { setActive(idx); setView("media"); }
    }
  };

  const item = { product_id: p.id, slug: p.slug, title: p.title, image: arImage, price, qty, options: sel, ...(colorIdx >= 0 && sel[COLOR] ? { fabric_color_index: colorIdx } : {}) };

  return (
    <SiteLayout popup={false}>
      <nav className="bg-muted/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-3 text-sm">
          <Link to="/" className="hover:text-brand">Accueil</Link>
          {p.category && <><ChevronRight className="h-3.5 w-3.5 text-muted-foreground" /><Link to="/category/$name" params={{ name: p.category }} className="hover:text-brand">{p.category}</Link></>}
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" /><span className="min-w-0 truncate font-medium uppercase text-brand">{p.title}</span>
        </div>
      </nav>
      {(() => {
        const info: Record<string, React.ReactNode> = {
          title: (<div key="title">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h1 className="break-words font-display text-2xl font-bold uppercase md:text-3xl">{p.title}</h1>
              {reviewCount > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <StarRow rating={reviewAvg} size="h-4 w-4" />
                  <span className="text-sm text-muted-foreground">{reviewAvg.toFixed(1)} ({reviewCount} avis)</span>
                </div>
              )}
            </div>
            <FavButton id={p.id} className="shrink-0" />
          </div>
          </div>),
          header: (<div key="header">
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            {off > 0 && <span className="whitespace-nowrap text-2xl font-bold text-muted-foreground line-through">{formatMAD(p.compare_price!)}</span>}
            <span className="whitespace-nowrap text-3xl font-extrabold text-price">{formatMAD(price)}</span>
          </div>
          </div>),
          options: (<div key="options">

          {!!p.fabrics?.length && (
            <div className="mt-5 border-t pt-5">
              <div className="grid grid-cols-2 gap-1.5">
                {(p.fabrics ?? []).map((f) => (
                  <button key={f.name} onClick={() => pickFabric(f.name)} className={`py-3 text-sm font-bold uppercase transition ${sel[FABRIC] === f.name ? "border-2 border-foreground bg-background text-foreground" : "border-2 border-transparent bg-muted text-muted-foreground hover:text-foreground"}`}>{f.name}</button>
                ))}
              </div>
              {!!fabric?.colors.length && (
                <div className="mt-5">
                  <div className="mb-2 text-sm"><span className="font-bold">Couleur :</span> <span className="text-muted-foreground">{sel[COLOR]}</span></div>
                  <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 lg:grid-cols-6">
                    {(fabric.colors ?? []).map((c, i) => { const on = sel[COLOR] === c.label && colorIdx === i; const off = !!c.unavailable; return (
                      <button key={`${c.label}-${i}`} type="button" disabled={off} onClick={() => pickColor(i, c.label)} title={off ? `${c.label} — Non disponible` : c.label} aria-label={off ? `${c.label} (non disponible)` : c.label} aria-pressed={on} className={`relative aspect-square w-full overflow-hidden rounded-full bg-muted transition ${on ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : off ? "cursor-not-allowed" : "cursor-pointer hover:scale-105"}`} style={!c.swatch && c.color ? { backgroundColor: c.color } : undefined}>
                        {c.swatch && <StoreImage thumbnail loading="lazy" src={c.swatch} alt="" className={`absolute inset-0 h-full w-full object-contain p-1.5 ${off ? "opacity-40 grayscale-[30%]" : ""}`} />}
                        {off && <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-px w-[120%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-foreground/60" />}
                      </button>); })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 space-y-5">
            {groups.map((g) => (
              <div key={g.name}>
                <div className="mb-2 text-sm font-bold">{g.name}: <span className="font-normal text-muted-foreground">{sel[g.name]}</span></div>
                {g.name === "Nombre de pièces" ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {(g.values ?? []).map((v) => {
                      const on = sel[g.name] === v.label;
                      return (
                        <Button variant="outline" key={v.label} type="button" onClick={() => pick(g.name, v.label, v.image)} aria-pressed={on} className={`relative h-auto min-w-0 flex-col whitespace-normal overflow-hidden rounded-lg border-2 bg-background p-2 text-center transition ${on ? "border-brand" : "border-border hover:border-foreground/30"}`}>
                          {v.image && <StoreImage thumbnail loading="lazy" src={v.image} alt={v.label} className="aspect-[4/3] w-full rounded-lg object-contain" />}
                          <span className="mt-1 block text-sm font-semibold">{v.label}</span>
                          {(v.size || v.price != null) && <span className="block text-[11px] text-muted-foreground">{[v.size, v.price != null ? formatMAD(v.price) : ""].filter(Boolean).join(" · ")}</span>}
                          {on && <Check className="absolute right-2 top-2 h-4 w-4 text-brand" />}
                        </Button>
                      );
                    })}
                  </div>
                ) : (
                <div className="flex flex-wrap gap-2">
                  {(g.values ?? []).map((v) => {
                    const on = sel[g.name] === v.label;
                    return (
                      <button key={v.label} onClick={() => pick(g.name, v.label, v.image)} className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm transition ${on ? "border-brand bg-accent" : "border-border hover:border-foreground/30"}`}>
                        {v.image ? <StoreImage thumbnail loading="lazy" src={v.image} alt="" className="h-9 w-9 rounded-md object-cover" /> : v.color ? <span className="h-6 w-6 rounded-full border" style={{ backgroundColor: v.color }} /> : null}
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
                )}
              </div>
            ))}
            <div className="flex flex-wrap items-end gap-3">
            {p.has_direction && (
              <div>
                <div className="mb-2 text-sm font-bold">{DIRECTION}: <span className="font-normal text-muted-foreground">{sel[DIRECTION] === "Gauche" ? "Angle à gauche" : "Angle à droite"}</span></div>
                <div className="flex gap-2">
                  {(["Droite", "Gauche"] as const).map((d) => {
                    const on = sel[DIRECTION] === d;
                    return (
                      <button key={d} onClick={() => pick(DIRECTION, d, p.direction_images?.[d])} aria-label={d === "Droite" ? "Angle à droite" : "Angle à gauche"} className={`flex h-20 w-24 shrink-0 items-center justify-center rounded-lg border-2 transition ${on ? "border-header bg-header text-header-foreground" : "border-border bg-background text-foreground hover:border-foreground/40"}`}>
                        <CornerSofaIcon side={d === "Droite" ? "right" : "left"} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <CompositionBadges c={p.composition} />
            </div>
          </div>
          </div>),
          buttons: (<div key="buttons">
          <Button variant="outline" onClick={() => go("avis")} aria-label="Voir les avis clients" className="mb-3 h-16 w-full min-w-0 justify-start gap-3 whitespace-normal rounded-lg border bg-card p-2 text-left hover:border-brand hover:bg-muted" data-product-rating>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-header text-xl font-bold tabular-nums text-header-foreground">
              {reviewCount > 0 ? reviewAvg.toFixed(1) : "—"}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <StarRow rating={reviewAvg} size="h-4 w-4" />
              <span className="text-xs font-semibold text-foreground">{reviewCount > 0 ? `${reviewCount} avis client${reviewCount > 1 ? "s" : ""}` : "Aucun avis pour le moment"}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-brand" />
          </Button>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-3" data-purchase-row>
            <div>
              <div className="mb-2 text-sm font-bold">Quantité :</div>
              <div className="inline-flex h-14 items-center rounded-lg border">
                <Button variant="ghost" size="icon" aria-label="Diminuer la quantité" className="h-full w-8" onClick={() => setQty(Math.max(1, qty - 1))}>−</Button>
                <span className="w-6 text-center tabular-nums">{qty}</span>
                <Button variant="ghost" size="icon" aria-label="Augmenter la quantité" className="h-full w-8" onClick={() => setQty(qty + 1)}>+</Button>
              </div>
            </div>
            <Button onClick={() => { cart.add(item); nav({ to: "/checkout" }); }} className="h-14 w-full min-w-0 whitespace-normal rounded-lg px-2 text-sm font-bold shadow-soft transition hover:opacity-90 sm:text-base" style={btnStyle(s, "order")}>
              Commander - {formatMAD(price * qty)}
            </Button>
          </div>
          {p.dimensions_image_url && <div className="mt-4"><StoreImage src={p.dimensions_image_url} alt={`Dimensions de ${p.title}`} loading="lazy" className="mx-auto h-auto w-full max-w-md rounded-lg object-contain" /></div>}
          </div>),
          links: (<div key="links">
          <div className="mt-8 border-t pt-6">
            <div className="grid grid-cols-2 gap-3">
              {!!p.specs?.length && <button onClick={() => openCollapse("specs")} className="flex items-center gap-3 bg-muted p-4 text-left text-sm transition hover:text-brand"><ScrollText className="h-7 w-7 shrink-0" strokeWidth={1.25} /> Caractéristiques techniques</button>}
              {p.description && <button onClick={() => openCollapse("desc")} className="flex items-center gap-3 bg-muted p-4 text-left text-sm transition hover:text-brand"><FileText className="h-7 w-7 shrink-0" strokeWidth={1.25} /> Descriptif</button>}
            </div>
          </div>
          </div>),
          bundle: (<div key="bundle">
          {bundle.length > 0 && (
            <div className="mt-6 border">
              <button onClick={() => setListOpen(!listOpen)} className="flex w-full items-center justify-between px-5 py-4 text-sm font-bold">Liste des produits <ChevronDown className={`h-4 w-4 transition ${listOpen ? "rotate-180" : ""}`} /></button>
              {listOpen && (
                <ol className="divide-y bg-muted/60 px-5">
                  {bundle.map((b, i) => (
                    <li key={b.id + i}>
                      <Link to="/product/$slug" params={{ slug: b.slug }} className="flex items-center gap-4 py-3.5 hover:text-brand">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-foreground text-sm font-bold">{i + 1}</span>
                        <span className="min-w-0"><span className="block truncate text-sm font-bold uppercase">{b.title}</span>{b.category && <span className="block text-xs uppercase text-muted-foreground">{b.category}</span>}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
          </div>),
        };
        const blocks: Record<string, React.ReactNode> = {
          gallery: (
        <div>
          <div
            className="relative aspect-square overflow-hidden rounded-2xl border bg-muted"
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current == null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (view === "3d" || cur?.type === "video" || media.length < 2 || Math.abs(dx) < 50) return;
              setActive((a) => Math.min(media.length - 1, Math.max(0, a + (dx < 0 ? 1 : -1))));
              setView("media");
            }}
          >
            {view === "3d" ? (
              p.model_url ? <ModelViewer src={p.model_url} poster={media[0]?.url} alt={p.title} /> : <Spin360 images={p.spin_images} />
            ) : cur?.type === "model" ? (
              <ModelViewer src={cur.url} poster={media.find((m) => m.type === "image")?.url} alt={p.title} />
            ) : cur?.type === "video" ? (
              <video key={cur.url} src={cur.url} controls autoPlay muted playsInline className="h-full w-full object-contain bg-secondary" />
            ) : cur ? (
              <StoreImage loading="eager" fetchPriority="high" src={cur.url} alt={p.title} className="h-full w-full object-contain" />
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
            <div className="mt-3 flex flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {media.map((m, idx) => (
                <button key={idx} onClick={(e) => { setActive(idx); setView("media"); const s = e.currentTarget.parentElement; if (s) s.scrollTo({ left: e.currentTarget.offsetLeft - (s.clientWidth - e.currentTarget.offsetWidth) / 2, behavior: "smooth" }); }} className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted transition sm:h-20 sm:w-20 ${idx === active && view === "media" ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  {m.type === "model" ? <span className="flex h-full w-full items-center justify-center bg-secondary"><Box className="h-5 w-5 text-secondary-foreground" /></span> : m.type === "video" ? <video src={m.url} preload="none" muted className="h-full w-full object-cover" /> : <StoreImage thumbnail loading="lazy" src={m.url} alt="" className="h-full w-full object-cover" />}
                  {m.type === "video" && <span className="absolute inset-0 flex items-center justify-center text-lg text-primary-foreground">▶</span>}
                </button>
              ))}
            </div>
          )}
        </div>
          ),
          info: (() => {
            const visible = layout.info.filter((x) => !x.hidden).map((x) => x.key);
            const mobileOrder = ["options", "header", "buttons", "links", "bundle"].filter((k) => visible.includes(k));
            return (
              <div>
                <div className="md:hidden">{mobileOrder.map((k) => info[k])}</div>
                <div className="hidden md:block">{info.title}{visible.map((k) => info[k])}</div>
              </div>
            );
          })(),
          trust: <TrustBadges />,
          video: bannerMedia.length ? (
            <section aria-label="Images et vidéos du produit" className="mx-auto max-w-7xl space-y-4 px-4 py-4" data-product-banner>
              {bannerMedia.map((m) => (
                <div key={m.url} className="aspect-video overflow-hidden rounded-lg bg-muted">
                  {m.type === "image" ? <StoreImage src={m.url} alt={`${p.title} — ${color?.label ?? ""}`} loading="lazy" className="h-full w-full object-contain" /> : <video src={m.url} autoPlay muted loop playsInline preload="metadata" controlsList="nodownload noplaybackrate" disablePictureInPicture className="pointer-events-none h-full w-full object-cover" />}
                </div>
              ))}
            </section>
          ) : null,
          specs: (<>
      {(!!p.specs?.length || !!p.dimensions?.length) && (
        <section id="specs" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10">
          <button onClick={() => setSpecsOpen(!specsOpen)} className="flex w-full items-center justify-between border-b pb-3 text-left">
            <h2 className="font-display text-2xl font-bold">Caractéristiques techniques</h2>
            <ChevronDown className={`h-5 w-5 shrink-0 transition ${specsOpen ? "rotate-180" : ""}`} />
          </button>
          {specsOpen && (
          <dl className="divide-y border-y text-sm">
            {[...(p.specs ?? []), ...(p.dimensions ?? [])].map((x, i) => (
              x.label ? (
                <div key={i} className="grid grid-cols-3 gap-3 py-3"><dt className="font-bold">{x.label}</dt><dd className="col-span-2 text-muted-foreground">{x.value}</dd></div>
              ) : (
                <div key={i} className="py-3 text-muted-foreground">{x.value}</div>
              )
            ))}
          </dl>
          )}
        </section>
      )}
          </>),
          desc: (<>
      {p.description && (
        <section id="desc" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10">
          <button onClick={() => setDescOpen(!descOpen)} className="flex w-full items-center justify-between border-b pb-3 text-left">
            <h2 className="font-display text-2xl font-bold">Descriptif</h2>
            <ChevronDown className={`h-5 w-5 shrink-0 transition ${descOpen ? "rotate-180" : ""}`} />
          </button>
          {descOpen && (
          <div className="whitespace-pre-line pt-5 leading-relaxed text-muted-foreground">
            {p.description.split(/\n+/).map((para, pi) => {
              const t = para.trim();
              if (/^#{1,3}\s+/.test(t)) {
                const h1 = t.startsWith("# ") && !t.startsWith("##");
                return (
                  <h3 key={pi} className={`font-display font-bold text-foreground ${h1 ? "mt-2 text-xl" : "mt-6 mb-1 text-lg"}`}>
                    {t.replace(/^#+\s+/, "")}
                  </h3>
                );
              }
              return (
                <p key={pi} className={pi > 0 ? "mt-4" : undefined}>
                  {t.split(/(\*\*[^*]+\*\*)/g).map((part, si) =>
                    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
                      <strong key={si} className="font-bold text-foreground">{part.slice(2, -2)}</strong>
                    ) : (
                      <span key={si}>{part}</span>
                    )
                  )}
                </p>
              );
            })}
          </div>
          )}
        </section>
      )}
          </>),
          related: related.length > 0 ? <Related items={related} /> : null,
          reviews: <ProductReviews productId={p.id} />,
          faq: <ProductFAQ />,
        };
        return layoutRows(layout).map((row) => row.length === 2 ? (
          <div key={row.join()} className="mx-auto max-w-7xl px-4 py-4 md:py-12">
            {row.includes("info") && <div className="mb-3 md:hidden">{info.title}</div>}
            <div className={`grid gap-10 ${row[0] === "gallery" ? "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : "md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"}`}>
              {row.map((k) => <div key={k} className={`min-w-0 ${k === "gallery" ? "md:sticky md:top-24 md:self-start" : ""}`}>{blocks[k]}</div>)}
            </div>
          </div>
        ) : ["gallery", "info"].includes(row[0]) ? (
          <div key={row[0]} className="mx-auto max-w-3xl px-4 py-4 md:py-8">
            {row[0] === "info" && <div className="mb-3 md:hidden">{info.title}</div>}
            {blocks[row[0]]}
          </div>
        ) : <div key={row[0]}>{blocks[row[0]]}</div>);
      })()}

      {ar && arImage && <ARCamera image={arImage} onClose={() => setAr(false)} />}
      <div className="h-20" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 shadow-[0_-8px_24px_rgba(0,0,0,.12)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
          {arImage && <StoreImage thumbnail src={arImage} alt={p.title} className="h-12 w-12 shrink-0 rounded-lg border object-cover" />}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold uppercase">{p.title}</div>
            <div className="mt-0.5 flex items-center gap-1.5">
              <StarRow rating={reviewAvg} size="h-3.5 w-3.5" />
              {reviewCount > 0 && <span className="text-xs text-muted-foreground">({reviewCount})</span>}
            </div>
          </div>
          <div className="hidden shrink-0 items-baseline gap-2 sm:flex">
            <span className="whitespace-nowrap text-base font-extrabold text-price">{formatMAD(price * qty)}</span>
            {off > 0 && <span className="whitespace-nowrap text-sm font-bold text-muted-foreground line-through">{formatMAD(p.compare_price! * qty)}</span>}
          </div>
          <div className="hidden h-11 shrink-0 items-center rounded-lg border sm:inline-flex">
            <Button variant="ghost" size="icon" aria-label="Diminuer la quantité" className="h-full w-8" onClick={() => setQty(Math.max(1, qty - 1))}>−</Button>
            <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
            <Button variant="ghost" size="icon" aria-label="Augmenter la quantité" className="h-full w-8" onClick={() => setQty(qty + 1)}>+</Button>
          </div>
          <Button onClick={() => { cart.add(item); nav({ to: "/checkout" }); }} className="h-12 shrink-0 whitespace-normal rounded-lg px-4 text-sm font-bold shadow-soft transition hover:opacity-90 sm:px-10 sm:text-base" style={btnStyle(s, "order")}>
            <span className="flex flex-col items-center leading-tight sm:block">
              <span>Commander</span>
              <span className="whitespace-nowrap text-xs tabular-nums sm:hidden">{formatMAD(price * qty)}</span>
            </span>
          </Button>
        </div>
      </div>
    </SiteLayout>
  );
}

function Related({ items }: { items: ReturnType<typeof useProducts>["data"] & {} }) {
  const scroll = (d: number) => document.getElementById("related-row")?.scrollBy({ left: d * 320, behavior: "smooth" });
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Vous aimerez aussi</h2>
        <div className="flex gap-2">
          <button onClick={() => scroll(-1)} aria-label="Précédent" className="flex h-8 w-12 items-center justify-center rounded-full border hover:border-brand hover:text-brand"><ChevronLeft className="h-4 w-4" /></button>
          <button onClick={() => scroll(1)} aria-label="Suivant" className="flex h-8 w-12 items-center justify-center rounded-full border hover:border-brand hover:text-brand"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div id="related-row" className="flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
        {items.map((x) => <div key={x.id} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-[23%]"><ProductCard p={x} thumbs /></div>)}
      </div>
    </section>
  );
}
