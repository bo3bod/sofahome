import { PasswordInput } from "@/components/admin/PasswordInput";
import { createFileRoute, Link, Outlet, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Activity, MessageSquareQuote, LayoutDashboard, Package, Images, LayoutTemplate, Palette, Flame, ClipboardList, Settings, Tags, Boxes, FileText, ShoppingCart, Truck, Receipt, Undo2, RotateCcw, Wallet, BarChart3, AlarmClock, Moon, Sun, LogOut, ExternalLink, Menu, Bell, Globe, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/admin/fields";
import { OrderNotifier, getOrdersSeen } from "@/components/admin/OrderNotifier";
import { useQuery } from "@tanstack/react-query";
import { NativePush } from "@/components/admin/NativePush";
import logoAsset from "@/assets/sofamaroc-logo.png.asset.json";
import { useSettings, cachedStoreName, cachedLogoUrl } from "@/lib/data";
import { MANAGER_NAME, WEBSITE_URL, managerHead } from "@/lib/brand";
import { useReviewNotifications } from "@/hooks/use-review-notifications";
import { isTransientAdminAuthError } from "@/lib/adminAuth";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => managerHead("Administration", "Connexion et administration de la boutique SOFAHOME."),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Accueil", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Commandes", icon: ClipboardList },
  { to: "/admin/products", label: "Produits", icon: Package },
  { to: "/admin/categories", label: "Catégories", icon: Tags },
  { to: "/admin/reviews", label: "Avis clients", icon: MessageSquareQuote },
  { to: "/admin/sliders", label: "Sliders", icon: Images },
  { to: "/admin/home", label: "Design de la page d'accueil", icon: LayoutTemplate },
  { to: "/admin/appearance", label: "Couleurs et boutons", icon: Palette },
  { to: "/admin/offers", label: "Offres", icon: Flame },
  { to: "/admin/settings", label: "Paramètres et WhatsApp", icon: Settings },
  { to: "/admin/tracking", label: "Tracking & Integrations", icon: Activity },
] as const;

const GESTION = [
  { to: "/admin/stock", label: "Stock", icon: Boxes },
  { to: "/admin/docs/$kind", kind: "devis", label: "Devis", icon: FileText },
  { to: "/admin/docs/$kind", kind: "commande", label: "Commandes clients", icon: ShoppingCart },
  { to: "/admin/docs/$kind", kind: "livraison", label: "Bons de livraison", icon: Truck },
  { to: "/admin/docs/$kind", kind: "facture", label: "Factures clients", icon: Receipt },
  { to: "/admin/docs/$kind", kind: "avoir", label: "Avoirs clients", icon: Undo2 },
  { to: "/admin/docs/$kind", kind: "retour", label: "Retours clients", icon: RotateCcw },
  { to: "/admin/encaissements", label: "Encaissements clients", icon: Wallet },
  { to: "/admin/releves", label: "Relevés & balance âgée", icon: BarChart3 },
  { to: "/admin/echues", label: "Factures échues", icon: AlarmClock },
] as const;

function useUnseenOrders(enabled: boolean) {
  return useQuery({
    queryKey: ["orders", "unseen"],
    enabled,
    queryFn: async () => {
      const { count } = await supabase.from("orders").select("id", { count: "exact", head: true }).gt("created_at", getOrdersSeen());
      return count ?? 0;
    },
  }).data ?? 0;
}

function CountBadge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="ml-auto min-w-5 rounded-full bg-brand px-1.5 text-center text-[11px] font-bold leading-5 text-primary-foreground">{n > 99 ? "99+" : n}</span>;
}

function AdminLayout() {
  const [state, setState] = useState<"loading" | "out" | "denied" | "ok">("loading");
  const [adminId, setAdminId] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const [hold, setHold] = useState(true);
  const nav = useNavigate();
  const unseen = useUnseenOrders(state === "ok");
  const unseenReviews = useReviewNotifications(state === "ok" ? adminId : null);
  const { data: settingsRow } = useSettings();
  const storeName = settingsRow?.store_name || cachedStoreName();
  const logoUrl = settingsRow?.logo_url || cachedLogoUrl() || logoAsset.url;

  const check = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (!data.user) {
      // A paused/unreachable backend or a brief network failure is not a sign-out.
      if (isTransientAdminAuthError(error)) return;
      setAdminId(null);
      return setState("out");
    }
    const { data: ok, error: roleError } = await (supabase as any).rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (roleError) return;
    setAdminId(ok ? data.user.id : null);
    setState(ok ? "ok" : "denied");
  };
  useEffect(() => {
    document.documentElement.style.background = "";
    const t = setTimeout(() => setHold(false), 3000);
    setDark(localStorage.getItem("admin-dark") === "1");
    check();
    const retry = () => { if (document.visibilityState === "visible") check(); };
    window.addEventListener("online", retry);
    document.addEventListener("visibilitychange", retry);
    const { data } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_IN" || e === "SIGNED_OUT" || e === "TOKEN_REFRESHED" || e === "USER_UPDATED") check();
    });
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("online", retry);
      document.removeEventListener("visibilitychange", retry);
      clearTimeout(t);
    };
  }, []);
  // The pre-React boot screen stays visible (it sits above) until the splash period ends,
  // so the logo appears exactly once and never blinks or flashes white.
  useEffect(() => {
    if (!hold) document.getElementById("boot-splash")?.remove();
  }, [hold]);
  const toggleDark = () => { localStorage.setItem("admin-dark", dark ? "0" : "1"); setDark(!dark); };

  const splash = (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black md:hidden">
      <div className="absolute h-56 w-56 rounded-full bg-brand/25 blur-3xl" />
      <img src={logoUrl} alt={storeName} className="relative h-32 w-32 animate-in fade-in zoom-in-75 duration-1000 drop-shadow-2xl" />
      <div className="relative mt-6 font-display text-lg font-bold text-center text-white animate-in fade-in slide-in-from-bottom-2 duration-1000">{MANAGER_NAME}</div>
      <div className="relative mt-4 h-0.5 w-16 rounded-full bg-brand" />
    </div>
  );
  const wrap = (c: React.ReactNode) => <div className={`${dark ? "dark" : ""}`}>{hold && splash}<div className="min-h-screen bg-background text-foreground">{c}</div></div>;
  return <><NativePush authReady={state === "ok"} />{renderContent()}</>;
  function renderContent() {
  if (state === "loading")
    return (
      <>
        {splash}
        <div className="hidden md:block">{wrap(<div className="flex min-h-screen items-center justify-center text-muted-foreground">...</div>)}</div>
      </>
    );
  if (state === "out") return wrap(<Login />);
  if (state === "denied")
    return wrap(
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>Ce compte n'a pas l'autorisation d'accès.</p>
        <Button onClick={() => supabase.auth.signOut()}>Se déconnecter</Button>
      </div>,
    );

  return wrap(
    <div className="flex min-h-screen">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 overflow-y-auto overscroll-contain transform bg-sidebar text-sidebar-foreground transition md:h-screen md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-5">
          
          <div>
            <div className="font-display text-lg font-bold leading-tight">{MANAGER_NAME}</div>
            <div className="text-[11px] opacity-60">Tableau de bord</div>
          </div>
        </div>
        <nav className="space-y-1 p-3">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: "exact" in n }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm opacity-75 transition hover:bg-sidebar-accent hover:opacity-100" activeProps={{ className: "!opacity-100 bg-sidebar-primary text-sidebar-primary-foreground hover:!bg-sidebar-primary" }}>
              <n.icon className="h-4 w-4" /> {n.label}
              {n.to === "/admin/orders" && <CountBadge n={unseen} />}
              {n.to === "/admin/reviews" && <CountBadge n={unseenReviews} />}
            </Link>
          ))}
          <div className="px-3 pb-1 pt-4 text-[11px] font-bold uppercase tracking-widest opacity-50">Gestion</div>
          {GESTION.map((n) => (
            <Link key={n.label} to={n.to} params={"kind" in n ? { kind: n.kind } : (undefined as any)} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm opacity-75 transition hover:bg-sidebar-accent hover:opacity-100" activeProps={{ className: "!opacity-100 bg-sidebar-primary text-sidebar-primary-foreground hover:!bg-sidebar-primary" }}>
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-secondary/50 md:hidden" onClick={() => setOpen(false)} />}
      <div className="flex min-w-0 flex-1 flex-col md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur">
          <button className="md:hidden" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
          <AdminBackButton />
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <a href={WEBSITE_URL} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted" aria-label="Voir le site" title="Voir le site"><Globe className="h-5 w-5" /></a>
            <Link to="/admin/orders" className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              {unseen > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-brand px-1 text-center text-[10px] font-bold leading-5 text-primary-foreground">{unseen > 99 ? "99+" : unseen}</span>}
            </Link>
            <Link to="/admin/reviews" className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted" aria-label={`Avis clients : ${unseenReviews} non lus`} title="Nouveaux avis clients">
              <MessageSquareQuote className="h-5 w-5" />
              {unseenReviews > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-brand px-1 text-center text-[10px] font-bold leading-5 text-primary-foreground">{unseenReviews > 99 ? "99+" : unseenReviews}</span>}
            </Link>
            <Button variant="ghost" size="icon" onClick={toggleDark} aria-label="Mode">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button>
            <Button variant="ghost" size="icon" onClick={async () => { await supabase.auth.signOut(); nav({ to: "/admin", replace: true }); }} aria-label="Déconnexion"><LogOut className="h-4 w-4" /></Button>
          </div>
        </header>
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 md:p-8"><OrderNotifier /><Outlet /></main>
      </div>
    </div>,
  );
  }
}

function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    setBusy(false);
    if (error) return toast.error(error.message);
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-card p-8 text-card-foreground shadow-brand">
        <div className="text-center">
          <div className="mx-auto mb-3 h-12 w-12 rounded-xl bg-primary" />
          <p className="mb-2 font-display text-lg font-bold">{MANAGER_NAME}</p>
          <h1 className="font-display text-2xl font-bold">Connexion au tableau de bord</h1>
        </div>
        <Field label="E-mail"><Input type="email" dir="ltr" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Mot de passe"><PasswordInput dir="ltr" required minLength={6} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        <Button className="w-full" disabled={busy}>{busy ? "Connexion..." : "Connexion"}</Button>
      </form>
    </div>
  );
}

function AdminBackButton() {
  const router = useRouter();
  const path = useRouterState({ select: (st) => st.location.pathname });
  if (path === "/admin" || path === "/admin/") return null;
  const goBack = () => {
    if (window.history.length > 1) router.history.back();
    else router.navigate({ to: "/admin" });
  };
  return (
    <Button onClick={goBack} className="ml-2 h-10 gap-2 bg-brand px-4 font-semibold text-primary-foreground hover:bg-brand/90" aria-label="Retour">
      <ArrowLeft className="h-5 w-5" /> Retour
    </Button>
  );
}
