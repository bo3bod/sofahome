import type { Section, Slider, Product, CustomButton } from "@/lib/data";
import { MediaSlider } from "./MediaSlider";
import { ProductCard } from "./ProductCard";

export function SectionView({ s, sliders, products }: { s: Section; sliders: Slider[]; products: Product[] }) {
  const c = s.config ?? {};
  if (s.type === "slider") {
    const sl = sliders.find((x) => x.id === c.slider_id);
    return sl ? <MediaSlider slider={sl} /> : null;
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
        <div className="grid grid-cols-2 gap-4 md:gap-6" style={{ gridTemplateColumns: undefined }}>
          <style>{`@media(min-width:768px){#sec-${s.id}{grid-template-columns:repeat(${cols},minmax(0,1fr))}}`}</style>
        </div>
        <div id={`sec-${s.id}`} className="grid grid-cols-2 gap-4 md:gap-6">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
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
