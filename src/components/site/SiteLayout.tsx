import { Link } from "@tanstack/react-router";
import { ShoppingBag, Tag, Phone, Search, Headset, Banknote, Truck, ShieldCheck, Menu, ArrowUp, ChevronLeft } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useProducts } from "@/lib/data";
import { useSettings } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { OfferPopup } from "./OfferPopup";

export function SiteLayout({ children, popup = true }: { children: ReactNode; popup?: boolean }) {
  const { data: s } = useSettings();
  const { count } = useCart();
  const { data: products } = useProducts();
  const [menu, setMenu] = useState(false);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const on = () => setShowTop(window.scrollY > 400);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const cats = Array.from(new Set((products ?? []).filter((p) => p.active).map((p) => ((p as any).category ?? "").trim()).filter(Boolean))) as string[];
  const announcement = (t.announcement ?? "").replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, "").trim();
  const t = s?.theme ?? {};
  const vars = {
    "--site-header-bg": t.header_bg,
    "--site-header-fg": t.header_fg,
    "--site-primary": t.primary,
    "--site-price": t.price,
    "--site-background": t.background,
    "--site-text": t.text,
  } as CSSProperties;

  return (
    <div className="site-root min-h-screen flex flex-col" style={vars}>
      {announcement && (
        <div className="flex items-center justify-center gap-2 bg-header px-4 py-2.5 text-center text-xs font-bold text-header-foreground sm:text-sm">
          <Truck className="h-4 w-4 shrink-0" strokeWidth={1.5} /> {announcement}
        </div>
      )}
      <header className="sticky top-0 z-40 border-b bg-background text-foreground">
        <div className="flex h-20 items-stretch">
          <button onClick={() => setMenu(true)} className="flex items-center px-4 hover:text-brand" aria-label="التصنيفات">
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          </button>
          <Link to="/" className="flex items-stretch">
            <span className="flex items-center px-2 font-display text-xl font-bold sm:hidden">{s?.store_name ?? "دار الفوتاي"}</span>
            <span className="hidden w-20 sm:flex items-center justify-center bg-header text-header-foreground md:w-28">
              {s?.logo_url ? (
                <img src={s.logo_url} alt={s.store_name} className="h-12 w-12 object-contain" />
              ) : (
                <span className="font-display text-4xl font-bold">{(s?.store_name ?? "د").trim().charAt(0)}</span>
              )}
            </span>
            <span className="hidden flex-col items-center justify-center border-l px-8 sm:flex">
              <span className="font-display text-2xl font-medium tracking-[0.3em]">{s?.store_name ?? "دار الفوتاي"}</span>
            </span>
          </Link>
          <nav className="hidden flex-1 items-center gap-8 px-8 text-sm font-medium uppercase md:flex">
            <Link to="/" className="hover:text-brand" activeProps={{ className: "text-brand" }} activeOptions={{ exact: true }}>الرئيسية</Link>
            <a href="/#products" className="hover:text-brand">المنتجات</a>
            <Link to="/offers" className="hover:text-brand" activeProps={{ className: "text-brand" }}>العروض</Link>
          </nav>
          <div className="mr-auto flex items-center gap-2 px-4 md:mr-0">
            {s?.whatsapp && (
              <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="hidden items-center gap-2 bg-muted px-4 py-3 text-sm font-medium uppercase hover:text-brand lg:flex">
                <Headset className="h-5 w-5" /> تواصل مع مستشار
              </a>
            )}
            <Link to="/offers" className="p-2 hover:text-brand md:hidden" aria-label="العروض"><Tag className="h-5 w-5" /></Link>
            <a href="/#products" className="p-2 hover:text-brand" aria-label="بحث"><Search className="h-5 w-5" /></a>
            <Link to="/cart" className="relative p-2 hover:text-brand" aria-label="السلة">
              <ShoppingBag className="h-6 w-6" />
              <span className="absolute bottom-0 left-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-header px-1 text-[11px] font-bold text-header-foreground">{count}</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-header text-header-foreground">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3">
          <div>
            <div className="font-display text-xl font-bold">{s?.store_name}</div>
            <p className="mt-2 text-sm opacity-70">أرائك وفوتايات بجودة عالية. التوصيل لجميع المدن والدفع عند الاستلام.</p>
          </div>
          <div className="text-sm opacity-80 space-y-1">
            <div className="flex items-center gap-2"><Banknote className="h-4 w-4" strokeWidth={1.5} /> الدفع عند الاستلام</div>
            <div className="flex items-center gap-2"><Truck className="h-4 w-4" strokeWidth={1.5} /> توصيل لجميع مدن المغرب</div>
            <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" strokeWidth={1.5} /> ضمان الجودة</div>
          </div>
          {s?.whatsapp && (
            <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm opacity-80 hover:opacity-100">
              <Phone className="h-4 w-4" /> <span dir="ltr">+{s.whatsapp}</span>
            </a>
          )}
        </div>
        <div className="border-t border-header-foreground/10 py-4 text-center text-xs opacity-60">© {new Date().getFullYear()} {s?.store_name}</div>
      </footer>
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="right" className="w-72 p-0">
          <SheetHeader className="bg-header p-5 text-header-foreground">
            <SheetTitle className="font-display text-xl text-header-foreground">التصنيفات</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col py-2">
            <Link to="/" onClick={() => setMenu(false)} className="flex items-center justify-between border-b px-5 py-4 hover:text-brand">الرئيسية <ChevronLeft className="h-4 w-4" /></Link>
            {cats.map((c) => (
              <Link key={c} to="/category/$name" params={{ name: c }} onClick={() => setMenu(false)} className="flex items-center justify-between border-b px-5 py-4 hover:text-brand" activeProps={{ className: "text-brand" }}>
                {c} <ChevronLeft className="h-4 w-4" />
              </Link>
            ))}
            <Link to="/offers" onClick={() => setMenu(false)} className="flex items-center justify-between border-b px-5 py-4 hover:text-brand">العروض <ChevronLeft className="h-4 w-4" /></Link>
            {cats.length === 0 && <p className="px-5 py-4 text-sm text-muted-foreground">زيد التصنيف لكل منتج من لوحة التحكم.</p>}
          </nav>
        </SheetContent>
      </Sheet>
      {showTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="الصعود للأعلى"
          className="fixed bottom-6 left-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-primary-foreground shadow-brand transition hover:-translate-y-1">
          <ArrowUp className="h-5 w-5" strokeWidth={1.75} />
        </button>
      )}
      {popup && <OfferPopup />}
    </div>
  );
}
