import { StoreImage } from "@/components/site/StoreImage";
import type { Section, Slider, Product, CustomButton } from "@/lib/data";
import { MediaSlider } from "./MediaSlider";
import { ProductCard, needsInsetImage } from "./ProductCard";
import { FeatureIcon } from "./FeatureIcons";
import { Link } from "@tanstack/react-router";
import { HomeReviews } from "./HomeReviews";
import { InstagramFeed } from "./InstagramFeed";
import { useSettings } from "@/lib/data";

export function SectionView({ s, sliders, products, priority = false, tall = false }: { priority?: boolean; tall?: boolean; s: Section; sliders: Slider[]; products: Product[] }) {
  const c = s.config ?? {};
  if (s.type === "instagram") return <InstagramSection c={c} />;
  if (s.type === "reviews") return <HomeReviews title={c.title ?? "Avis clients"} products={products} />;
  if (s.type === "slider") {
    const sl = sliders.find((x) => x.id === c.slider_id);
    return sl ? <MediaSlider slider={sl} priority={priority} tall={tall} /> : null;
  }
  if (s.type === "products") {
    const ids: string[] = c.product_ids ?? [];
    const list = (ids.length ? ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) : products.filter((p) => p.active)) as Product[];
    const cols = Number(c.columns) || 3;
    return (
      <section id="products" className="mx-auto max-w-7xl px-4 py-14">
        {c.title && (
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">{c.title}</h2>
            <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-brand" />
          </div>
        )}
        <style>{`@media(min-width:768px){#sec-${s.id}{grid-template-columns:repeat(${cols},minmax(0,1fr))}}`}</style>
        <div id={`sec-${s.id}`} className="grid grid-cols-2 gap-4 md:gap-6">
          {list.map((p) => <ProductCard key={p.id} p={p} insetPrimaryImage={needsInsetImage(p)} />)}
        </div>
      </section>
    );
  }
  if (s.type === "buttons") {
    const btns: CustomButton[] = c.buttons ?? [];
    const align = c.align === "start" ? "justify-start" : c.align === "end" ? "justify-end" : "justify-center";
    return (
      <section className={`mx-auto flex max-w-7xl flex-wrap gap-3 px-4 py-6 ${align}`}>
        {btns.map((b, i) => (
          <a key={i} href={b.link || "#"} className="rounded-full px-7 py-3 font-bold shadow-soft transition hover:opacity-90" style={{ backgroundColor: b.bg, color: b.fg }}>
            {b.text}
          </a>
        ))}
      </section>
    );
  }
  if (s.type === "features") {
    const items: { icon: string; title: string; text: string }[] = c.items ?? [];
    return (
      <section className="bg-muted">
        <div className="mx-auto grid max-w-4xl grid-cols-3 items-start gap-x-2 gap-y-5 px-3 pb-6 pt-8 md:gap-8 md:px-4 md:py-12">
          {items.map((f, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <FeatureIcon name={f.icon} className="h-10 w-10 text-foreground md:h-16 md:w-16" />
              <div className="mt-2 h-[3px] w-8 bg-brand md:mt-4" />
              <div className="mt-1.5 text-[11px] font-semibold leading-tight md:mt-3 md:text-base md:font-bold md:uppercase md:tracking-wide">{f.title}</div>
              <div className="mt-0.5 text-[10px] leading-tight text-muted-foreground md:mt-1 md:max-w-xs md:text-sm">{f.text}</div>
            </div>
          ))}
        </div>
      </section>
    );
  }
  if (s.type === "promo") {
    return (
      <section className="relative overflow-hidden bg-header text-header-foreground">
        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-brand/40" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 md:grid-cols-2">
          <div className="animate-fade-up">
            <h2 className="font-display text-3xl font-bold md:text-5xl">{c.title}</h2>
            {c.body && <p className="mt-4 whitespace-pre-line opacity-80">{c.body}</p>}
            {c.button_text && <a href={c.button_link || "#products"} className="mt-8 inline-block rounded-full bg-brand px-8 py-3 font-bold text-primary-foreground shadow-brand">{c.button_text}</a>}
          </div>
          {c.image && <StoreImage src={c.image} alt="" loading="lazy" className="mx-auto max-h-[420px] w-full rounded-2xl object-cover shadow-brand" />}
        </div>
      </section>
    );
  }
  if (s.type === "categories") {
    const active = products.filter((p) => p.active);
    const all = Array.from(new Set(active.map((p: any) => (p.category ?? "").trim()).filter(Boolean))) as string[];
    const sel: string[] = c.categories?.length ? c.categories.filter((x: string) => all.includes(x)) : all;
    if (!sel.length) return null;
    return (
      <section className="mx-auto max-w-7xl px-4 py-14">
        {c.title && (
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">{c.title}</h2>
            <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-brand" />
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {sel.map((name) => {
            const p = active.find((x: any) => (x.category ?? "").trim() === name);
            const img = p?.media?.find((m) => m.type === "image")?.url;
            return (
              <Link key={name} to="/category/$name" params={{ name }} className="group block overflow-hidden border bg-card">
                <div className="aspect-square overflow-hidden bg-muted">{img && <StoreImage thumbnail src={img} alt={name} loading="lazy" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" />}</div>
                <div className="flex items-center justify-between px-4 py-3 text-sm font-bold uppercase tracking-wide group-hover:text-brand">{name}<span className="h-0.5 w-6 bg-brand" /></div>
              </Link>
            );
          })}
        </div>
      </section>
    );
  }
  if (s.type === "text") {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 text-center">
        {c.title && <h2 className="font-display text-3xl font-bold">{c.title}</h2>}
        {c.body && <p className="mt-3 whitespace-pre-line text-muted-foreground">{c.body}</p>}
      </section>
    );
  }
  return null;
}

function InstagramSection({ c }: { c: any }) {
  const { data: settings } = useSettings();
  return <InstagramFeed title={c.title} posts={Array.isArray(c.posts) ? c.posts : []} profile={settings?.instagram} />;
}
