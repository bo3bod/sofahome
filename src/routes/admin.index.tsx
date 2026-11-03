import { managerHead } from "@/lib/brand";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Package, Wallet, Sparkles, Printer, Trash2 } from "lucide-react";
import { db, useProducts, type Order } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { Card } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/status";
import { useOrderHelpers } from "@/components/admin/orderActions";
import { WhatsAppIcon } from "@/components/site/BrandIcons";

export const Route = createFileRoute("/admin/")({ head: () => managerHead("Tableau de bord", "Vue des commandes, produits et ventes SOFAHOME."), component: Dashboard });

function Dashboard() {
  const navigate = useNavigate();
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: async () => (await db.from("orders").select("*").order("created_at", { ascending: false }).limit(500)).data as Order[] });
  const { data: products = [] } = useProducts();
  const { printOrder, waOrder, del } = useOrderHelpers();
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
            <div key={o.id} className="flex flex-wrap items-center gap-2 py-3 text-sm">
              <div className="min-w-0 flex-1 cursor-pointer" onClick={() => { void navigate({ to: "/admin/orders", search: { order_id: o.id } }); }}>
                <div className="truncate font-semibold hover:text-primary">{o.customer_name}</div>
                <div className="text-xs text-muted-foreground">{o.city} · {new Date(o.created_at).toLocaleString("ar-MA")}</div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusBadge s={o.status} />
                <b className="whitespace-nowrap">{formatMAD(o.total)}</b>
                <div className="flex gap-1">
                  <Button size="icon" variant="outline" onClick={() => waOrder(o)} aria-label="WhatsApp"><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /></Button>
                  <Button size="icon" variant="outline" onClick={() => printOrder(o)} aria-label="Imprimer"><Printer className="h-4 w-4" /></Button>
                  <Button size="icon" variant="outline" className="text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => del(o.id)} aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
          ))}
          {!orders.length && <div className="py-6 text-center text-muted-foreground">Aucune commande pour le moment</div>}
        </div>
      </Card>
    </div>
  );
}
