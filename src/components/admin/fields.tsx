import { useRef, useState, type ReactNode } from "react";
import { Upload, X, ArrowRight, ArrowLeft, Loader2, Link2, Film, Trash2, ChevronDown, Box } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { uploadMedia, type Media } from "@/lib/data";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Card({ title, children, actions, collapsible = false, defaultOpen = true }: { title?: string; children: ReactNode; actions?: ReactNode; collapsible?: boolean; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const header = collapsible && title ? (
    <button type="button" onClick={() => setOpen((o) => !o)} className="flex min-w-0 flex-1 items-center gap-2 text-start" aria-expanded={open}>
      <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`} />
      <span className="min-w-0 truncate font-bold">{title}</span>
    </button>
  ) : title ? (
    <h3 className="font-bold">{title}</h3>
  ) : null;
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      {(header || actions) && (
        <div className={`flex items-center justify-between gap-2 ${open ? "mb-4" : ""}`}>
          {header}
          {actions}
        </div>
      )}
      {open && children}
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input type="color" value={value || "#000000"} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer rounded-md border bg-transparent p-1" />
        <Input dir="ltr" value={value} onChange={(e) => onChange(e.target.value)} className="font-mono text-xs" />
      </div>
    </Field>
  );
}

/** Upload any image/video format, any size; multiple files; reorder; remove. */
export function MediaUploader({
  value,
  onChange,
  accept = "image/*,video/*",
  multiple = true,
  label = "Ajouter images / vidéo",
  models3d = false,
  onBusyChange,
}: {
  value: Media[];
  onChange: (m: Media[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  /** Show a button to add a 3D model file (GLB / GLTF / USDZ). */
  models3d?: boolean;
  onBusyChange?: (busy: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const vref = useRef<HTMLInputElement>(null);
  const mref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [url, setUrl] = useState("");

  const MODEL_URL = /\.(glb|gltf|usdz)(\?|$)/i;

  const handle = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    setBusy(list.length);
    onBusyChange?.(true);
    const out: Media[] = [];
    for (const f of list) {
      try {
        out.push(await uploadMedia(f));
      } catch (e: any) {
        toast.error(`Échec du téléversement de ${f.name}: ${e.message ?? ""}`);
      }
      setBusy((b) => b - 1);
    }
    onChange(multiple ? [...value, ...out] : out.slice(0, 1));
    onBusyChange?.(false);
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const n = [...value];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => ref.current?.click()} disabled={busy > 0}>
          {busy > 0 ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {busy > 0 ? `Téléversement (${busy})` : label}
        </Button>
        {accept.includes("video") && (
          <Button type="button" variant="outline" onClick={() => vref.current?.click()} disabled={busy > 0}>
            <Film className="h-4 w-4" /> Télécharger une vidéo
          </Button>
        )}
        {models3d && (
          <Button type="button" variant="outline" onClick={() => mref.current?.click()} disabled={busy > 0}>
            <Box className="h-4 w-4" /> Fichier 3D (GLB)
          </Button>
        )}
        <div className="flex flex-1 gap-1 min-w-48">
          <Input dir="ltr" placeholder="ou lien https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
          <Button type="button" variant="ghost" size="icon" onClick={() => { if (!url) return; const t = MODEL_URL.test(url) ? "model" : /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url) ? "video" : "image"; onChange(multiple ? [...value, { url, type: t }] : [{ url, type: t }]); setUrl(""); }}>
            <Link2 className="h-4 w-4" />
          </Button>
        </div>
        <input ref={ref} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />
        <input ref={vref} type="file" hidden accept="video/*" multiple={multiple} onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />
        {models3d && <input ref={mref} type="file" hidden accept=".glb,.gltf,.usdz,model/gltf-binary" multiple={multiple} onChange={(e) => { handle(e.target.files); e.target.value = ""; }} />}
      </div>
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {value.map((m, i) => (
            <div key={m.url + i} className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
              {m.type === "model" ? <div className="flex h-full w-full items-center justify-center bg-secondary"><Box className="h-6 w-6 text-secondary-foreground" /></div> : m.type === "video" ? <video src={m.url} muted className="h-full w-full object-cover" /> : <img src={m.url} alt="" className="h-full w-full object-cover" />}
              {i === 0 && <span className="absolute right-1 top-1 rounded bg-primary px-1.5 text-[10px] text-primary-foreground">Principal</span>}
              {m.type === "video" && <span className="absolute left-1 top-1 rounded bg-secondary px-1.5 text-[10px] text-secondary-foreground">Vidéo</span>}
              {m.type === "model" && <span className="absolute left-1 top-1 rounded bg-primary px-1.5 text-[10px] text-primary-foreground">3D</span>}
              <button type="button" aria-label="Supprimer" onClick={() => onChange(value.filter((_, x) => x !== i))} className="absolute left-1 bottom-8 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow"><Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} /></button>
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-secondary/80 p-1">
                <button type="button" onClick={() => move(i, -1)} className="text-secondary-foreground"><ArrowLeft className="h-4 w-4" /></button>
                <button type="button" onClick={() => onChange(value.filter((_, x) => x !== i))} className="text-destructive"><X className="h-4 w-4" /></button>
                <button type="button" onClick={() => move(i, 1)} className="text-secondary-foreground"><ArrowRight className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Edit colors of many buttons: each one alone, or select several and apply one change. */
export function BulkButtonColors<T extends { bg: string; fg: string }>({
  items,
  onChange,
  renderLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  renderLabel: (i: T, idx: number) => ReactNode;
}) {
  const [sel, setSel] = useState<number[]>([]);
  const [bulk, setBulk] = useState({ bg: "#d90429", fg: "#ffffff" });
  const all = sel.length === items.length && items.length > 0;
  const apply = (k: "bg" | "fg" | "both") =>
    onChange(items.map((it, i) => (sel.includes(i) ? { ...it, ...(k !== "fg" ? { bg: bulk.bg } : {}), ...(k !== "bg" ? { fg: bulk.fg } : {}) } : it)));
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-dashed p-3">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <Checkbox checked={all} onCheckedChange={(v) => setSel(v ? items.map((_, i) => i) : [])} /> Tout sélectionner ({sel.length})
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <ColorField label="Couleur de fond de la sélection" value={bulk.bg} onChange={(bg) => setBulk({ ...bulk, bg })} />
          <ColorField label="Couleur du texte de la sélection" value={bulk.fg} onChange={(fg) => setBulk({ ...bulk, fg })} />
          <Button type="button" disabled={!sel.length} onClick={() => apply("both")}>Appliquer à la sélection</Button>
        </div>
      </div>
      {items.map((it, i) => (
        <div key={i} className="grid items-end gap-3 rounded-xl border p-3 sm:grid-cols-[auto_1fr_1fr_1fr]">
          <Checkbox checked={sel.includes(i)} onCheckedChange={(v) => setSel(v ? [...sel, i] : sel.filter((x) => x !== i))} className="mb-3" />
          <div>
            <div className="mb-1 text-xs text-muted-foreground">Aperçu</div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg px-4 py-2 text-sm font-bold" style={{ backgroundColor: it.bg, color: it.fg }}>{renderLabel(it, i)}</span>
            </div>
          </div>
          <ColorField label="Fond" value={it.bg} onChange={(bg) => onChange(items.map((x, j) => (j === i ? { ...x, bg } : x)))} />
          <ColorField label="Texte" value={it.fg} onChange={(fg) => onChange(items.map((x, j) => (j === i ? { ...x, fg } : x)))} />
        </div>
      ))}
    </div>
  );
}
