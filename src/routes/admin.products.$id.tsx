import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Save, ArrowLeft, ImagePlus } from "lucide-react";
import { db, useProducts, useInvalidate, slugify, uploadMedia, type Product, type Media } from "@/lib/data";
import type { VariantGroup } from "@/lib/pricing";
import { Card, Field, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/admin/products/$id")({ component: EditProduct });

const empty: Omit<Product, "id"> = {
  title: "", slug: "", description: "", price: 0, compare_price: null, media: [], spin_images: [], model_url: null,
  variant_groups: [], specs: [], has_direction: false, active: true, position: 0,
};

function EditProduct() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const { data: products } = useProducts();
  const [p, setP] = useState<Omit<Product, "id">>(empty);
  const [busy, setBusy] = useState(false);
  const inv = useInvalidate();
  const nav = useNavigate();

  useEffect(() => {
    if (isNew || !products) return;
    const found = products.find((x) => x.id === id);
    if (found) setP(found);
  }, [products, id]);

  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => setP({ ...p, [k]: v });
  const setGroups = (g: VariantGroup[]) => set("variant_groups", g);

  const save = async () => {
    if (!p.title) return toast.error("Le titre est requis");
    setBusy(true);
    const row: any = { ...p, slug: p.slug || slugify(p.title), price: Number(p.price) || 0, compare_price: p.compare_price ? Number(p.compare_price) : null };
    delete row.id; delete row.created_at;
    const r = isNew ? await db.from("products").insert(row).select("id").single() : await db.from("products").update(row).eq("id", id).select("id").single();
    setBusy(false);
    if (r.error) return toast.error(r.error.message);
    toast.success("Enregistré");
    inv("products", "product");
    if (isNew) nav({ to: "/admin/products/$id", params: { id: r.data.id } });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <Link to="/admin/products" className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Produits</Link>
        <h1 className="font-display text-2xl font-bold">{isNew ? "Nouveau produit" : p.title}</h1>
      </div>

      <Card title="Informations principales">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Titre"><Input value={p.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="Lien (slug)" hint="Généré automatiquement si laissé vide"><Input dir="ltr" value={p.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
          <Field label="Prix (MAD)"><Input type="number" value={p.price} onChange={(e) => set("price", e.target.value as any)} /></Field>
          <Field label="Prix avant remise (MAD)"><Input type="number" value={p.compare_price ?? ""} onChange={(e) => set("compare_price", (e.target.value || null) as any)} /></Field>
          <Field label="Ordre"><Input type="number" value={p.position} onChange={(e) => set("position", Number(e.target.value))} /></Field>
          <Field label="Catégorie" hint="Ex. : Fauteuils, Canapés d'angle, Chaises"><Input value={(p as any).category ?? ""} onChange={(e) => set("category" as any, e.target.value as any)} /></Field>
          <div className="flex items-center gap-6 pt-6">
            <label className="flex items-center gap-2 text-sm"><Switch checked={p.active} onCheckedChange={(v) => set("active", v)} /> Visible sur le site</label>
            <label className="flex items-center gap-2 text-sm"><Switch checked={p.has_direction} onCheckedChange={(v) => set("has_direction", v)} /> Choix de l'orientation (droite/gauche)</label>
          </div>
        </div>
        {p.has_direction && (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {(["Droite", "Gauche"] as const).map((d) => {
              const url = p.direction_images?.[d];
              return (
                <Field key={d} label={`Image — Angle à ${d.toLowerCase()}`} hint="Affichée quand le client choisit cette orientation">
                  <MediaUploader accept="image/*" value={url ? [{ url, type: "image" as const }] : []} onChange={(m: Media[]) => set("direction_images", { ...(p.direction_images ?? {}), [d]: m[m.length - 1]?.url })} label="Ajouter l'image" />
                </Field>
              );
            })}
          </div>
        )}
        <div className="mt-4"><Field label="Description"><Textarea rows={6} value={p.description} onChange={(e) => set("description", e.target.value)} /></Field></div>
      </Card>

      <Card title="Caractéristiques (tableau des spécifications)" actions={<Button size="sm" variant="outline" onClick={() => set("specs", [...(p.specs ?? []), { label: "", value: "" }])}><Plus className="h-4 w-4" /> Ligne</Button>}>
        <div className="space-y-2">
          {(p.specs ?? []).map((x, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-[200px_1fr_auto]">
              <Input placeholder="Ex. : Tissu" value={x.label} onChange={(e) => set("specs", p.specs.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
              <Input placeholder="Ex. : Velours anti-taches" value={x.value} onChange={(e) => set("specs", p.specs.map((y, j) => (j === i ? { ...y, value: e.target.value } : y)))} />
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => set("specs", p.specs.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          {!p.specs?.length && <p className="text-xs text-muted-foreground">Ajoutez des lignes comme : tissu, garnissage, confort, délai de livraison...</p>}
        </div>
      </Card>

      <Card title="Images et vidéos">
        <MediaUploader value={p.media} onChange={(m) => set("media", m)} />
      </Card>

      <Card title="Variantes" actions={<Button size="sm" variant="outline" onClick={() => setGroups([...p.variant_groups, { name: "Nouveau groupe", values: [] }])}><Plus className="h-4 w-4" /> Groupe</Button>}>
        <p className="mb-4 text-xs text-muted-foreground">Ex. : couleur, forme, tissu, taille. Chaque option peut avoir son prix, son image, sa taille et sa couleur. Si le prix est vide, le prix de base s'applique.</p>
        <div className="space-y-4">
          {p.variant_groups.map((g, gi) => (
            <div key={gi} className="rounded-xl border p-4">
              <div className="mb-3 flex items-center gap-2">
                <Input value={g.name} onChange={(e) => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, name: e.target.value } : x)))} className="max-w-xs font-bold" />
                <div className="flex gap-1">
                  {["Couleur", "Forme", "Tissu", "Taille"].map((n) => <button key={n} className="rounded bg-muted px-2 py-1 text-xs" onClick={() => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, name: n } : x)))}>{n}</button>)}
                </div>
                <Button size="icon" variant="ghost" className="ml-auto text-destructive" onClick={() => setGroups(p.variant_groups.filter((_, j) => j !== gi))}><Trash2 className="h-4 w-4" /></Button>
              </div>
              <div className="space-y-2">
                {g.values.map((v, vi) => {
                  const upd = (patch: any) => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, values: x.values.map((y, k) => (k === vi ? { ...y, ...patch } : y)) } : x)));
                  return (
                    <div key={vi} className="grid items-end gap-2 rounded-lg bg-muted/50 p-2 md:grid-cols-[64px_1fr_120px_120px_60px_auto]">
                      <VariantImage value={v.image} onChange={(image) => upd({ image })} />
                      <Field label="Nom"><Input value={v.label} onChange={(e) => upd({ label: e.target.value })} /></Field>
                      <Field label="Prix MAD"><Input type="number" value={v.price ?? ""} onChange={(e) => upd({ price: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
                      <Field label="Taille"><Input value={v.size ?? ""} onChange={(e) => upd({ size: e.target.value })} placeholder="200×90 cm" /></Field>
                      <Field label="Couleur"><input type="color" value={v.color ?? "#000000"} onChange={(e) => upd({ color: e.target.value })} className="h-10 w-full rounded border" /></Field>
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, values: x.values.filter((_, k) => k !== vi) } : x)))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  );
                })}
                <Button size="sm" variant="ghost" onClick={() => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, values: [...x.values, { label: "Option", price: null }] } : x)))}><Plus className="h-4 w-4" /> Ajouter une option</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Vue 3D et caméra">
        <div className="space-y-4">
          <Field label="Images 360° (images successives de tous les côtés, dans l'ordre)" hint="Le client fait glisser pour faire pivoter le produit">
            <MediaUploader accept="image/*" value={p.spin_images.map((url) => ({ url, type: "image" as const }))} onChange={(m: Media[]) => set("spin_images", m.map((x) => x.url))} label="Ajouter des images 360°" />
          </Field>
          <Field label="Fichier 3D (GLB / GLTF) — Optionnel" hint="Avec ce fichier, le client peut voir le produit chez lui en réalité augmentée sur son téléphone">
            <div className="flex gap-2">
              <Input dir="ltr" value={p.model_url ?? ""} onChange={(e) => set("model_url", e.target.value || null)} placeholder="https://.../sofa.glb" />
              <label className="inline-flex cursor-pointer items-center rounded-md border px-3 text-sm">
                Téléverser
                <input type="file" hidden accept=".glb,.gltf,.usdz,model/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const m = await uploadMedia(f); set("model_url", m.url); } catch (er: any) { toast.error(er.message); } }} />
              </label>
            </div>
          </Field>
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background/95 p-3 backdrop-blur md:pr-64">
        <div className="mx-auto flex max-w-5xl justify-end"><Button size="lg" onClick={save} disabled={busy}><Save className="h-4 w-4" /> {busy ? "Enregistrement..." : "Enregistrer le produit"}</Button></div>
      </div>
    </div>
  );
}

function VariantImage({ value, onChange }: { value?: string; onChange: (v?: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className="relative flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-lg border bg-card">
      {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-5 w-5 text-muted-foreground" />}
      {busy && <span className="absolute inset-0 bg-background/70" />}
      {value && <button type="button" onClick={(e) => { e.preventDefault(); onChange(undefined); }} className="absolute left-0 top-0 rounded-br bg-destructive px-1 text-[10px] text-destructive-foreground">×</button>}
      <input type="file" hidden accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; setBusy(true); try { onChange((await uploadMedia(f)).url); } catch (er: any) { toast.error(er.message); } setBusy(false); }} />
    </label>
  );
}
