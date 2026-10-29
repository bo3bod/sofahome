import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { db, useSettings, useInvalidate, DEFAULT_BUTTONS, type Settings } from "@/lib/data";
import { Card, ColorField, BulkButtonColors } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMAD } from "@/lib/pricing";

export const Route = createFileRoute("/admin/appearance")({ component: Appearance });

const THEME_FIELDS: { k: keyof Settings["theme"]; label: string; def: string }[] = [
  { k: "header_bg", label: "خلفية الشريط الفوقاني والفوتر", def: "#0a0a0a" },
  { k: "header_fg", label: "نص الشريط الفوقاني", def: "#ffffff" },
  { k: "primary", label: "اللون الرئيسي (الأحمر)", def: "#d90429" },
  { k: "price", label: "لون السعر", def: "#d90429" },
  { k: "background", label: "خلفية الموقع", def: "#ffffff" },
  { k: "text", label: "لون النص", def: "#141414" },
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
    toast.success("تم حفظ الألوان");
    inv("settings");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">الألوان والأزرار</h1>
        <Button onClick={save}><Save className="h-4 w-4" /> حفظ</Button>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="شريط الإعلان (فوق الموقع)">
          <Input placeholder="مثلا: التوصيل مجاني لجميع المدن 🚚" value={theme.announcement ?? ""} onChange={(e) => setTheme({ ...theme, announcement: e.target.value })} />
          <p className="mt-2 text-xs text-muted-foreground">خليه خاوي باش يختفي.</p>
        </Card>
        <Card title="ألوان الموقع">
          <div className="grid gap-4 sm:grid-cols-2">
            {THEME_FIELDS.map((f) => <ColorField key={f.k} label={f.label} value={theme[f.k] ?? f.def} onChange={(v) => setTheme({ ...theme, [f.k]: v })} />)}
          </div>
        </Card>
        <Card title="معاينة">
          <div className="overflow-hidden rounded-xl border" style={{ backgroundColor: theme.background ?? "#fff", color: theme.text ?? "#141414" }}>
            <div className="flex h-12 items-center px-4 font-display font-bold" style={{ backgroundColor: theme.header_bg ?? "#0a0a0a", color: theme.header_fg ?? "#fff" }}>
              {s?.store_name}<span style={{ color: theme.primary }}>.</span>
            </div>
            <div className="space-y-3 p-4">
              <div className="font-display text-lg font-bold">أريكة زاوية ميلانو</div>
              <div className="text-xl font-extrabold" style={{ color: theme.price ?? "#d90429" }}>{formatMAD(8900)}</div>
              <div className="flex flex-wrap gap-2">
                {buttons.map((b) => <span key={b.key} className="rounded-lg px-3 py-2 text-xs font-bold" style={{ backgroundColor: b.bg, color: b.fg }}>{b.label}</span>)}
              </div>
            </div>
          </div>
        </Card>
      </div>
      <Card title="أزرار المتجر">
        <p className="mb-4 text-xs text-muted-foreground">بدل كل زر بوحدو، ولا حدد بزاف ديال الأزرار وطبق عليهم نفس اللون.</p>
        <BulkButtonColors items={buttons} onChange={setButtons} renderLabel={(b) => b.label} />
      </Card>
    </div>
  );
}
