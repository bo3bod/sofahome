import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Check, EyeOff, Trash2 } from "lucide-react";
import { db, useReviews, useProducts, useInvalidate } from "@/lib/data";
import { StarRow } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/reviews")({ head: () => managerHead("Avis clients", "Gérez les avis clients de la boutique SOFAHOME."), component: ReviewsAdmin });

function ReviewsAdmin() {
  const { data: reviews = [] } = useReviews();
  const { data: products = [] } = useProducts();
  const inv = useInvalidate();
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const list = reviews.filter((r) => (tab === "pending" ? !r.approved : r.approved));
  const pending = reviews.filter((r) => !r.approved).length;

  const set = async (id: string, approved: boolean) => {
    const { error } = await db.from("reviews").update({ approved }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(approved ? "Avis publié" : "Avis masqué");
    inv("reviews");
  };
  const del = async (id: string) => {
    if (!confirm("Supprimer cet avis ?")) return;
    const { error } = await db.from("reviews").delete().eq("id", id);
    if (error) return toast.error(error.message);
    inv("reviews");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="font-display text-3xl font-bold">Avis clients</h1>
      <div className="flex gap-2">
        <Button variant={tab === "pending" ? "default" : "outline"} onClick={() => setTab("pending")}>En attente {pending > 0 && <span className="ml-1 rounded-full bg-background px-1.5 text-xs text-foreground">{pending}</span>}</Button>
        <Button variant={tab === "approved" ? "default" : "outline"} onClick={() => setTab("approved")}>Publiés</Button>
      </div>
      <div className="space-y-3">
        {list.map((r) => (
          <div key={r.id} className="rounded-xl border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">{products.find((p) => p.id === r.product_id)?.title ?? "Produit"} · {new Date(r.created_at).toLocaleDateString("fr-FR")}</div>
                <div className="font-bold">{r.name}{r.city && <span className="font-normal text-muted-foreground"> — {r.city}</span>}</div>
                <StarRow rating={r.rating} />
              </div>
              <div className="flex gap-1">
                {r.approved ? <Button size="sm" variant="outline" onClick={() => set(r.id, false)}><EyeOff className="h-4 w-4" /> Masquer</Button> : <Button size="sm" onClick={() => set(r.id, true)}><Check className="h-4 w-4" /> Publier</Button>}
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(r.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
            {r.title && <div className="mt-2 font-semibold">{r.title}</div>}
            <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{r.body}</p>
            {!!r.photos?.length && <div className="mt-2 flex flex-wrap gap-2">{r.photos.map((p, i) => <a key={i} href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt="" loading="lazy" className="h-20 w-20 rounded object-cover" /></a>)}</div>}
            {r.order_id && <div className="mt-2 text-xs font-semibold text-brand">Client vérifié (commande livrée)</div>}
          </div>
        ))}
        {!list.length && <p className="py-12 text-center text-sm text-muted-foreground">Aucun avis ici.</p>}
      </div>
    </div>
  );
}
