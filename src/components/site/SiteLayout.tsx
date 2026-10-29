import { Link } from "@tanstack/react-router";
import { ShoppingBag, Tag, Phone, Search, Headset, Banknote, Truck, ShieldCheck, Menu, ArrowUp, ChevronLeft } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useSettings, useProducts } from "@/lib/data";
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
  const t = s?.theme ?? {};
  const announcement = (t.announcement ?? "").replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, "").trim();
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
            {s?.logo_url && (
              <span className="hidden w-20 sm:flex items-center justify-center bg-header md:w-28">
                <img src={s.logo_url} alt={s.store_name} className="h-12 w-12 object-contain" />
              </span>
            )}
            <span className="flex items-center px-2 font-display text-xl font-bold tracking-[0.15em] sm:px-8 sm:text-2xl sm:tracking-[0.3em]">{s?.store_name ?? "SOFAMAROC"}</span>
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
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center text-center">
            {s?.logo_url && <img src={s.logo_url} alt={s.store_name} className="mb-4 h-16 w-16 object-contain" />}
            <div className="font-display text-3xl font-light tracking-[0.3em]">{s?.store_name ?? "SOFAMAROC"}</div>
            <div className="mt-2 text-xs tracking-[0.4em] opacity-70">SOFA DESIGNS</div>
            {s?.whatsapp && (
              <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="mt-5 flex h-10 w-10 items-center justify-center rounded-full border border-header-foreground/30 hover:border-brand hover:text-brand" aria-label="واتساب">
                <Phone className="h-4 w-4" strokeWidth={1.5} />
              </a>
            )}
          </div>
          <FooterCol title="روابط مفيدة">
            <Link to="/" className="hover:text-brand">الرئيسية</Link>
            <a href="/#products" className="hover:text-brand">المنتجات</a>
            <Link to="/offers" className="hover:text-brand">العروض</Link>
            {cats.slice(0, 3).map((c) => <Link key={c} to="/category/$name" params={{ name: c }} className="hover:text-brand">{c}</Link>)}
          </FooterCol>
          <FooterCol title="معلومات عامة">
            <span className="flex items-center gap-2"><Banknote className="h-4 w-4" strokeWidth={1.5} /> الدفع عند الاستلام</span>
            <span className="flex items-center gap-2"><Truck className="h-4 w-4" strokeWidth={1.5} /> توصيل لجميع مدن المغرب</span>
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" strokeWidth={1.5} /> ضمان الجودة</span>
          </FooterCol>
          <FooterCol title="خدمة العملاء">
            <Link to="/cart" className="hover:text-brand">السلة</Link>
            {s?.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-brand">تواصل معنا</a>}
            {s?.whatsapp && <span className="font-bold">اتصل بنا: <span dir="ltr">+{s.whatsapp}</span></span>}
          </FooterCol>
        </div>
        <div className="bg-foreground/90 py-4 text-center text-xs text-background/70">© {new Date().getFullYear()} {s?.store_name ?? "SOFAMAROC"}، جميع الحقوق محفوظة</div>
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

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-bold">{title}</h3>
      <span className="mt-2 block h-0.5 w-6 bg-brand" />
      <div className="mt-5 flex flex-col gap-3 text-sm opacity-75">{children}</div>
    </div>
  );
}
