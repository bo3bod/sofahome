import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Save, ArrowUp, ArrowDown, RotateCcw, Eye, EyeOff, ChevronDown } from "lucide-react";
import { db, useSettings, useInvalidate } from "@/lib/data";
import { Card } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSortable, Grip } from "@/components/admin/useSortable";
import { normalizeLayout, DEFAULT_LAYOUT, SECTION_LABELS, INFO_LABELS, type LayoutItem, type ProductLayout } from "@/lib/productLayout";

/** One page section: always-visible header row (order + visibility), own foldable settings inside. */
function Row({
  index,
  item,
  label,
  onToggleHidden,
  onMove,
  sort,
  children,
}: {
  index: number;
  item: LayoutItem;
  label: string;
  onToggleHidden: () => void;
  onMove: (d: number) => void;
  sort: { row: any; grip: any };
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { className: sc, ...rp } = sort.row;
  return (
    <li {...rp} className={`${sc} rounded-xl border bg-card ${item.hidden ? "opacity-50" : ""}`}>
      <div className="flex items-center gap-1.5 p-2">
        <Grip {...sort.grip} />
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-primary-foreground">{index + 1}</span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{label}</span>
        {children != null && (
          <Button size="icon" variant="ghost" onClick={() => setOpen((o) => !o)} aria-label={open ? "Replier" : "Déplier"}>
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "" : "-rotate-90"}`} />
          </Button>
        )}
        <Button size="icon" variant="ghost" onClick={onToggleHidden} aria-label={item.hidden ? "Afficher" : "Masquer"}>
          {item.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
        <Button size="icon" variant="ghost" onClick={() => onMove(-1)} aria-label="Monter"><ArrowUp className="h-4 w-4" /></Button>
        <Button size="icon" variant="ghost" onClick={() => onMove(1)} aria-label="Descendre"><ArrowDown className="h-4 w-4" /></Button>
      </div>
      {children != null && open && <div className="space-y-3 border-t p-3">{children}</div>}
    </li>
  );
}

function List({ items, labels, onChange }: { items: LayoutItem[]; labels: Record<string, string>; onChange: (v: LayoutItem[]) => void }) {
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= items.length) return; const n = [...items]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  const { rowProps, gripProps } = useSortable(items, onChange);
  return (
    <ol className="space-y-1.5">
      {items.map((it, i) => { const { className: sc, ...rp } = rowProps(i); return (
        <li key={it.key} {...rp} className={`${sc} flex items-center gap-2 rounded-lg border bg-card p-2 ${it.hidden ? "opacity-50" : ""}`}>
          <Grip {...gripProps(i)} />
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-primary-foreground">{i + 1}</span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{labels[it.key]}</span>
          <Button size="icon" variant="ghost" onClick={() => onChange(items.map((x, j) => (j === i ? { ...x, hidden: !x.hidden } : x)))} aria-label={it.hidden ? "Afficher" : "Masquer"}>{it.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
          <Button size="icon" variant="ghost" onClick={() => move(i, -1)} aria-label="Monter"><ArrowUp className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" onClick={() => move(i, 1)} aria-label="Descendre"><ArrowDown className="h-4 w-4" /></Button>
        </li>
      ); })}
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
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= l.sections.length) return;
    const n = [...l.sections];
    [n[i], n[j]] = [n[j], n[i]];
    setL({ ...l, sections: n });
  };
  const sections = useSortable(l.sections, (n) => setL({ ...l, sections: n }));
  return (
    <Card title="Disposition de la page produit" collapsible defaultOpen={false}>
      <p className="mb-3 text-xs text-muted-foreground">Chaque bloc garde ses propres réglages. Cliquez sur la flèche d'un bloc pour ouvrir ou replier ses réglages. Glissez un bloc avec la poignée ⋮⋮, ou cliquez dessus puis utilisez les flèches ↑ / ↓ du clavier.</p>
      <ol className="space-y-1.5">
        {l.sections.map((it, i) => (
          <Row
            key={it.key}
            index={i}
            item={it}
            label={SECTION_LABELS[it.key]}
            onToggleHidden={() => setL({ ...l, sections: l.sections.map((x, j) => (j === i ? { ...x, hidden: !x.hidden } : x)) })}
            onMove={(d) => move(i, d)}
            sort={{ row: sections.rowProps(i), grip: sections.gripProps(i) }}
          >
            {it.key === "info" && (
              <div>
                <div className="mb-2 text-xs font-bold text-muted-foreground">Ordre à l'intérieur de « Informations & achat »</div>
                <List items={l.info} labels={INFO_LABELS} onChange={(info) => setL({ ...l, info })} />
              </div>
            )}
            {it.key === "gallery" && (
              <div className="space-y-3">
                <label className="flex items-center justify-between gap-3 text-sm">Photos et informations côte à côte (sur ordinateur, quand elles se suivent)<Switch checked={l.side_by_side} onCheckedChange={(v) => setL({ ...l, side_by_side: v })} /></label>
                <label className="flex items-center justify-between gap-3 text-sm">Photos à droite<Switch checked={l.gallery_right} onCheckedChange={(v) => setL({ ...l, gallery_right: v })} /></label>
              </div>
            )}
          </Row>
        ))}
      </ol>
      <div className="mt-4 flex gap-2">
        <Button variant="ghost" onClick={() => setL(DEFAULT_LAYOUT)}><RotateCcw className="h-4 w-4" /> Par défaut</Button>
        <Button className="ml-auto" onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button>
      </div>
    </Card>
  );
}
