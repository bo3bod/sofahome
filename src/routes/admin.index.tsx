import { managerHead } from "@/lib/brand";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Package, Wallet, Sparkles } from "lucide-react";
import { db, useProducts, type Order } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { Card } from "@/components/admin/fields";
import { StatusBadge } from "@/components/admin/status";

export const Route = createFileRoute("/admin/")({ head: () => managerHead("Tableau de bord", "Vue des commandes, produits et ventes SOFAHOME."), component: Dashboard });

function Dashboard() {
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: async () => (await db.from("orders").select("*").order("created_at", { ascending: false }).limit(500)).data as Order[] });
  const { data: products = [] } = useProducts();
  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total), 0);
  const stats = [
    { label: "Commandes", v: orders.length, icon: ClipboardList },
    { label: "Nouvelles commandes", v: orders.filter((o) => o.status === "new").length, icon: Sparkles },
    { label: "Ventes", v: formatMAD(revenue), icon: Wallet },
    { label: "Produits", v: products.length, icon: Package },
  ];
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Bonjour</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between text-muted-foreground"><span className="text-sm">{s.label}</span><s.icon className="h-5 w-5 text-primary" /></div>
            <div className="mt-2 text-2xl font-extrabold">{s.v}</div>
          </div>
        ))}
      </div>
      <Card title="Dernières commandes" actions={<Link to="/admin/orders" className="text-sm text-primary">Voir tout</Link>}>
        <div className="divide-y">
          {orders.slice(0, 8).map((o) => (
            <div key={o.id} className="flex items-center justify-between py-3 text-sm">
              <div><div className="font-semibold">{o.customer_name}</div><div className="text-xs text-muted-foreground">{o.city} · {new Date(o.created_at).toLocaleString("ar-MA")}</div></div>
              <div className="flex items-center gap-3"><StatusBadge s={o.status} /><b>{formatMAD(o.total)}</b></div>
            </div>
          ))}
          {!orders.length && <div className="py-6 text-center text-muted-foreground">Aucune commande pour le moment</div>}
        </div>
      </Card>
    </div>
  );
}
