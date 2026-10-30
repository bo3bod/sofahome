import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, ArrowUp, ArrowDown, RotateCcw, Eye, EyeOff } from "lucide-react";
import { db, useSettings, useInvalidate } from "@/lib/data";
import { Card } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { normalizeLayout, DEFAULT_LAYOUT, SECTION_LABELS, INFO_LABELS, type LayoutItem, type ProductLayout } from "@/lib/productLayout";

function List({ items, labels, onChange }: { items: LayoutItem[]; labels: Record<string, string>; onChange: (v: LayoutItem[]) => void }) {
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= items.length) return; const n = [...items]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <ol className="space-y-1.5">
      {items.map((it, i) => (
        <li key={it.key} className={`flex items-center gap-2 rounded-lg border p-2 ${it.hidden ? "opacity-50" : ""}`}>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-primary-foreground">{i + 1}</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{labels[it.key]}</span>
          <Button size="icon" variant="ghost" onClick={() => onChange(items.map((x, j) => (j === i ? { ...x, hidden: !x.hidden } : x)))} aria-label={it.hidden ? "Afficher" : "Masquer"}>{it.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
          <Button size="icon" variant="ghost" onClick={() => move(i, -1)} aria-label="Monter"><ArrowUp className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => move(i, 1)} aria-label="Descendre"><ArrowDown className="h-4 w-4" /></Button>
        </li>
      ))}
    </ol>
  );
}

export function LayoutCard() {
  const { data: s } = useSettings();
  const inv = useInvalidate();
  const [l, setL] = useState<ProductLayout>(DEFAULT_LAYOUT);
  useEffect(() => { if (s) setL(normalizeLayout(s.product_layout)); }, [s]);
  const save = async () => {
    const { error } = await db.from("settings").update({ product_layout: l } as any).eq("id", 1);
    if (error) return toast.error(error.message);
    toast.success("Disposition enregistrée"); inv("settings");
  };
  return (
    <Card title="Disposition de la page produit">
      <div className="space-y-5">
        <div>
          <div className="mb-2 text-sm font-bold">Ordre des sections (de haut en bas)</div>
          <List items={l.sections} labels={SECTION_LABELS} onChange={(sections) => setL({ ...l, sections })} />
        </div>
        <label className="flex items-center justify-between gap-3 text-sm">Photos et informations côte à côte (sur ordinateur, quand elles se suivent)<Switch checked={l.side_by_side} onCheckedChange={(v) => setL({ ...l, side_by_side: v })} /></label>
        <label className="flex items-center justify-between gap-3 text-sm">Photos à droite<Switch checked={l.gallery_right} onCheckedChange={(v) => setL({ ...l, gallery_right: v })} /></label>
        <div>
          <div className="mb-2 text-sm font-bold">Ordre à l'intérieur de « Informations & achat »</div>
          <List items={l.info} labels={INFO_LABELS} onChange={(info) => setL({ ...l, info })} />
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => setL(DEFAULT_LAYOUT)}><RotateCcw className="h-4 w-4" /> Par défaut</Button>
          <Button className="ml-auto" onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button>
        </div>
      </div>
    </Card>
  );
}
