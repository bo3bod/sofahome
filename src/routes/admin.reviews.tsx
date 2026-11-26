import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CalendarIcon, Check, EyeOff, Pencil, Trash2 } from "lucide-react";
import { db, useReviews, useProducts, useInvalidate, type Review } from "@/lib/data";
import { StarRow } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/components/admin/fields";

export const Route = createFileRoute("/admin/reviews")({ head: () => managerHead("Avis clients", "Gérez les avis clients de la boutique SOFAHOME."), component: ReviewsAdmin });

function ReviewsAdmin() {
  const { data: reviews = [] } = useReviews();
  const { data: products = [] } = useProducts();
  const inv = useInvalidate();
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const [editing, setEditing] = useState<Review | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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

  const saveReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing || saving || uploading) return;
    setSaving(true);
    try {
      const { data, error } = await db.from("reviews").update({ name: editing.name.trim(), city: editing.city.trim(), title: editing.title.trim(), body: editing.body.trim(), rating: editing.rating, created_at: editing.created_at, photos: (editing.photos ?? []).map(({ url }) => ({ url })) }).eq("id", editing.id).select("id").single();
      if (error) throw error;
      if (!data) throw new Error("Avis introuvable ou accès refusé");
      inv("reviews");
      setEditing(null);
      toast.success("Avis mis à jour");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Impossible de modifier cet avis"); }
    finally { setSaving(false); }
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
                <Button size="icon" variant="ghost" aria-label={`Modifier l’avis de ${r.name}`} title="Modifier l’avis" onClick={() => setEditing({ ...r })}><Pencil className="h-4 w-4" /></Button>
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
      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && !saving && !uploading && setEditing(null)}>
        <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl">
          <DialogTitle>Modifier l’avis</DialogTitle><DialogDescription>Avis client existant.</DialogDescription>
          {editing && <form onSubmit={saveReview} className="space-y-4">
            <fieldset disabled={saving} className="min-w-0 space-y-4">
            <label className="block space-y-1 text-sm">Nom<Input required maxLength={80} value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} /></label>
            <label className="block space-y-1 text-sm">Ville<Input maxLength={80} value={editing.city} onChange={(event) => setEditing({ ...editing, city: event.target.value })} /></label>
            <label className="block space-y-1 text-sm">Note<select className="h-10 w-full rounded-md border bg-background px-3" value={editing.rating} onChange={(event) => setEditing({ ...editing, rating: Number(event.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}</select></label>
            <div className="space-y-1 text-sm">Date de publication
              <Popover>
                <PopoverTrigger asChild><Button type="button" variant="outline" className="w-full justify-start gap-2 font-normal"><CalendarIcon className="h-4 w-4" />{new Date(editing.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</Button></PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={new Date(editing.created_at)} defaultMonth={new Date(editing.created_at)} disabled={{ after: new Date() }} onSelect={(d) => { if (!d) return; const x = new Date(d); x.setHours(12, 0, 0, 0); setEditing({ ...editing, created_at: x.toISOString() }); }} initialFocus className="pointer-events-auto p-3" />
                </PopoverContent>
              </Popover>
            </div>
            <label className="block space-y-1 text-sm">Titre<Input maxLength={150} value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></label>
            <label className="block space-y-1 text-sm">Avis<Textarea required maxLength={2000} rows={6} value={editing.body} onChange={(event) => setEditing({ ...editing, body: event.target.value })} /></label>
            <div className="space-y-2">
              <div className="text-sm font-medium">Photos de l’avis</div>
              <MediaUploader accept="image/*" label="Ajouter des photos" value={(editing.photos ?? []).map(({ url }) => ({ url, type: "image" }))} onBusyChange={setUploading} onChange={(media) => setEditing((current) => current ? { ...current, photos: media.filter((photo) => photo.type === "image").map(({ url }) => ({ url })) } : current)} />
            </div>
            </fieldset>
            <Button type="submit" className="w-full" disabled={saving || uploading}>{saving ? "Enregistrement…" : uploading ? "Téléversement…" : "Enregistrer"}</Button>
          </form>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
