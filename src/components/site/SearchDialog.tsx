import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useProducts } from "@/lib/data";
import { StoreImage } from "./StoreImage";
import { formatMAD } from "@/lib/pricing";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { data: products } = useProducts();
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = norm(q.trim());
    if (!t) return [];
    return (products ?? []).filter((p) => p.active && norm(`${p.title} ${p.category ?? ""} ${p.sku ?? ""}`).includes(t)).slice(0, 20);
  }, [q, products]);
  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setQ(""); }}>
      <DialogContent className="top-4 w-[calc(100%-1.5rem)] max-w-xl translate-y-0 gap-3 p-4 sm:top-16">
        <DialogTitle className="text-base">Rechercher un produit</DialogTitle>
        <div className="flex items-center gap-2 rounded-lg border px-3">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom du produit..." className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none" />
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {q.trim() && results.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Aucun produit trouvé</p>}
          {results.map((p) => {
            const img = p.media?.find((m) => m.type !== "video" && m.type !== "model")?.url;
            return (
              <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} onClick={() => onOpenChange(false)} className="flex min-w-0 items-center gap-3 rounded-lg p-2 hover:bg-muted">
                {img ? <StoreImage thumbnail src={img} alt={p.title} className="h-14 w-14 shrink-0 rounded-md object-cover" /> : <div className="h-14 w-14 shrink-0 rounded-md bg-muted" />}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{p.title}</div>
                  <div className="text-sm font-bold text-price">{formatMAD(p.price)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
