import bootLogo from "@/assets/sofamaroc-logo.png.asset.json";
import { MANAGER_NAME } from "@/lib/brand";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/lib/cart";
import consentDefaults from "@/lib/consentDefaults.js?raw";
import { TrackingRuntime } from "@/components/site/TrackingRuntime";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page introuvable</h2>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">Erreur lors du chargement de la page</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Réessayer
          </button>
          <a href="/" className="rounded-md border border-input px-4 py-2 text-sm">Accueil</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    scripts: [{ children: consentDefaults }],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#0a0a0a" },
      { title: "SOFAHOME — Canapés et fauteuils de luxe" },
      { name: "description", content: "Boutique de canapés et fauteuils de luxe au Maroc, paiement à la livraison." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=El+Messiri:wght@500;600;700&family=Tajawal:wght@400;500;700;800&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" dir="ltr">
      <head>
        <HeadContent />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
if(location.pathname.indexOf('/admin')!==0||innerWidth>=768)return;
document.documentElement.style.background='#000';
var d=document.createElement('div');d.id='boot-splash';
d.style.cssText='position:fixed;inset:0;z-index:101;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center';
var st=document.createElement('style');
st.textContent='@keyframes bootIn{from{opacity:0;transform:scale(.78)}to{opacity:1;transform:scale(1)}}@keyframes bootFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}';
d.appendChild(st);
var g=document.createElement('div');
g.style.cssText='position:absolute;width:224px;height:224px;border-radius:9999px;background:oklch(0.55 0.22 25 / 0.25);filter:blur(64px)';
d.appendChild(g);
var nm=null;try{nm=localStorage.getItem('sofa:store_name')}catch(e){}
var lg=null;try{lg=localStorage.getItem('sofa:logo_url')}catch(e){}
if(lg){var i=new Image();i.src=lg;i.onerror=function(){this.src=${JSON.stringify(bootLogo.url)}};}
else{var i=new Image();i.src=${JSON.stringify(bootLogo.url)};}
i.style.cssText='position:relative;width:128px;height:128px;animation:bootIn 1s ease-out both';
d.appendChild(i);
var n=document.createElement('div');n.textContent=${JSON.stringify(MANAGER_NAME)};
n.style.cssText='position:relative;margin-top:24px;font-size:18px;font-weight:700;color:#fff;text-align:center;animation:bootFade 1s ease-out .15s both';
d.appendChild(n);
var b=document.createElement('div');
b.style.cssText='position:relative;margin-top:16px;width:64px;height:2px;border-radius:9999px;background:oklch(0.55 0.22 25)';
d.appendChild(b);
document.documentElement.appendChild(d);
var api=${JSON.stringify(import.meta.env.VITE_SUPABASE_URL||"")},key=${JSON.stringify(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||"")};
if(api&&key){fetch(api+'/rest/v1/rpc/storefront_settings',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:'{}'})
.then(function(r){return r.ok?r.json():null}).then(function(row){
if(!row)return;
var sn=row.store_name,sl=row.logo_url;
if(sn){try{localStorage.setItem('sofa:store_name',sn)}catch(e){}}
if(sl){try{localStorage.setItem('sofa:logo_url',sl)}catch(e){}i.src=sl;}
}).catch(function(){});}
})();`,
          }}
        />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TrackingRuntime />
        <Outlet />
        <Toaster position="top-center" richColors />
      </CartProvider>
    </QueryClientProvider>
  );
}
