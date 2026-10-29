import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Save, Trash2 } from "lucide-react";
import { db, useOffers, useProducts, useInvalidate, isOfferLive, type Offer } from "@/lib/data";
import { Card, Field, MediaUploader } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/offers")({ component: Offers });

const toLocal = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

function Offers() {
  const { data: offers = [] } = useOffers();
  const inv = useInvalidate();
  const add = async () => {
    const { error } = await db.from("offers").insert({ title: "عرض جديد", active: false });
    if (error) return toast.error(error.message);
    inv("offers");
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">العروض</h1>
        <Button onClick={add}><Plus className="h-4 w-4" /> عرض جديد</Button>
      </div>
      <p className="text-sm text-muted-foreground">العرض المفعل لي فيه «نافذة منبثقة» كيبان للزبون بعد 5 ثواني من فتح الموقع، وكيبان حتى فصفحة العروض.</p>
      {offers.map((o) => <OfferEditor key={o.id} initial={o} />)}
    </div>
  );
}

function OfferEditor({ initial }: { initial: Offer }) {
  const [o, setO] = useState(initial);
  const { data: products = [] } = useProducts();
  const inv = useInvalidate();
  useEffect(() => setO(initial), [initial]);
  const save = async () => {
    const { id, ...row } = o as any;
    delete row.created_at;
    row.price = Number(row.price) || 0;
    row.old_price = row.old_price ? Number(row.old_price) : null;
    const { error } = await db.from("offers").update(row).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("تم حفظ العرض");
    inv("offers");
  };
  const del = async () => { if (!confirm("حذف العرض؟")) return; await db.from("offers").delete().eq("id", o.id); inv("offers"); };
  return (
    <Card
      title={`${o.title} — ${isOfferLive(initial) ? "مفعل" : "متوقف"}`}
      actions={<div className="flex gap-2"><Button size="sm" onClick={save}><Save className="h-4 w-4" /> حفظ</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={del}><Trash2 className="h-4 w-4" /></Button></div>}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="العنوان"><Input value={o.title} onChange={(e) => setO({ ...o, title: e.target.value })} /></Field>
        <Field label="المنتج">
          <Select value={o.product_id ?? undefined} onValueChange={(v) => setO({ ...o, product_id: v })}>
            <SelectTrigger><SelectValue placeholder="اختر منتج" /></SelectTrigger>
            <SelectContent>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="سعر العرض (MAD)"><Input type="number" value={o.price} onChange={(e) => setO({ ...o, price: e.target.value as any })} /></Field>
        <Field label="السعر القديم (MAD)"><Input type="number" value={o.old_price ?? ""} onChange={(e) => setO({ ...o, old_price: (e.target.value || null) as any })} /></Field>
        <Field label="بداية العرض"><Input type="datetime-local" value={toLocal(o.starts_at)} onChange={(e) => setO({ ...o, starts_at: new Date(e.target.value).toISOString() })} /></Field>
        <Field label="نهاية العرض"><Input type="datetime-local" value={toLocal(o.ends_at)} onChange={(e) => setO({ ...o, ends_at: new Date(e.target.value).toISOString() })} /></Field>
      </div>
      <div className="mt-4"><Field label="الوصف"><Textarea value={o.description} onChange={(e) => setO({ ...o, description: e.target.value })} /></Field></div>
      <div className="mt-4 flex gap-6">
        <label className="flex items-center gap-2 text-sm"><Switch checked={o.active} onCheckedChange={(v) => setO({ ...o, active: v })} /> مفعل</label>
        <label className="flex items-center gap-2 text-sm"><Switch checked={o.show_popup} onCheckedChange={(v) => setO({ ...o, show_popup: v })} /> نافذة منبثقة بعد 5 ثواني</label>
      </div>
      <div className="mt-4"><Field label="صور العرض"><MediaUploader accept="image/*" value={o.images} onChange={(images) => setO({ ...o, images })} label="إضافة صور" /></Field></div>
    </Card>
  );
}
