import { managerHead } from "@/lib/brand";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, EyeOff, Box } from "lucide-react";
import { toast } from "sonner";
import { db, useProducts, useInvalidate } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/products/")({ head: () => managerHead("Gestion des produits", "Gérez le catalogue des produits SOFAHOME."), component: ProductsList });

function ProductsList() {
  const { data: products = [] } = useProducts();
  const inv = useInvalidate();
  const del = async (id: string) => {
    if (!confirm("Supprimer ce produit ?")) return;
    const { error } = await db.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    inv("products");
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Produits</h1>
        <Link to="/admin/products/$id" params={{ id: "new" }}><Button><Plus className="h-4 w-4" /> Nouveau produit</Button></Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-2xl border bg-card">
            <div className="relative aspect-video bg-muted">
              {(() => { const m = p.media.find((x) => x.type === "image") ?? p.media[0]; return m ? (m.type === "video" ? <video src={m.url} muted className="h-full w-full object-cover" /> : m.type === "model" ? <div className="flex h-full w-full items-center justify-center bg-secondary"><Box className="h-8 w-8 text-secondary-foreground" /></div> : <img src={m.url} alt="" className="h-full w-full object-cover" />) : null; })()}
              {!p.active && <span className="absolute right-2 top-2 flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"><EyeOff className="h-3 w-3" /> Masqué</span>}
            </div>
            <div className="flex items-center justify-between p-4">
              <div>
                <div className="font-bold">{p.title}</div>
                <div className="text-sm font-bold text-primary">{formatMAD(p.price)}</div>
                <div className="text-xs text-muted-foreground">{p.media.length} Médias · {p.variant_groups.length} Groupes de variantes</div>
              </div>
              <div className="flex gap-1">
                <Link to="/admin/products/$id" params={{ id: p.id }}><Button size="icon" variant="outline"><Pencil className="h-4 w-4" /></Button></Link>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(p.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
