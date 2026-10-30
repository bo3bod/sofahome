import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { orderNo } from "@/lib/pricing";

export const Route = createFileRoute("/suivi/")({
  head: () => ({
    meta: [
      { title: "Mes commandes — SOFAHOME" },
      { name: "description", content: "Retrouvez et suivez vos commandes SOFAHOME." },
      { property: "og:title", content: "Mes commandes — SOFAHOME" },
      { property: "og:description", content: "Suivez vos commandes SOFAHOME." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyOrders,
});

function MyOrders() {
  const nav = useNavigate();
  const [ids, setIds] = useState<string[] | null>(null);
  useEffect(() => {
    let l: string[] = [];
    try { l = JSON.parse(localStorage.getItem("sofa:orders") || "[]"); } catch { /* */ }
    if (l.length === 1) nav({ to: "/suivi/$id", params: { id: l[0] }, replace: true });
    else setIds(l);
  }, [nav]);
  return (
    <SiteLayout popup={false}>
      <div className="mx-auto max-w-lg px-4 py-16">
        <h1 className="font-display text-3xl font-bold">Mes commandes</h1>
        {ids && !ids.length && <p className="mt-4 text-muted-foreground">Aucune commande sur cet appareil. <Link to="/" className="font-bold text-brand">Voir la boutique</Link></p>}
        <div className="mt-6 space-y-2">
          {ids?.map((id) => <Link key={id} to="/suivi/$id" params={{ id }} className="block rounded-xl border-2 border-foreground p-4 font-bold hover:border-brand">Commande #{orderNo(id)}</Link>)}
        </div>
      </div>
    </SiteLayout>
  );
}
