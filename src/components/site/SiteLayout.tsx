import { Link } from "@tanstack/react-router";
import { ShoppingBag, Tag, Phone, Search, Headset, Banknote, Truck, ShieldCheck } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useSettings } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { OfferPopup } from "./OfferPopup";

export function SiteLayout({ children, popup = true }: { children: ReactNode; popup?: boolean }) {
  const { data: s } = useSettings();
  const { count } = useCart();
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
      {t.announcement && (
        <div className="bg-header px-4 py-2.5 text-center text-xs font-bold text-header-foreground sm:text-sm">{t.announcement}</div>
      )}
      <header className="sticky top-0 z-40 border-b bg-background text-foreground">
        <div className="flex h-20 items-stretch">
          <Link to="/" className="flex items-stretch">
            <span className="flex w-20 items-center justify-center bg-header text-header-foreground md:w-28">
              {s?.logo_url ? (
                <img src={s.logo_url} alt={s.store_name} className="h-12 w-12 object-contain" />
              ) : (
                <span className="font-display text-4xl font-bold">{(s?.store_name ?? "د").trim().charAt(0)}</span>
              )}
            </span>
            <span className="hidden flex-col items-center justify-center border-l px-8 sm:flex">
              <span className="font-display text-2xl font-medium tracking-[0.3em]">{s?.store_name ?? "دار الفوتاي"}</span>
              <span className="text-[10px] tracking-[0.4em] text-muted-foreground">SOFA DESIGN</span>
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
      {popup && <OfferPopup />}
    </div>
  );
}
