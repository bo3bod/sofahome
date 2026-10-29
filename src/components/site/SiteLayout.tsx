import { Link } from "@tanstack/react-router";
import { ShoppingBag, Tag, Phone } from "lucide-react";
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
        <div className="bg-brand px-4 py-2 text-center text-xs font-bold text-primary-foreground sm:text-sm">{t.announcement}</div>
      )}
      <header className="sticky top-0 z-40 bg-header text-header-foreground shadow-soft">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            {s?.logo_url ? (
              <img src={s.logo_url} alt={s.store_name} className="h-10 w-auto object-contain" />
            ) : (
              <span className="flex items-center gap-3 font-display text-2xl font-bold tracking-wide"><span className="flex h-10 w-10 items-center justify-center rounded-md bg-brand text-lg text-primary-foreground">{(s?.store_name ?? "د").trim().charAt(0)}</span>
                {s?.store_name ?? "دار الفوتاي"}<span className="text-brand">.</span>
              </span>
            )}
          </Link>
          <nav className="flex items-center gap-1 sm:gap-4 text-sm">
            <Link to="/" className="px-2 py-1 opacity-80 hover:opacity-100" activeProps={{ className: "opacity-100 text-brand" }} activeOptions={{ exact: true }}>الرئيسية</Link>
            <Link to="/offers" className="flex items-center gap-1 px-2 py-1 opacity-80 hover:opacity-100" activeProps={{ className: "opacity-100 text-brand" }}>
              <Tag className="h-4 w-4" /> العروض
            </Link>
            <Link to="/cart" className="relative rounded-full p-2 hover:bg-header-foreground/10" aria-label="السلة">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -top-0.5 -left-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-primary-foreground">{count}</span>
              )}
            </Link>
          </nav>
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
            <div>✓ الدفع عند الاستلام</div>
            <div>✓ توصيل لجميع مدن المغرب</div>
            <div>✓ ضمان الجودة</div>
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
