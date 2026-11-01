import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Save, Trash2 } from "lucide-react";
import { db, useOffers, useProducts, useInvalidate, isOfferLive, type Offer } from "@/lib/data";
import { Card, Field, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/offers")({ head: () => managerHead("Gestion des offres", "Gérez les offres et promotions SOFAHOME."), component: Offers });

const toLocal = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

function Offers() {
  const { data: offers = [] } = useOffers();
  const inv = useInvalidate();
  const add = async () => {
    const { error } = await db.from("offers").insert({ title: "Nouvelle offre", active: false });
    if (error) return toast.error(error.message);
    inv("offers");
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Offres</h1>
        <Button onClick={add}><Plus className="h-4 w-4" /> Nouvelle offre</Button>
      </div>
      <p className="text-sm text-muted-foreground">Une offre active avec « fenêtre pop-up » s'affiche au client 5 secondes après l'ouverture du site, et apparaît aussi sur la page des offres.</p>
      {offers.map((o) => <OfferEditor key={o.id} initial={o} />)}
    </div>
  );
}

function OfferEditor({ initial }: { initial: Offer }) {
  const [o, setO] = useState(initial);
  const { data: products = [] } = useProducts();
  const inv = useInvalidate();
  useEffect(() => setO(initial), [initial]);
  const save = async () => {
    const { id, ...row } = o as any;
    delete row.created_at;
    row.price = Number(row.price) || 0;
    row.old_price = row.old_price ? Number(row.old_price) : null;
    const { error } = await db.from("offers").update(row).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Offre enregistrée");
    inv("offers");
  };
  const del = async () => { if (!confirm("Supprimer l'offre ?")) return; await db.from("offers").delete().eq("id", o.id); inv("offers"); };
  return (
    <Card
      title={`${o.title} — ${isOfferLive(initial) ? "Active" : "Inactive"}`}
      actions={<div className="flex gap-2"><Button size="sm" onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={del}><Trash2 className="h-4 w-4" /></Button></div>}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Titre"><Input value={o.title} onChange={(e) => setO({ ...o, title: e.target.value })} /></Field>
        <Field label="Produit">
          <Select value={o.product_id ?? undefined} onValueChange={(v) => setO({ ...o, product_id: v })}>
            <SelectTrigger><SelectValue placeholder="Choisir un produit" /></SelectTrigger>
            <SelectContent>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Prix de l'offre (MAD)"><Input type="number" value={o.price} onChange={(e) => setO({ ...o, price: e.target.value as any })} /></Field>
        <Field label="Ancien prix (MAD)"><Input type="number" value={o.old_price ?? ""} onChange={(e) => setO({ ...o, old_price: (e.target.value || null) as any })} /></Field>
        <Field label="Début de l'offre"><Input type="datetime-local" value={toLocal(o.starts_at)} onChange={(e) => setO({ ...o, starts_at: new Date(e.target.value).toISOString() })} /></Field>
        <Field label="Fin de l'offre"><Input type="datetime-local" value={toLocal(o.ends_at)} onChange={(e) => setO({ ...o, ends_at: new Date(e.target.value).toISOString() })} /></Field>
      </div>
      <div className="mt-4"><Field label="Description"><Textarea value={o.description} onChange={(e) => setO({ ...o, description: e.target.value })} /></Field></div>
      <div className="mt-4 flex gap-6">
        <label className="flex items-center gap-2 text-sm"><Switch checked={o.active} onCheckedChange={(v) => setO({ ...o, active: v })} /> Active</label>
        <label className="flex items-center gap-2 text-sm"><Switch checked={o.show_popup} onCheckedChange={(v) => setO({ ...o, show_popup: v })} /> Pop-up après 5 secondes</label>
      </div>
      <div className="mt-4"><Field label="Images de l'offre"><MediaUploader accept="image/*" value={o.images} onChange={(images) => setO({ ...o, images })} label="Ajouter des images" /></Field></div>
    </Card>
  );
}
