import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Save, ArrowRight, ImagePlus } from "lucide-react";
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
    if (!p.title) return toast.error("العنوان مطلوب");
    setBusy(true);
    const row: any = { ...p, slug: p.slug || slugify(p.title), price: Number(p.price) || 0, compare_price: p.compare_price ? Number(p.compare_price) : null };
    delete row.id; delete row.created_at;
    const r = isNew ? await db.from("products").insert(row).select("id").single() : await db.from("products").update(row).eq("id", id).select("id").single();
    setBusy(false);
    if (r.error) return toast.error(r.error.message);
    toast.success("تم الحفظ");
    inv("products", "product");
    if (isNew) nav({ to: "/admin/products/$id", params: { id: r.data.id } });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <Link to="/admin/products" className="flex items-center gap-1 text-sm text-muted-foreground"><ArrowRight className="h-4 w-4" /> المنتجات</Link>
        <h1 className="font-display text-2xl font-bold">{isNew ? "منتج جديد" : p.title}</h1>
      </div>

      <Card title="المعلومات الأساسية">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="العنوان"><Input value={p.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="الرابط (slug)" hint="يتولد تلقائيا إلا خليتيه خاوي"><Input dir="ltr" value={p.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
          <Field label="السعر (MAD)"><Input type="number" value={p.price} onChange={(e) => set("price", e.target.value as any)} /></Field>
          <Field label="السعر قبل التخفيض (MAD)"><Input type="number" value={p.compare_price ?? ""} onChange={(e) => set("compare_price", (e.target.value || null) as any)} /></Field>
          <Field label="الترتيب"><Input type="number" value={p.position} onChange={(e) => set("position", Number(e.target.value))} /></Field>
          <Field label="التصنيف" hint="مثلا: فوتايات، أرائك زاوية، كراسي"><Input value={(p as any).category ?? ""} onChange={(e) => set("category" as any, e.target.value as any)} /></Field>
          <div className="flex items-center gap-6 pt-6">
            <label className="flex items-center gap-2 text-sm"><Switch checked={p.active} onCheckedChange={(v) => set("active", v)} /> ظاهر في الموقع</label>
            <label className="flex items-center gap-2 text-sm"><Switch checked={p.has_direction} onCheckedChange={(v) => set("has_direction", v)} /> اختيار الاتجاه (يمين/يسار)</label>
          </div>
        </div>
        <div className="mt-4"><Field label="الوصف"><Textarea rows={6} value={p.description} onChange={(e) => set("description", e.target.value)} /></Field></div>
      </Card>

      <Card title="الخصائص (جدول المواصفات)" actions={<Button size="sm" variant="outline" onClick={() => set("specs", [...(p.specs ?? []), { label: "", value: "" }])}><Plus className="h-4 w-4" /> سطر</Button>}>
        <div className="space-y-2">
          {(p.specs ?? []).map((x, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-[200px_1fr_auto]">
              <Input placeholder="مثلا: الثوب" value={x.label} onChange={(e) => set("specs", p.specs.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)))} />
              <Input placeholder="مثلا: مخمل مقاوم للبقع" value={x.value} onChange={(e) => set("specs", p.specs.map((y, j) => (j === i ? { ...y, value: e.target.value } : y)))} />
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => set("specs", p.specs.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          {!p.specs?.length && <p className="text-xs text-muted-foreground">زيد سطور بحال: الثوب، الحشوة، الراحة، مدة التوصيل...</p>}
        </div>
      </Card>

      <Card title="الصور والفيديوهات">
        <MediaUploader value={p.media} onChange={(m) => set("media", m)} />
      </Card>

      <Card title="المتغيرات" actions={<Button size="sm" variant="outline" onClick={() => setGroups([...p.variant_groups, { name: "مجموعة جديدة", values: [] }])}><Plus className="h-4 w-4" /> مجموعة</Button>}>
        <p className="mb-4 text-xs text-muted-foreground">مثلا: اللون، الشكل، الثوب، الحجم. كل اختيار يقدر يكون عندو السعر، الصورة، الحجم واللون ديالو. إلا خليتي السعر خاوي كيتاخد السعر الأساسي.</p>
        <div className="space-y-4">
          {p.variant_groups.map((g, gi) => (
            <div key={gi} className="rounded-xl border p-4">
              <div className="mb-3 flex items-center gap-2">
                <Input value={g.name} onChange={(e) => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, name: e.target.value } : x)))} className="max-w-xs font-bold" />
                <div className="flex gap-1">
                  {["اللون", "الشكل", "الثوب", "الحجم"].map((n) => <button key={n} className="rounded bg-muted px-2 py-1 text-xs" onClick={() => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, name: n } : x)))}>{n}</button>)}
                </div>
                <Button size="icon" variant="ghost" className="mr-auto text-destructive" onClick={() => setGroups(p.variant_groups.filter((_, j) => j !== gi))}><Trash2 className="h-4 w-4" /></Button>
              </div>
              <div className="space-y-2">
                {g.values.map((v, vi) => {
                  const upd = (patch: any) => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, values: x.values.map((y, k) => (k === vi ? { ...y, ...patch } : y)) } : x)));
                  return (
                    <div key={vi} className="grid items-end gap-2 rounded-lg bg-muted/50 p-2 md:grid-cols-[64px_1fr_120px_120px_60px_auto]">
                      <VariantImage value={v.image} onChange={(image) => upd({ image })} />
                      <Field label="الاسم"><Input value={v.label} onChange={(e) => upd({ label: e.target.value })} /></Field>
                      <Field label="السعر MAD"><Input type="number" value={v.price ?? ""} onChange={(e) => upd({ price: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
                      <Field label="الحجم"><Input value={v.size ?? ""} onChange={(e) => upd({ size: e.target.value })} placeholder="200×90 سم" /></Field>
                      <Field label="اللون"><input type="color" value={v.color ?? "#000000"} onChange={(e) => upd({ color: e.target.value })} className="h-10 w-full rounded border" /></Field>
                      <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, values: x.values.filter((_, k) => k !== vi) } : x)))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  );
                })}
                <Button size="sm" variant="ghost" onClick={() => setGroups(p.variant_groups.map((x, j) => (j === gi ? { ...x, values: [...x.values, { label: "اختيار", price: null }] } : x)))}><Plus className="h-4 w-4" /> إضافة اختيار</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="العرض ثلاثي الأبعاد 3D والكاميرا">
        <div className="space-y-4">
          <Field label="صور 360° (صور متتالية من جميع الجهات بالترتيب)" hint="الزبون كيسحب باش يدور المنتج">
            <MediaUploader accept="image/*" value={p.spin_images.map((url) => ({ url, type: "image" as const }))} onChange={(m: Media[]) => set("spin_images", m.map((x) => x.url))} label="إضافة صور 360°" />
          </Field>
          <Field label="ملف 3D (GLB / GLTF) — اختياري" hint="مع هاد الملف الزبون يقدر يشوف المنتج فبيتو بالواقع المعزز على التليفون">
            <div className="flex gap-2">
              <Input dir="ltr" value={p.model_url ?? ""} onChange={(e) => set("model_url", e.target.value || null)} placeholder="https://.../sofa.glb" />
              <label className="inline-flex cursor-pointer items-center rounded-md border px-3 text-sm">
                رفع
                <input type="file" hidden accept=".glb,.gltf,.usdz,model/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const m = await uploadMedia(f); set("model_url", m.url); } catch (er: any) { toast.error(er.message); } }} />
              </label>
            </div>
          </Field>
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t bg-background/95 p-3 backdrop-blur md:pr-64">
        <div className="mx-auto flex max-w-5xl justify-end"><Button size="lg" onClick={save} disabled={busy}><Save className="h-4 w-4" /> {busy ? "جاري الحفظ..." : "حفظ المنتج"}</Button></div>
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
