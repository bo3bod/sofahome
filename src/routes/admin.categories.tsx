import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import { toast } from "sonner";
import { db, useProducts, useInvalidate, type Product } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/admin/categories")({ component: Categories });

const catOf = (p: Product) => (((p as any).category ?? "") as string).trim();

function Categories() {
  const { data: products = [] } = useProducts();
  const inv = useInvalidate();
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [newName, setNewName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const cats = Array.from(new Set(products.map(catOf).filter(Boolean)));

  const setCat = async (ids: string[], value: string | null) => {
    const { error } = await db.from("products").update({ category: value }).in("id", ids);
    if (error) { toast.error(error.message); return false; }
    inv("products"); return true;
  };
  const idsIn = (c: string) => products.filter((p) => catOf(p) === c).map((p) => p.id);

  const rename = async (c: string) => {
    if (!name.trim()) return;
    if (await setCat(idsIn(c), name.trim())) { toast.success("تم التعديل"); setEditing(null); }
  };
  const remove = async (c: string) => {
    if (!confirm(`حذف التصنيف «${c}»؟ المنتجات ستبقى بدون تصنيف.`)) return;
    if (await setCat(idsIn(c), null)) toast.success("تم الحذف");
  };
  const create = async () => {
    if (!newName.trim() || picked.length === 0) return toast.error("اكتب الاسم واختر منتج واحد على الأقل");
    if (await setCat(picked, newName.trim())) { toast.success("تمت الإضافة"); setNewName(""); setPicked([]); }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">التصنيفات</h1>

      <div className="rounded-2xl border bg-card p-5 space-y-4">
        <h2 className="font-bold">إضافة تصنيف أو إضافة منتجات لتصنيف</h2>
        <Input placeholder="اسم التصنيف" value={newName} onChange={(e) => setNewName(e.target.value)} list="cats" />
        <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="flex flex-wrap gap-2">
          {products.map((p) => {
            const on = picked.includes(p.id);
            return (
              <button key={p.id} type="button" onClick={() => setPicked(on ? picked.filter((x) => x !== p.id) : [...picked, p.id])}
                className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                {on && <Check className="h-3 w-3" />} {p.title}
              </button>
            );
          })}
        </div>
        <Button onClick={create}><Plus className="h-4 w-4" /> حفظ</Button>
      </div>

      <div className="grid gap-3">
        {cats.length === 0 && <p className="text-muted-foreground">ما كاين حتى تصنيف دابا.</p>}
        {cats.map((c) => (
          <div key={c} className="flex items-center gap-3 rounded-2xl border bg-card p-4">
            {editing === c ? (
              <>
                <Input value={name} onChange={(e) => setName(e.target.value)} className="flex-1" autoFocus />
                <Button size="sm" onClick={() => rename(c)}>حفظ</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>إلغاء</Button>
              </>
            ) : (
              <>
                <div className="flex-1">
                  <div className="font-bold">{c}</div>
                  <div className="text-xs text-muted-foreground">{idsIn(c).length} منتج</div>
                </div>
                <Button size="icon" variant="ghost" onClick={() => { setEditing(c); setName(c); }} aria-label="تعديل"><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => remove(c)} aria-label="حذف"><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
