import { OfferIconBadge } from "@/components/site/OfferFlame";
import { StoreImage } from "@/components/site/StoreImage";
import { Link, useLocation } from "@tanstack/react-router";
import { ShoppingBag, Tag, Search, Headset, Banknote, Truck, ShieldCheck, Menu, ArrowUp, ChevronRight, ChevronDown, X, Heart, Facebook, Instagram, Youtube, Mail } from "lucide-react";
import { WhatsAppIcon, TikTokIcon } from "./BrandIcons";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useSettings, useProducts, cachedStoreName } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { OfferPopup } from "./OfferPopup";
import { SearchDialog } from "./SearchDialog";
import { StoreMap } from "./StoreMap";
import { useFavorites } from "@/lib/favorites";
import { TrackingPreferences } from "./TrackingPreferences";
import { checkoutCopy } from "@/lib/checkoutCopy";
import { Button } from "@/components/ui/button";

export function SiteLayout({ children, popup = true, checkout = false }: { children: ReactNode; popup?: boolean; checkout?: boolean }) {
  const { data: s } = useSettings();
  const { count } = useCart();
  const { data: products } = useProducts();
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const favs = useFavorites();
  const [showTop, setShowTop] = useState(false);
  const { pathname } = useLocation();
  const isProductPage = pathname.startsWith("/product/");
  useEffect(() => {
    const on = () => setShowTop(window.scrollY > 400);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const cats = Array.from(new Set([...((s as any)?.categories ?? []), ...(products ?? []).filter((p) => p.active).map((p) => ((p as any).category ?? "").trim())].filter(Boolean))) as string[];
  const t = s?.theme ?? {};
  const checkoutText = checkoutCopy(t.checkout);
  const checkoutLogo = t.checkout?.logo_url || s?.logo_url;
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
      {!checkout && announcement && (
        <div className="flex items-center justify-center gap-2 bg-header px-4 py-2.5 text-center text-xs font-bold text-header-foreground sm:text-sm">
          <Truck className="h-4 w-4 shrink-0" strokeWidth={1.5} /> {announcement}
        </div>
      )}
      <header className="sticky top-0 z-40 border-b bg-background text-foreground">
        {checkout ? <div className="mx-auto grid h-20 max-w-6xl grid-cols-[48px_minmax(0,1fr)_48px] items-center gap-3 px-4 sm:h-24 sm:px-6">
          <Button variant="ghost" size="icon" onClick={() => setMenu(true)} aria-label={checkoutText.menu}><Menu className="!h-7 !w-7" strokeWidth={1.5} /></Button>
          <Link to="/" className="flex min-w-0 justify-center">{checkoutLogo ? <StoreImage src={checkoutLogo} alt={s?.store_name || "SOFAHOME"} className="h-16 w-full max-w-48 object-contain sm:h-20 sm:max-w-56" /> : <span className="truncate text-2xl font-bold">{s?.store_name || "SOFAHOME"}</span>}</Link>
          {s?.whatsapp && <Button asChild variant="ghost" size="icon" className="text-brand"><a href={`https://wa.me/${s.whatsapp}`} aria-label={checkoutText.support} target="_blank" rel="noreferrer"><Headset className="!h-7 !w-7" /></a></Button>}
        </div> : <>
        <div className="flex h-20 items-stretch">
          <button onClick={() => setMenu(true)} className="flex items-center px-4 hover:text-brand" aria-label="Catégories">
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          </button>
          <Link to="/" className="flex items-stretch">
            {s?.logo_url && (
              <span className="hidden w-20 sm:flex items-center justify-center bg-header md:w-28">
                <StoreImage thumbnail src={s.logo_url} alt={s.store_name} className="h-12 w-12 object-contain" />
              </span>
            )}
            <span className="flex items-center px-2 font-display text-xl font-bold tracking-[0.15em] sm:px-8 sm:text-2xl sm:tracking-[0.3em]">{s?.store_name || cachedStoreName()}</span>
          </Link>
          <nav className="hidden flex-1 items-center gap-8 px-8 text-sm font-medium uppercase md:flex">
            <Link to="/" className="hover:text-brand" activeProps={{ className: "text-brand" }} activeOptions={{ exact: true, includeHash: true }}>Accueil</Link>
            <Link to="/" hash="products" className="hover:text-brand" activeProps={{ className: "text-brand" }} activeOptions={{ exact: true, includeHash: true }}>Produits</Link>
            <Link to="/offers" className="hover:text-brand" activeProps={{ className: "text-brand" }}>Offres</Link>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 uppercase outline-none hover:text-brand data-[state=open]:text-brand">Catégories <ChevronDown className="h-4 w-4" /></DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-52">
                {cats.map((c) => (
                  <DropdownMenuItem key={c} asChild><Link to="/category/$name" params={{ name: c }} className="cursor-pointer" activeProps={{ className: "text-brand" }}>{c}</Link></DropdownMenuItem>
                ))}
                {!cats.length && <div className="px-2 py-2 text-sm text-muted-foreground">Aucune catégorie</div>}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
          <div className="ml-auto flex items-center gap-2 px-4 md:ml-0">
            {s?.whatsapp && (
              <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="hidden items-center gap-2 bg-muted px-4 py-3 text-sm font-medium uppercase hover:text-brand lg:flex">
                <Headset className="h-5 w-5" /> Parler à un conseiller
              </a>
            )}
            <Link to="/offers" className="p-2 hover:text-brand md:hidden" aria-label="Offres"><OfferIconBadge><Tag className="h-5 w-5" /></OfferIconBadge></Link>
            <button type="button" onClick={() => setSearchOpen(true)} className="p-2 hover:text-brand" aria-label="Rechercher"><Search className="h-5 w-5" /></button><SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
            <Link to="/favoris" className="relative p-2 hover:text-brand" aria-label="Favoris" activeProps={{ className: "text-brand" }}>
              <Heart className="h-5 w-5" strokeWidth={1.75} />
              {favs.ids.length > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold tabular-nums text-primary-foreground"><span className="badge-count block">{favs.ids.length}</span></span>}
            </Link>
            <Link to="/cart" className="relative p-2 hover:text-brand" aria-label="Panier">
              <ShoppingBag className="h-6 w-6" />
              <span className="absolute bottom-0 left-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-header px-1 text-[11px] font-bold tabular-nums text-header-foreground"><span className="badge-count block">{count}</span></span>
            </Link>
          </div>
        </div>
        </>}
      </header>
      <main className="flex-1">{children}</main>
      {!checkout && <>
      <StoreMap s={s} />
      <footer className="bg-header text-header-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center text-center">
            {s?.logo_url && <StoreImage thumbnail src={s.logo_url} alt={s.store_name} className="mb-4 h-16 w-16 object-contain" />}
            <div className="font-display text-3xl font-light tracking-[0.3em]">{s?.store_name || cachedStoreName()}</div>
            <div className="mt-2 text-xs tracking-[0.4em] opacity-70">SOFA DESIGNS</div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {s?.whatsapp && (
                <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-header-foreground/30 hover:border-brand hover:text-brand" aria-label="WhatsApp">
                  <WhatsAppIcon className="h-4 w-4" />
                </a>
              )}
              {s?.facebook && (
                <a href={s.facebook} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-header-foreground/30 hover:border-brand hover:text-brand" aria-label="Facebook">
                  <Facebook className="h-4 w-4" strokeWidth={1.5} />
                </a>
              )}
              {s?.instagram && (
                <a href={s.instagram} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-header-foreground/30 hover:border-brand hover:text-brand" aria-label="Instagram">
                  <Instagram className="h-4 w-4" strokeWidth={1.5} />
                </a>
              )}
              {s?.tiktok && (
                <a href={s.tiktok} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-header-foreground/30 hover:border-brand hover:text-brand" aria-label="TikTok">
                  <TikTokIcon className="h-4 w-4" />
                </a>
              )}
              {s?.youtube && (
                <a href={s.youtube} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-header-foreground/30 hover:border-brand hover:text-brand" aria-label="YouTube">
                  <Youtube className="h-4 w-4" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
          <FooterCol title="Liens utiles">
            <Link to="/" className="hover:text-brand">Accueil</Link>
            <Link to="/" hash="products" className="hover:text-brand">Produits</Link>
            <Link to="/offers" className="hover:text-brand">Offres</Link>
            {cats.map((c) => <Link key={c} to="/category/$name" params={{ name: c }} className="hover:text-brand">{c}</Link>)}
          </FooterCol>
          <FooterCol title="Informations générales">
            <TrackingPreferences />
            <span className="flex items-center gap-2"><Banknote className="h-4 w-4" strokeWidth={1.5} /> Paiement à la livraison</span>
            <span className="flex items-center gap-2"><Truck className="h-4 w-4" strokeWidth={1.5} /> Livraison partout au Maroc</span>
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" strokeWidth={1.5} /> Garantie qualité</span>
          </FooterCol>
          <FooterCol title="Service client">
            <Link to="/cart" className="hover:text-brand">Panier</Link>
            {s?.contact_email && <a href={`mailto:${s.contact_email}`} className="flex items-center gap-2 hover:text-brand" dir="ltr"><Mail className="h-4 w-4 shrink-0" strokeWidth={1.5} /> {s.contact_email}</a>}
            {s?.whatsapp && <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-brand">Contactez-nous</a>}
            {s?.whatsapp && <span className="font-bold">Appelez-nous : <span dir="ltr">+{s.whatsapp}</span></span>}
          </FooterCol>
        </div>
        <div className="bg-foreground/90 py-4 text-center text-xs text-background/70">© {new Date().getFullYear()} {s?.store_name || cachedStoreName()}, tous droits réservés</div>
      </footer>
      </>}
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="left" className="w-72 p-0 [&>button:first-child]:hidden">
          <SheetHeader className="bg-header p-5 text-header-foreground">
            <div className="flex items-center justify-between">
              <SheetTitle className="font-display text-xl text-header-foreground">Catégories</SheetTitle>
              <SheetClose className="rounded-full p-1.5 transition hover:bg-brand" aria-label="Fermer"><X className="h-5 w-5" /></SheetClose>
            </div>
          </SheetHeader>
          <nav className="flex flex-col py-2">
            <Link to="/" onClick={() => setMenu(false)} className="flex items-center justify-between border-b px-5 py-4 hover:text-brand" activeProps={{ className: "text-brand" }} activeOptions={{ exact: true, includeHash: true }}>Accueil <ChevronRight className="h-4 w-4" /></Link>
            <Link to="/" hash="products" onClick={() => setMenu(false)} className="flex items-center justify-between border-b px-5 py-4 hover:text-brand" activeProps={{ className: "text-brand" }} activeOptions={{ exact: true, includeHash: true }}>Produits <ChevronRight className="h-4 w-4" /></Link>
            {cats.map((c) => (
              <Link key={c} to="/category/$name" params={{ name: c }} onClick={() => setMenu(false)} className="flex items-center justify-between border-b px-5 py-4 hover:text-brand" activeProps={{ className: "text-brand" }}>
                {c} <ChevronRight className="h-4 w-4" />
              </Link>
            ))}
            <Link to="/offers" onClick={() => setMenu(false)} className="flex items-center justify-between border-b px-5 py-4 hover:text-brand" activeProps={{ className: "text-brand" }}>Offres <ChevronRight className="h-4 w-4" /></Link>
            {cats.length === 0 && <p className="px-5 py-4 text-sm text-muted-foreground">Ajoutez une catégorie à chaque produit depuis le tableau de bord.</p>}
          </nav>
        </SheetContent>
      </Sheet>
      {showTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Retour en haut"
          className={`fixed left-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-primary-foreground shadow-brand transition hover:-translate-y-1 ${isProductPage ? "bottom-24" : "bottom-6"}`}>
          <ArrowUp className="h-5 w-5" strokeWidth={1.75} />
        </button>
      )}
      {s?.whatsapp && (
        <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer" aria-label={checkout ? checkoutText.whatsapp : "Discuter sur WhatsApp"}
          className={`fixed right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-primary-foreground shadow-whatsapp transition hover:-translate-y-1 ${isProductPage ? "bottom-24" : "bottom-5"}`}>
          <WhatsAppIcon className="h-7 w-7" />
        </a>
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
