import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { FEATURE_ICON_KEYS, featureIconLabel } from "@/components/site/FeatureIcons";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowUp, ArrowDown, Trash2, Save, Images, Package, MousePointerClick, Type, Plus, BadgeCheck, Sparkles, Tags, Star, Instagram } from "lucide-react";
import { db, useSections, useSliders, useProducts, useInvalidate, type Section, type CustomButton } from "@/lib/data";
import { Card, Field, BulkButtonColors, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { instagramPostUrl } from "@/lib/instagram";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/home")({ head: () => managerHead("Design de la page d’accueil", "Personnalisez la page d’accueil SOFAHOME."), component: HomeBuilder });

const TYPES = [
  { type: "slider", label: "Slider", icon: Images, config: { slider_id: "" } },
  { type: "products", label: "Produits", icon: Package, config: { title: "Nos produits", columns: 3, product_ids: [] } },
  { type: "buttons", label: "Boutons", icon: MousePointerClick, config: { align: "center", buttons: [{ text: "Acheter maintenant", link: "#products", bg: "#d90429", fg: "#ffffff" }] } },
  { type: "text", label: "Texte", icon: Type, config: { title: "Titre", body: "" } },
  { type: "features", label: "Avantages", icon: BadgeCheck, config: { items: [{ icon: "durable", title: "Haute qualité", text: "Matériaux durables" }, { icon: "delivery", title: "Livraison dans toutes les villes", text: "" }, { icon: "custom", title: "Paiement à la livraison", text: "" }, { icon: "support", title: "Service client", text: "" }] } },
  { type: "categories", label: "Catégories", icon: Tags, config: { title: "Nos catégories", categories: [] } },
  { type: "reviews", label: "Avis clients", icon: Star, config: { title: "Avis de nos clients" } },
  { type: "instagram", label: "Instagram", icon: Instagram, config: { title: "Suivez-nous sur Instagram", posts: [] } },
  { type: "promo", label: "Bannière promotionnelle", icon: Sparkles, config: { title: "Essayez le canapé chez vous avant de l'acheter", body: "", image: "", button_text: "Découvrir", button_link: "#products" } },
] as const;

function HomeBuilder() {
  const { data: remote } = useSections();
  const [list, setList] = useState<Section[]>([]);
  const inv = useInvalidate();
  useEffect(() => { if (remote) setList(remote); }, [remote]);

  const add = async (t: (typeof TYPES)[number]) => {
    const { error } = await db.from("home_sections").insert({ type: t.type, config: t.config, position: (list.at(-1)?.position ?? 0) + 1 });
    if (error) return toast.error(error.message);
    inv("sections");
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const n = [...list];
    [n[i], n[j]] = [n[j], n[i]];
    setList(n.map((s, k) => ({ ...s, position: k + 1 })));
  };
  const saveAll = async () => {
    for (const s of list) {
      const { error } = await db.from("home_sections").update({ position: s.position, active: s.active, config: s.config }).eq("id", s.id);
      if (error) return toast.error(error.message);
    }
    toast.success("Page d'accueil enregistrée");
    inv("sections");
  };
  const del = async (id: string) => {
    if (!confirm("Supprimer cette section ?")) return;
    await db.from("home_sections").delete().eq("id", id);
    inv("sections");
  };
  const upd = (id: string, patch: Partial<Section>) => setList(list.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Design de la page d'accueil</h1>
        <Button onClick={saveAll}><Save className="h-4 w-4" /> Enregistrer l'ordre et les modifications</Button>
      </div>
      <Card title="Ajouter une section">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
          {TYPES.map((t) => (
            <Button variant="outline" key={t.type} onClick={() => add(t)} className="h-auto min-w-0 flex-col gap-2 whitespace-normal rounded-lg border-2 border-dashed p-4 transition hover:border-primary hover:bg-accent">
              <t.icon className="h-6 w-6 text-primary" /><span className="text-sm font-semibold"><Plus className="inline h-3 w-3" /> {t.label}</span>
            </Button>
          ))}
        </div>
      </Card>
      {list.map((s, i) => (
        <Card
          key={s.id}
          title={`${i + 1}. ${TYPES.find((t) => t.type === s.type)?.label}`}
          actions={
            <div className="flex items-center gap-1">
              <label className="ml-2 flex items-center gap-2 text-xs"><Switch checked={s.active} onCheckedChange={(v) => upd(s.id, { active: v })} /> Visible</label>
              <Button size="icon" variant="ghost" onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(s.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          }
        >
          <SectionConfig s={s} onChange={(config) => upd(s.id, { config })} />
        </Card>
      ))}
    </div>
  );
}

function SectionConfig({ s, onChange }: { s: Section; onChange: (c: any) => void }) {
  const { data: sliders = [] } = useSliders();
  const { data: products = [] } = useProducts();
  const c = s.config ?? {};
  if (s.type === "instagram") return <InstagramConfig c={c} onChange={onChange} />;
  if (s.type === "reviews") return <Field label="Titre"><Input value={c.title ?? ""} onChange={(e) => onChange({ ...c, title: e.target.value })} /></Field>;
  if (s.type === "slider")
    return (
      <Field label="Choisir le slider">
        <Select value={c.slider_id || undefined} onValueChange={(v) => onChange({ ...c, slider_id: v })}>
          <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
          <SelectContent>{sliders.map((x) => <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>)}</SelectContent>
        </Select>
      </Field>
    );
  if (s.type === "products") {
    const ids: string[] = c.product_ids ?? [];
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Titre"><Input value={c.title ?? ""} onChange={(e) => onChange({ ...c, title: e.target.value })} /></Field>
          <Field label="Nombre de colonnes (ordinateur)"><Input type="number" min={1} max={6} value={c.columns ?? 3} onChange={(e) => onChange({ ...c, columns: Number(e.target.value) })} /></Field>
        </div>
        <Field label="Produits affichés" hint="Si rien n'est sélectionné, tous les produits sont affichés">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <label key={p.id} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                <Checkbox checked={ids.includes(p.id)} onCheckedChange={(v) => onChange({ ...c, product_ids: v ? [...ids, p.id] : ids.filter((x) => x !== p.id) })} />
                {p.media[0]?.type === "image" && <img src={p.media[0].url} alt="" className="h-8 w-8 rounded object-cover" />}
                {p.title}
              </label>
            ))}
          </div>
        </Field>
      </div>
    );
  }
  if (s.type === "buttons") {
    const btns: CustomButton[] = c.buttons ?? [];
    const set = (b: CustomButton[]) => onChange({ ...c, buttons: b });
    return (
      <div className="space-y-4">
        <Field label="Alignement">
          <Select value={c.align ?? "center"} onValueChange={(v) => onChange({ ...c, align: v })}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="start">Droite</SelectItem><SelectItem value="center">Centre</SelectItem><SelectItem value="end">Gauche</SelectItem></SelectContent>
          </Select>
        </Field>
        <div className="space-y-2">
          {btns.map((b, i) => (
            <div key={i} className="flex gap-2">
              <Input placeholder="Texte du bouton" value={b.text} onChange={(e) => set(btns.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
              <Input placeholder="Lien" dir="ltr" value={b.link} onChange={(e) => set(btns.map((x, j) => (j === i ? { ...x, link: e.target.value } : x)))} />
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => set(btns.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          <Button size="sm" variant="outline" onClick={() => set([...btns, { text: "Nouveau bouton", link: "/", bg: "#0a0a0a", fg: "#ffffff" }])}><Plus className="h-4 w-4" /> Bouton</Button>
        </div>
        {btns.length > 0 && <BulkButtonColors items={btns} onChange={set} renderLabel={(b) => b.text} />}
      </div>
    );
  }
  if (s.type === "features") {
    const items: { icon: string; title: string; text: string }[] = c.items ?? [];
    const set = (it: typeof items) => onChange({ ...c, items: it });
    return (
      <div className="space-y-2">
        {items.map((f, i) => (
          <div key={i} className="grid gap-2 md:grid-cols-[70px_1fr_1fr_auto]">
            <select className="h-9 rounded-md border bg-background px-1 text-xs" value={f.icon} onChange={(e) => set(items.map((x, j) => (j === i ? { ...x, icon: e.target.value } : x)))}>
              {!FEATURE_ICON_KEYS.includes(f.icon) && <option value={f.icon}>{f.icon}</option>}
              {FEATURE_ICON_KEYS.map((k) => <option key={k} value={k}>{featureIconLabel(k)}</option>)}
            </select>
            <Input placeholder="Titre" value={f.title} onChange={(e) => set(items.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <Input placeholder="Texte" value={f.text} onChange={(e) => set(items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
            <Button size="icon" variant="ghost" className="text-destructive" onClick={() => set(items.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
        <Button size="sm" variant="outline" onClick={() => set([...items, { icon: "⭐", title: "", text: "" }])}><Plus className="h-4 w-4" /> Avantage</Button>
      </div>
    );
  }
  if (s.type === "categories") {
    const all = Array.from(new Set(products.filter((p) => p.active).map((p: any) => (p.category ?? "").trim()).filter(Boolean))) as string[];
    const sel: string[] = c.categories ?? [];
    return (
      <div className="space-y-3">
        <Field label="Titre"><Input value={c.title ?? ""} onChange={(e) => onChange({ ...c, title: e.target.value })} /></Field>
        <div className="text-xs text-muted-foreground">Choisissez les catégories à afficher (aucune = toutes).</div>
        <div className="flex flex-wrap gap-3">
          {all.map((k) => (
            <label key={k} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
              <Checkbox checked={sel.includes(k)} onCheckedChange={(v) => onChange({ ...c, categories: v ? [...sel, k] : sel.filter((x) => x !== k) })} /> {k}
            </label>
          ))}
          {!all.length && <span className="text-sm text-muted-foreground">Ajoutez d'abord des catégories aux produits.</span>}
        </div>
      </div>
    );
  }
  if (s.type === "promo") {
    return (
      <div className="space-y-3">
        <Field label="Titre"><Input value={c.title ?? ""} onChange={(e) => onChange({ ...c, title: e.target.value })} /></Field>
        <Field label="Texte"><Textarea value={c.body ?? ""} onChange={(e) => onChange({ ...c, body: e.target.value })} /></Field>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Texte du bouton"><Input value={c.button_text ?? ""} onChange={(e) => onChange({ ...c, button_text: e.target.value })} /></Field>
          <Field label="Lien du bouton"><Input dir="ltr" value={c.button_link ?? ""} onChange={(e) => onChange({ ...c, button_link: e.target.value })} /></Field>
        </div>
        <Field label="Image"><MediaUploader accept="image/*" multiple={false} value={c.image ? [{ url: c.image, type: "image" }] : []} onChange={(m) => onChange({ ...c, image: m[0]?.url ?? "" })} label="Téléverser une image" /></Field>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <Field label="Titre"><Input value={c.title ?? ""} onChange={(e) => onChange({ ...c, title: e.target.value })} /></Field>
      <Field label="Texte"><Textarea rows={4} value={c.body ?? ""} onChange={(e) => onChange({ ...c, body: e.target.value })} /></Field>
    </div>
  );
}

function InstagramConfig({ c, onChange }: { c: any; onChange: (c: any) => void }) {
  const [text, setText] = useState(((c.posts ?? []) as string[]).join("\n"));
  const lines = text.split(/\s+/).filter(Boolean);
  const bad = lines.filter((l) => !instagramPostUrl(l));
  return (
    <div className="space-y-3">
      <Field label="Titre"><Input value={c.title ?? ""} onChange={(e) => onChange({ ...c, title: e.target.value })} /></Field>
      <Field label="Liens des publications / reels Instagram (un par ligne)" hint="Copiez le lien d'une photo ou vidéo Instagram (Partager → Copier le lien). Les photos et vidéos s'affichent directement sur le site.">
        <Textarea dir="ltr" rows={5} value={text} placeholder="https://www.instagram.com/p/XXXX/" onChange={(e) => { const v = e.target.value; setText(v); onChange({ ...c, posts: v.split(/\s+/).map(instagramPostUrl).filter(Boolean) }); }} />
      </Field>
      {bad.length > 0 && <p className="text-xs text-destructive">Lien non reconnu : {bad.join(", ")}</p>}
    </div>
  );
}
