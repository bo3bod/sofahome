import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Save, Trash2 } from "lucide-react";
import { db, useSliders, useInvalidate, type Slider } from "@/lib/data";
import { Card, Field, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { MediaSlider } from "@/components/site/MediaSlider";

export const Route = createFileRoute("/admin/sliders")({ component: Sliders });

function Sliders() {
  const { data: sliders = [] } = useSliders();
  const inv = useInvalidate();
  const add = async () => {
    const { error } = await db.from("sliders").insert({ name: `Slider ${sliders.length + 1}` });
    if (error) return toast.error(error.message);
    inv("sliders");
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Sliders</h1>
        <Button onClick={add}><Plus className="h-4 w-4" /> Nouveau slider</Button>
      </div>
      <p className="text-sm text-muted-foreground">Créez vos sliders ici, puis placez-les où vous voulez depuis « Design de la page d'accueil ».</p>
      {sliders.map((s) => <SliderEditor key={s.id} initial={s} />)}
    </div>
  );
}

function SliderEditor({ initial }: { initial: Slider }) {
  const [s, setS] = useState(initial);
  const inv = useInvalidate();
  useEffect(() => setS(initial), [initial]);
  const save = async () => {
    const { id, ...row } = s as any;
    delete row.created_at;
    const { error } = await db.from("sliders").update(row).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Slider enregistré");
    inv("sliders");
  };
  const del = async () => {
    if (!confirm("Supprimer le slider ?")) return;
    await db.from("sliders").delete().eq("id", s.id);
    inv("sliders");
  };
  return (
    <Card
      title={s.name}
      actions={<div className="flex gap-2"><Button size="sm" onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={del}><Trash2 className="h-4 w-4" /></Button></div>}
    >
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        <Field label="Nom"><Input value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} /></Field>
        <Field label="Hauteur (ordinateur) px"><Input type="number" value={s.height} onChange={(e) => setS({ ...s, height: Number(e.target.value) })} /></Field>
        <Field label="Hauteur (mobile) px"><Input type="number" value={s.mobile_height} onChange={(e) => setS({ ...s, mobile_height: Number(e.target.value) })} /></Field>
        <Field label="Largeur maximale px" hint="0 = Pleine largeur"><Input type="number" value={s.max_width} onChange={(e) => setS({ ...s, max_width: Number(e.target.value) })} /></Field>
        <Field label="Durée de la diapositive (ms)"><Input type="number" value={s.interval_ms} onChange={(e) => setS({ ...s, interval_ms: Number(e.target.value) })} /></Field>
        <label className="flex items-center gap-2 pt-6 text-sm"><Switch checked={s.autoplay} onCheckedChange={(v) => setS({ ...s, autoplay: v })} /> Lecture automatique</label>
      </div>
      <div className="mt-5"><MediaUploader value={s.items} onChange={(items) => setS({ ...s, items })} /></div>
      {s.items.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="text-sm font-semibold">Textes des diapositives (optionnel)</div>
          {s.items.map((m, i) => {
            const upd = (patch: any) => setS({ ...s, items: s.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
            return (
              <div key={i} className="grid gap-2 rounded-lg bg-muted/50 p-2 md:grid-cols-[48px_1fr_1fr_1fr_1fr]">
                {m.type === "video" ? <video src={m.url} muted className="h-12 w-12 rounded object-cover" /> : <img src={m.url} alt="" className="h-12 w-12 rounded object-cover" />}
                <Input placeholder="Titre" value={m.title ?? ""} onChange={(e) => upd({ title: e.target.value })} />
                <Input placeholder="Sous-titre" value={m.subtitle ?? ""} onChange={(e) => upd({ subtitle: e.target.value })} />
                <Input placeholder="Texte du bouton" value={m.button_text ?? ""} onChange={(e) => upd({ button_text: e.target.value })} />
                <Input placeholder="Lien du bouton" dir="ltr" value={m.button_link ?? ""} onChange={(e) => upd({ button_link: e.target.value })} />
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-5 overflow-hidden rounded-xl border">
        <div className="bg-muted px-3 py-1 text-xs text-muted-foreground">Aperçu</div>
        <MediaSlider slider={s} />
      </div>
    </Card>
  );
}
