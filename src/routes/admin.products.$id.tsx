import { managerHead } from "@/lib/brand";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Save, ArrowLeft, ImagePlus, ChevronDown } from "lucide-react";
import { useSortable, Grip } from "@/components/admin/useSortable";
import { db, useProducts, useSettings, useInvalidate, slugify, uploadMedia, type Product, type Media, type Fabric } from "@/lib/data";
import type { VariantGroup, VariantValue } from "@/lib/pricing";
import { Card, Field, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FoamIcon, WoodFoamIcon, SpringIcon } from "@/components/site/Composition";
import { LayoutCard } from "@/components/admin/LayoutCard";

export const Route = createFileRoute("/admin/products/$id")({ head: () => managerHead("Édition de produit", "Modifiez les produits, médias et options SOFAHOME."), component: EditProduct });

const empty: Omit<Product, "id"> = {
  title: "", slug: "", description: "", price: 0, compare_price: null, media: [], spin_images: [], model_url: null,
  variant_groups: [], specs: [], has_direction: false, active: true, position: 0,
  fabrics: [], bundle_ids: [], related_ids: [], delivery_note: "", sku: null,
};

function EditProduct() {
  const { id } = Route.useParams();
  const isNew = id === "new";
  const { data: products } = useProducts();
  const { data: settingsRow } = useSettings();
  const allCats = Array.from(new Set([...(((settingsRow as any)?.categories ?? []) as string[]), ...(products ?? []).map((x: any) => (x.category ?? "").trim())].filter(Boolean))) as string[];
  const [p, setP] = useState<Omit<Product, "id">>(empty);
  const [specBulk, setSpecBulk] = useState("");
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

      <Card title="Informations principales" collapsible>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Titre"><Input value={p.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="Lien (slug)" hint="Généré automatiquement si laissé vide"><Input dir="ltr" value={p.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
          <Field label="Prix (MAD)"><Input type="number" value={p.price} onChange={(e) => set("price", e.target.value as any)} /></Field>
          <Field label="Prix avant remise (MAD)"><Input type="number" value={p.compare_price ?? ""} onChange={(e) => set("compare_price", (e.target.value || null) as any)} /></Field>
          <Field label="Ordre"><Input type="number" value={p.position} onChange={(e) => set("position", Number(e.target.value))} /></Field>
          <Field label="Catégorie" hint="Les catégories se créent dans la page Catégories"><select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={(p as any).category ?? ""} onChange={(e) => set("category" as any, e.target.value as any)}><option value="">— Sans catégorie —</option>{Array.from(new Set([...allCats, ((p as any).category ?? "").trim()].filter(Boolean))).map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
          <Field label="Référence (Réf)" hint="Affichée sous le titre"><Input value={p.sku ?? ""} onChange={(e) => set("sku", e.target.value || null)} /></Field>
          <Field label="Délai de livraison" hint="Ex. : Livraison prévue sous 7 à 10 jours après la commande."><Input value={p.delivery_note ?? ""} onChange={(e) => set("delivery_note", e.target.value)} /></Field>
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

      <Card title="Composition (icônes affichées sur la page du produit)" collapsible defaultOpen={false}>
        {(() => {
          const c = p.composition ?? {};
          const setC = (patch: Partial<NonNullable<Product["composition"]>>) => set("composition", { ...c, ...patch });
          const opt = (on: boolean, onClick: () => void, icon: React.ReactNode, label: string) => (
            <button key={label} type="button" onClick={onClick} className={`flex w-32 flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-xs font-semibold transition ${on ? "border-brand bg-brand/5" : "border-border"}`}>
              <span className="text-brand">{icon}</span>{label}
              <span className={`mt-1 h-4 w-4 rounded border-2 ${on ? "border-brand bg-brand" : "border-muted-foreground"}`} />
            </button>
          );
          return (
            <div className="space-y-4">
              <div>
                <div className="mb-2 text-sm font-medium">Rembourrage</div>
                <div className="flex flex-wrap gap-3">
                  {opt(c.filling === "foam", () => setC({ filling: c.filling === "foam" ? null : "foam" }), <FoamIcon />, "100% mousse")}
                  {opt(c.filling === "wood_foam", () => setC({ filling: c.filling === "wood_foam" ? null : "wood_foam" }), <WoodFoamIcon />, "Bois & mousse")}
                </div>
              </div>
              <div>
                <div className="mb-2 text-sm font-medium">Ressorts</div>
                <div className="flex flex-wrap gap-3">
                  {opt(c.springs === true, () => setC({ springs: c.springs === true ? null : true }), <SpringIcon />, "Avec ressorts")}
                  {opt(c.springs === false, () => setC({ springs: c.springs === false ? null : false }), <SpringIcon off />, "Sans ressorts")}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Cliquez à nouveau sur une case cochée pour la décocher (rien ne s'affichera).</p>
            </div>
          );
        })()}
      </Card>

      <Card title="Caractéristiques (tableau des spécifications)" collapsible defaultOpen={false} actions={<Button size="sm" variant="outline" onClick={() => set("specs", [...(p.specs ?? []), { label: "", value: "" }])}><Plus className="h-4 w-4" /> Ligne</Button>}>
        <div className="space-y-2">
          <div className="rounded-lg border bg-muted/40 p-3">
            <p className="mb-2 text-xs font-medium">Coller tout d'un coup : chaque ligne du texte = une ligne du tableau. Format « Tissu - Velours anti-taches » ; une ligne sans « - » devient une phrase complète.</p>
            <Textarea
              rows={5}
              placeholder={"Tissu - Velours anti-taches\nGarnissage - Mousse haute densité\nStructure - Bois de hêtre massif"}
              value={specBulk}
              onChange={(e) => setSpecBulk(e.target.value)}
            />
            <Button
              size="sm"
              className="mt-2"
              onClick={() => {
                const lines = specBulk.split(/\n+/).map((s) => s.trim()).filter(Boolean);
                if (!lines.length) return;
                const rows = lines.map((l) => {
                  const idx = l.indexOf("-");
                  return idx > 0 ? { label: l.slice(0, idx).trim(), value: l.slice(idx + 1).trim() } : { label: "", value: l };
                });
                set("specs", [...(p.specs ?? []), ...rows]);
                setSpecBulk("");
                toast.success(`${rows.length} ligne(s) ajoutée(s) au tableau`);
              }}
            >
              Ajouter ces lignes
            </Button>
          </div>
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

      <Card title="Dimensions (mesures sur l'image du produit)" collapsible defaultOpen={false} actions={<Button size="sm" variant="outline" onClick={() => set("dimensions", [...(p.dimensions ?? []), { label: "", value: "" }])}><Plus className="h-4 w-4" /> Ligne</Button>}>
        <div className="space-y-2">
          {(p.dimensions ?? []).map((x, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
              <Input placeholder="Ex. : Longueur totale" value={x.label} onChange={(e) => set("dimensions", p.dimensions!.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
              <Input placeholder="Ex. : 220 cm" value={x.value} onChange={(e) => set("dimensions", p.dimensions!.map((y, j) => (j === i ? { ...y, value: e.target.value } : y)))} />
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => set("dimensions", p.dimensions!.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          {!p.dimensions?.length && <p className="text-xs text-muted-foreground">Ajoutez les mesures à afficher (ex. : Longueur totale, Largeur, Hauteur d'assise...). Une icône de mètre apparaît sur l'image du produit ; le client appuie dessus pour voir ces mesures.</p>}
        </div>
      </Card>

      <Card title="Images et vidéos" collapsible defaultOpen={false}>
        <MediaUploader value={p.media} onChange={(m) => set("media", m)} models3d />
      </Card>

      <Card title="Image des dimensions" collapsible>
        <Field label="Illustration du produit et de ses mesures" hint="Affichée sous la ligne Quantité / Ajouter au panier. Choisissez une image correspondant à ce produit, puis enregistrez.">
          <MediaUploader accept="image/*" multiple={false} label={p.dimensions_image_url ? "Remplacer l’image des dimensions" : "Ajouter l’image des dimensions"} value={p.dimensions_image_url ? [{ url: p.dimensions_image_url, type: "image" }] : []} onChange={(images) => { const image = images.find((item) => item.type === "image"); set("dimensions_image_url", image?.url ?? null); }} />
        </Field>
      </Card>

      <FabricsEditor value={p.fabrics ?? []} onChange={(f) => set("fabrics", f)} extra={<div className="mt-6 border-t pt-4">
        <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-sm font-bold">Autres options (forme, taille…)</h3><div className="flex flex-wrap gap-2">{!p.variant_groups.some((g) => g.name === "Nombre de pièces") && <Button size="sm" variant="outline" onClick={() => setGroups([...p.variant_groups, { name: "Nombre de pièces", values: [{ label: "1 pièce", price: null }, { label: "2 pièces", price: null }, { label: "3 pièces", price: null }] }])}><Plus className="h-4 w-4" /> Nombre de pièces</Button>}<Button size="sm" variant="outline" onClick={() => setGroups([...p.variant_groups, { name: "Nouveau groupe", values: [] }])}><Plus className="h-4 w-4" /> Groupe</Button></div></div>
        <p className="mb-4 text-xs text-muted-foreground">Ex. : couleur, forme, tissu, taille. Chaque option peut avoir son prix, son image, sa taille et sa couleur. Si le prix est vide, le prix de base s'applique.</p>
        <div className="space-y-4">
          {p.variant_groups.map((g, gi) => (
            <div key={gi} className="rounded-xl border p-4">
              <div className="mb-3 flex items-center gap-2">
                <Input value={g.name} onChange={(e) => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, name: e.target.value } : x)))} className="max-w-xs font-bold" />
                <div className="flex gap-1">
                  {["Couleur", "Forme", "Tissu", "Taille", "Nombre de pièces"].map((n) => <button key={n} className="rounded bg-muted px-2 py-1 text-xs" onClick={() => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, name: n } : x)))}>{n}</button>)}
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
      </div>} />

      <Card title="Liste des produits (composition de l'ensemble)" collapsible defaultOpen={false}>
        <p className="mb-3 text-xs text-muted-foreground">Pour un ensemble (ex. canapé d'angle modulable) : choisissez les éléments qui le composent, dans l'ordre. Ils s'affichent numérotés sur la page du produit.</p>
        <ProductPicker all={(products ?? []).filter((x) => x.id !== id)} value={p.bundle_ids ?? []} onChange={(v) => set("bundle_ids", v)} ordered />
      </Card>

      <Card title="Produits affichés en dessous (« Vous aimerez aussi »)" collapsible defaultOpen={false}>
        <p className="mb-3 text-xs text-muted-foreground">Choisissez les produits qui apparaîtront sous ce produit.</p>
        <ProductPicker all={(products ?? []).filter((x) => x.id !== id)} value={p.related_ids ?? []} onChange={(v) => set("related_ids", v)} />
      </Card>

      <Card title="Vue 3D et caméra" collapsible defaultOpen={false}>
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

      <LayoutCard />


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

function ProductPicker({ all, value, onChange, ordered }: { all: Product[]; value: string[]; onChange: (v: string[]) => void; ordered?: boolean }) {
  const [q, setQ] = useState("");
  const chosen = value.map((v) => all.find((x) => x.id === v)).filter(Boolean) as Product[];
  const rest = all.filter((x) => !value.includes(x.id) && x.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-3">
      {chosen.length > 0 && (
        <div className="space-y-1.5">
          {chosen.map((x, i) => (
            <div key={x.id} className="flex items-center gap-2 rounded-lg border bg-muted/40 p-2 text-sm">
              {ordered && <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-foreground text-xs font-bold">{i + 1}</span>}
              {(x.media.find((m) => m.type === "image") ?? x.media[0]) && <img src={(x.media.find((m) => m.type === "image") ?? x.media[0])!.url} alt="" className="h-9 w-9 rounded object-cover" />}
              <span className="min-w-0 flex-1 truncate font-medium">{x.title}</span>
              {ordered && <Button size="icon" variant="ghost" disabled={i === 0} onClick={() => { const n = [...value]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }}><ArrowLeft className="h-4 w-4 rotate-90" /></Button>}
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => onChange(value.filter((v) => v !== x.id))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      )}
      <Input placeholder="Rechercher un produit à ajouter..." value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
        {rest.map((x) => (
          <button key={x.id} type="button" onClick={() => onChange([...value, x.id])} className="flex items-center gap-2 rounded-lg border p-2 text-left text-sm hover:border-brand">
            <Plus className="h-4 w-4 shrink-0 text-brand" />
            {(x.media.find((m) => m.type === "image") ?? x.media[0]) && <img src={(x.media.find((m) => m.type === "image") ?? x.media[0])!.url} alt="" className="h-8 w-8 rounded object-cover" />}
            <span className="min-w-0 truncate">{x.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FabricColors({ f, onColors }: { f: Fabric; onColors: (c: Fabric["colors"]) => void }) {
  const { rowProps, gripProps } = useSortable(f.colors, onColors);
  return (
    <div className="space-y-3">
      {f.colors.map((c, ci) => {
        const uc = (patch: any) => onColors(f.colors.map((x, k) => (k === ci ? { ...x, ...patch } : x)));
        const { className: sc, ...rp } = rowProps(ci);
        return (
          <div key={ci} {...rp} className={`${sc} space-y-2 rounded-lg border border-transparent bg-muted/50 p-3`}>
            <div className="flex flex-wrap items-end gap-2">
              <Grip {...gripProps(ci)} />
              <div><div className="mb-1 text-xs">Pastille</div><VariantImage value={c.swatch} onChange={(swatch) => uc({ swatch })} /></div>
              <div className="min-w-32 flex-1"><Field label="Nom de la couleur"><Input value={c.label} onChange={(e) => uc({ label: e.target.value })} /></Field></div>
              <Field label="Couleur"><input type="color" value={c.color ?? "#cccccc"} onChange={(e) => uc({ color: e.target.value })} className="h-10 w-16 rounded border" /></Field>
              <label className="flex h-10 cursor-pointer items-center gap-2 rounded border bg-background px-3 text-xs font-medium"><input type="checkbox" checked={!!c.unavailable} onChange={(e) => uc({ unavailable: e.target.checked })} className="h-4 w-4 accent-[var(--brand)]" />Non disponible</label>
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => onColors(f.colors.filter((_, k) => k !== ci))}><Trash2 className="h-4 w-4" /></Button>
            </div>
            <MediaUploader value={c.images.map((url) => ({ url, type: (/\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url) ? "video" : "image") as "video" | "image" }))} onChange={(m: Media[]) => uc({ images: m.map((x) => x.url) })} label="Photos et vidéos de cette couleur" />
            <Field label="Image dans l’emplacement vidéo">
              <MediaUploader accept="image/*" multiple={false} value={c.banner_image_url ? [{ url: c.banner_image_url, type: "image" }] : []} onChange={(m) => uc({ banner_image_url: m.find((x) => x.type === "image")?.url ?? null })} label={c.banner_image_url ? "Remplacer l’image" : "Ajouter une image"} />
            </Field>
            <ColorPieces value={c.piece_options} onChange={(piece_options) => uc({ piece_options })} />
          </div>
        );
      })}
      <Button size="sm" variant="ghost" onClick={() => onColors([...f.colors, { label: "Couleur", images: [] }])}><Plus className="h-4 w-4" /> Ajouter une couleur</Button>
    </div>
  );
}

function FabricGroup({ f, sort, onName, onColors, onDelete }: { f: Fabric; sort: { row: any; grip: any }; onName: (n: string) => void; onColors: (c: Fabric["colors"]) => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const { className: sc, ...rp } = sort.row;
  return (
    <div {...rp} className={`${sc} rounded-xl border bg-card p-3`}>
      <div className="flex items-center gap-2">
        <Grip {...sort.grip} />
        <Button size="icon" variant="ghost" onClick={() => setOpen((o) => !o)} aria-label={open ? "Replier" : "Déplier"}>
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "" : "-rotate-90"}`} />
        </Button>
        <Input value={f.name} onChange={(e) => onName(e.target.value)} className="max-w-xs font-bold uppercase" />
        <span className="hidden text-xs text-muted-foreground sm:inline">{f.colors.length} couleur(s)</span>
        <Button size="icon" variant="ghost" className="ml-auto text-destructive" onClick={onDelete}><Trash2 className="h-4 w-4" /></Button>
      </div>
      {open && <div className="mt-3"><FabricColors f={f} onColors={onColors} /></div>}
    </div>
  );
}

function ColorPieces({ value, onChange }: { value: VariantValue[] | undefined; onChange: (values: VariantValue[] | undefined) => void }) {
  return <div className="min-w-0 space-y-3 border-t pt-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="text-sm font-bold">Nombre de pièces — cette couleur</h4>
      {value === undefined ? <Button size="sm" variant="outline" onClick={() => onChange([1, 2, 3].map((n) => ({ label: `${n} pièce${n > 1 ? "s" : ""}`, price: null })))}><Plus /> Nombre de pièces</Button> : <Button size="sm" variant="ghost" onClick={() => onChange(undefined)}>Utiliser les options du produit</Button>}
    </div>
    {value?.map((v, i) => {
      const update = (patch: Partial<VariantValue>) => onChange(value.map((x, j) => j === i ? { ...x, ...patch } : x));
      return <div key={i} className="grid min-w-0 items-end gap-2 sm:grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <VariantImage value={v.image} onChange={(image) => { if (image) update({ image }); else { const { image: removed, ...rest } = v; onChange(value.map((x, j) => j === i ? rest : x)); } }} />
        <Field label="Nombre de pièces"><Input value={v.label} onChange={(e) => update({ label: e.target.value })} /></Field>
        <Field label="Prix MAD"><Input type="number" value={v.price ?? ""} onChange={(e) => update({ price: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
        <Field label="Taille"><Input value={v.size ?? ""} onChange={(e) => update({ size: e.target.value })} placeholder="200×90 cm" /></Field>
        <Button size="icon" variant="ghost" aria-label={`Supprimer ${v.label}`} className="text-destructive" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 /></Button>
      </div>;
    })}
    {value !== undefined && <Button size="sm" variant="outline" onClick={() => onChange([...value, { label: `${value.length + 1} pièces`, price: null }])}><Plus /> Ajouter une option</Button>}
  </div>;
}

function FabricsEditor({ value, onChange, extra }: { value: Fabric[]; onChange: (f: Fabric[]) => void; extra?: React.ReactNode }) {
  const upd = (i: number, patch: Partial<Fabric>) => onChange(value.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const { rowProps, gripProps } = useSortable(value, onChange);
  return (
    <Card title="Variantes, tissus et couleurs" collapsible defaultOpen={false} actions={<Button size="sm" variant="outline" onClick={() => onChange([...value, { name: "Nouveau tissu", colors: [] }])}><Plus className="h-4 w-4" /> Groupe de tissu</Button>}>
      <p className="mb-4 text-xs text-muted-foreground">Ex. : Bouclette, Toile, Velours côtelé. Chaque groupe a ses couleurs (pastille ronde) et chaque couleur ses propres photos, qui s'affichent quand le client la choisit.</p>
      <p className="mb-3 text-xs text-muted-foreground">Glissez un groupe ou une couleur avec la poignée ⋮⋮, ou cliquez dessus puis utilisez les flèches ↑ / ↓ du clavier.</p>
      <div className="space-y-3">
        {value.map((f, i) => (
          <FabricGroup key={i} f={f} sort={{ row: rowProps(i), grip: gripProps(i) }} onName={(name) => upd(i, { name })} onColors={(colors) => upd(i, { colors })} onDelete={() => onChange(value.filter((_, j) => j !== i))} />
        ))}
      </div>
      {extra}
    </Card>
  );
}
