import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Save, ArrowUp, ArrowDown, RotateCcw } from "lucide-react";
import { db, useSettings, useInvalidate } from "@/lib/data";
import { Card, Field } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TRUST_ICONS, DEFAULT_TRUST, DEFAULT_TRUST_TITLE, type TrustItem } from "@/components/site/TrustBadges";

export function TrustCard() {
  const { data: s } = useSettings();
  const inv = useInvalidate();
  const [title, setTitle] = useState(DEFAULT_TRUST_TITLE);
  const [items, setItems] = useState<TrustItem[]>(DEFAULT_TRUST);
  useEffect(() => { if (s) { setTitle(s.trust_title ?? DEFAULT_TRUST_TITLE); setItems(s.trust_items ?? DEFAULT_TRUST); } }, [s]);
  const upd = (i: number, p: Partial<TrustItem>) => setItems(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= items.length) return; const n = [...items]; [n[i], n[j]] = [n[j], n[i]]; setItems(n); };
  const save = async () => {
    const { error } = await db.from("settings").update({ trust_title: title, trust_items: items } as any).eq("id", 1);
    if (error) return toast.error(error.message);
    toast.success("Avantages enregistrés"); inv("settings");
  };
  return (
    <Card title="Avantages sous chaque produit (« Pourquoi choisir »)">
      <div className="space-y-3">
        <Field label="Titre de la section" hint="{nom} est remplacé par le nom de la boutique. Laissez vide pour masquer le titre."><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        {items.map((it, i) => {
          const Icon = TRUST_ICONS[it.icon];
          return (
            <div key={i} className="space-y-2 rounded-lg border p-3">
              <div className="flex flex-wrap items-center gap-1">
                {Object.entries(TRUST_ICONS).map(([k, I]) => (
                  <button key={k} type="button" onClick={() => upd(i, { icon: k })} className={`rounded-md border p-1.5 ${it.icon === k ? "border-brand bg-accent text-brand" : "text-muted-foreground hover:bg-muted"}`} aria-label={k}><I className="h-4 w-4" strokeWidth={1.6} /></button>
                ))}
                <div className="ml-auto flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => move(i, -1)} aria-label="Monter"><ArrowUp className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => move(i, 1)} aria-label="Descendre"><ArrowDown className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {Icon && <Icon className="h-6 w-6 shrink-0 text-brand" strokeWidth={1.5} />}
                <Input placeholder="Titre" value={it.title} onChange={(e) => upd(i, { title: e.target.value })} />
              </div>
              <Input placeholder="Texte (optionnel)" value={it.text} onChange={(e) => upd(i, { text: e.target.value })} />
            </div>
          );
        })}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setItems([...items, { icon: "star", title: "Nouvel avantage", text: "" }])}><Plus className="h-4 w-4" /> Ajouter un avantage</Button>
          <Button variant="ghost" onClick={() => { setItems(DEFAULT_TRUST); setTitle(DEFAULT_TRUST_TITLE); }}><RotateCcw className="h-4 w-4" /> Par défaut</Button>
          <Button className="ml-auto" onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button>
        </div>
      </div>
    </Card>
  );
}
