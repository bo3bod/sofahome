import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { db, useSettings, useInvalidate, DEFAULT_BUTTONS, type Settings } from "@/lib/data";
import { Card, ColorField, BulkButtonColors } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMAD } from "@/lib/pricing";

export const Route = createFileRoute("/admin/appearance")({ head: () => managerHead("Couleurs et boutons", "Personnalisez les couleurs et boutons de la boutique SOFAHOME."), component: Appearance });

const THEME_FIELDS: { k: Exclude<keyof Settings["theme"], "checkout">; label: string; def: string }[] = [
  { k: "header_bg", label: "Fond de la barre supérieure et du pied de page", def: "#0a0a0a" },
  { k: "header_fg", label: "Texte de la barre supérieure", def: "#ffffff" },
  { k: "primary", label: "Couleur principale (rouge)", def: "#d90429" },
  { k: "price", label: "Couleur du prix", def: "#d90429" },
  { k: "background", label: "Fond du site", def: "#ffffff" },
  { k: "text", label: "Couleur du texte", def: "#141414" },
];

function Appearance() {
  const { data: s } = useSettings();
  const inv = useInvalidate();
  const [theme, setTheme] = useState<Settings["theme"]>({});
  const [buttons, setButtons] = useState<{ key: string; label: string; bg: string; fg: string }[]>([]);

  useEffect(() => {
    if (!s) return;
    setTheme(s.theme ?? {});
    setButtons(Object.entries(DEFAULT_BUTTONS).map(([key, d]) => ({ key, label: d.label, bg: s.buttons?.[key]?.bg ?? d.bg, fg: s.buttons?.[key]?.fg ?? d.fg })));
  }, [s]);

  const save = async () => {
    const b = Object.fromEntries(buttons.map((x) => [x.key, { bg: x.bg, fg: x.fg }]));
    const { error } = await db.from("settings").update({ theme, buttons: b, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) return toast.error(error.message);
    toast.success("Couleurs enregistrées");
    inv("settings");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Couleurs et boutons</h1>
        <Button onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Bandeau d'annonce (en haut du site)">
          <Input placeholder="Ex. : Livraison gratuite dans toutes les villes" value={theme.announcement ?? ""} onChange={(e) => setTheme({ ...theme, announcement: e.target.value })} />
          <p className="mt-2 text-xs text-muted-foreground">Laissez vide pour le masquer.</p>
        </Card>
        <Card title="Couleurs du site">
          <div className="grid gap-4 sm:grid-cols-2">
            {THEME_FIELDS.map((f) => <ColorField key={f.k} label={f.label} value={theme[f.k] ?? f.def} onChange={(v) => setTheme({ ...theme, [f.k]: v })} />)}
          </div>
        </Card>
        <Card title="Aperçu">
          <div className="overflow-hidden rounded-xl border" style={{ backgroundColor: theme.background ?? "#fff", color: theme.text ?? "#141414" }}>
            <div className="flex h-12 items-center px-4 font-display font-bold" style={{ backgroundColor: theme.header_bg ?? "#0a0a0a", color: theme.header_fg ?? "#fff" }}>
              {s?.store_name}<span style={{ color: theme.primary }}>.</span>
            </div>
            <div className="space-y-3 p-4">
              <div className="font-display text-lg font-bold">Canapé d'angle Milano</div>
              <div className="text-xl font-extrabold" style={{ color: theme.price ?? "#d90429" }}>{formatMAD(8900)}</div>
              <div className="flex flex-wrap gap-2">
                {buttons.map((b) => <span key={b.key} className="rounded-lg px-3 py-2 text-xs font-bold" style={{ backgroundColor: b.bg, color: b.fg }}>{b.label}</span>)}
              </div>
            </div>
          </div>
        </Card>
      </div>
      <Card title="Boutons de la boutique">
        <p className="mb-4 text-xs text-muted-foreground">Modifiez chaque bouton séparément, ou sélectionnez plusieurs boutons et appliquez-leur la même couleur.</p>
        <BulkButtonColors items={buttons} onChange={setButtons} renderLabel={(b) => b.label} />
      </Card>
    </div>
  );
}
