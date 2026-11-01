import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Minus, AlertTriangle, Printer } from "lucide-react";
import { db, useProducts, useSettings } from "@/lib/data";
import { cachedStoreName } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { printDocument } from "@/lib/gestion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/admin/fields";

export const Route = createFileRoute("/admin/stock")({ head: () => managerHead("Gestion du stock", "Consultez et gérez le stock SOFAHOME."), component: Stock });

function Stock() {
  const qc = useQueryClient();
  const { data: products = [] } = useProducts();
  const { data: s } = useSettings();
  const { data: moves = [] } = useQuery({ queryKey: ["stock_movements"], queryFn: async () => (await db.from("stock_movements").select("*").order("created_at", { ascending: false }).limit(200)).data ?? [] });
  const [qty, setQty] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const list = products.filter((p) => !search || p.title.toLowerCase().includes(search.toLowerCase())) as any[];
  const value = (products as any[]).reduce((t, p) => t + (p.stock ?? 0) * Number(p.price), 0);
  const low = (products as any[]).filter((p) => (p.stock ?? 0) <= (p.stock_min ?? 0));

  const move = async (p: any, sign: 1 | -1) => {
    const n = qty[p.id] || 1;
    const { error } = await db.from("products").update({ stock: (p.stock ?? 0) + sign * n }).eq("id", p.id);
    if (error) return toast.error(error.message);
    await db.from("stock_movements").insert({ product_id: p.id, qty: sign * n, reason: sign > 0 ? "Entrée manuelle" : "Sortie manuelle" });
    qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["stock_movements"] });
  };
  const setField = async (p: any, k: "stock_min" | "sku", v: any) => {
    await db.from("products").update({ [k]: v }).eq("id", p.id);
    qc.invalidateQueries({ queryKey: ["products"] });
  };
  const print = () => printDocument({ title: "État du stock", number: new Date().toLocaleDateString("fr-FR"), date: "", store: s?.store_name || cachedStoreName(),
    customer: { name: "—", phone: "", city: "", address: "" }, items: (products as any[]).map((p) => ({ title: p.title, qty: p.stock ?? 0, price: Number(p.price) })), total: value });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Gestion du stock</h1>
        <div className="flex gap-2">
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
          <Button variant="outline" onClick={print}><Printer className="h-4 w-4" /> Imprimer</Button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><div className="text-sm text-muted-foreground">Produits</div><div className="text-2xl font-bold">{products.length}</div></Card>
        <Card><div className="text-sm text-muted-foreground">Valeur du stock</div><div className="text-2xl font-bold">{formatMAD(value)}</div></Card>
        <Card><div className="text-sm text-muted-foreground">Stock faible</div><div className="flex items-center gap-2 text-2xl font-bold text-destructive"><AlertTriangle className="h-5 w-5" /> {low.length}</div></Card>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground"><tr>{["Produit", "Référence", "Stock", "Seuil min.", "Mouvement"].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-semibold">{p.title}</td>
                <td className="p-3"><Input className="h-8 w-28" defaultValue={p.sku ?? ""} onBlur={(e) => setField(p, "sku", e.target.value)} /></td>
                <td className={`p-3 text-lg font-bold ${(p.stock ?? 0) <= (p.stock_min ?? 0) ? "text-destructive" : ""}`}>{p.stock ?? 0}</td>
                <td className="p-3"><Input type="number" className="h-8 w-20" defaultValue={p.stock_min ?? 0} onBlur={(e) => setField(p, "stock_min", Number(e.target.value))} /></td>
                <td className="p-3">
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="outline" onClick={() => move(p, -1)} aria-label="Sortie"><Minus className="h-4 w-4" /></Button>
                    <Input type="number" min={1} className="h-9 w-16" value={qty[p.id] ?? 1} onChange={(e) => setQty({ ...qty, [p.id]: Number(e.target.value) })} />
                    <Button size="icon" onClick={() => move(p, 1)} aria-label="Entrée"><Plus className="h-4 w-4" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card title="Derniers mouvements">
        <div className="divide-y text-sm">
          {(moves as any[]).map((m) => (
            <div key={m.id} className="flex justify-between py-2">
              <span>{products.find((p) => p.id === m.product_id)?.title ?? "—"} <span className="text-xs text-muted-foreground">· {m.reason}</span></span>
              <span className={`font-bold ${m.qty < 0 ? "text-destructive" : ""}`}>{m.qty > 0 ? "+" : ""}{m.qty} <span className="ml-2 text-xs font-normal text-muted-foreground">{new Date(m.created_at).toLocaleString("fr-FR")}</span></span>
            </div>
          ))}
          {!moves.length && <p className="py-4 text-center text-muted-foreground">Aucun mouvement</p>}
        </div>
      </Card>
    </div>
  );
}
