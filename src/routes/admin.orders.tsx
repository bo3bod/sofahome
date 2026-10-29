import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MessageCircle, Phone, Trash2 } from "lucide-react";
import { db, type Order } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import { formatMAD } from "@/lib/pricing";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/admin/orders")({ component: Orders });

export const STATUSES: Record<string, string> = { new: "جديد", confirmed: "مؤكد", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغى" };
export function StatusBadge({ s }: { s: string }) {
  const cls = s === "new" ? "bg-primary text-primary-foreground" : s === "cancelled" ? "bg-muted text-muted-foreground line-through" : s === "delivered" ? "bg-secondary text-secondary-foreground" : "bg-accent text-accent-foreground";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{STATUSES[s] ?? s}</span>;
}

function Orders() {
  const qc = useQueryClient();
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: async () => (await db.from("orders").select("*").order("created_at", { ascending: false }).limit(1000)).data as Order[] });
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<Order | null>(null);

  useEffect(() => {
    const ch = supabase
      .channel(`orders-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (p) => {
        if (p.eventType === "INSERT") toast.success(`طلب جديد من ${(p.new as any).customer_name} 🎉`);
        qc.invalidateQueries({ queryKey: ["orders"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const setStatus = async (id: string, status: string) => {
    const { error } = await db.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["orders"] });
    if (open?.id === id) setOpen({ ...open, status });
  };
  const del = async (id: string) => {
    if (!confirm("حذف الطلب؟")) return;
    await db.from("orders").delete().eq("id", id);
    setOpen(null);
    qc.invalidateQueries({ queryKey: ["orders"] });
  };

  const list = orders.filter((o) => (filter === "all" || o.status === filter) && (!search || `${o.customer_name} ${o.phone} ${o.city}`.includes(search)));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">الطلبات</h1>
        <div className="flex gap-2">
          <Input placeholder="بحث..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              {Object.entries(STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>{["#", "الزبون", "الهاتف", "المدينة", "المصدر", "المجموع", "الحالة", "التاريخ"].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {list.map((o) => (
              <tr key={o.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setOpen(o)}>
                <td className="p-3 font-mono text-xs">{o.id.slice(0, 6).toUpperCase()}</td>
                <td className="p-3 font-semibold">{o.customer_name}</td>
                <td className="p-3" dir="ltr">{o.phone}</td>
                <td className="p-3">{o.city}</td>
                <td className="p-3">{o.source === "whatsapp" ? "واتساب" : "الموقع"}</td>
                <td className="p-3 font-bold">{formatMAD(o.total)}</td>
                <td className="p-3"><StatusBadge s={o.status} /></td>
                <td className="p-3 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("ar-MA")}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={8} className="p-10 text-center text-muted-foreground">لا توجد طلبات</td></tr>}
          </tbody>
        </table>
      </div>

      <Sheet open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <SheetContent side="left" dir="rtl" className="w-full overflow-y-auto sm:max-w-md">
          {open && (
            <>
              <SheetHeader><SheetTitle>طلب #{open.id.slice(0, 8).toUpperCase()}</SheetTitle></SheetHeader>
              <div className="mt-4 space-y-4 text-sm">
                <div className="space-y-1 rounded-xl bg-muted p-4">
                  <div><b>الاسم:</b> {open.customer_name}</div>
                  <div><b>الهاتف:</b> <span dir="ltr">{open.phone}</span></div>
                  <div><b>المدينة:</b> {open.city}</div>
                  <div><b>العنوان:</b> {open.address}</div>
                  <div><b>المصدر:</b> {open.source === "whatsapp" ? "واتساب" : "الموقع"}</div>
                </div>
                <div className="flex gap-2">
                  <a className="flex-1" href={`tel:${open.phone}`}><Button variant="outline" className="w-full"><Phone className="h-4 w-4" /> اتصال</Button></a>
                  <a className="flex-1" target="_blank" rel="noreferrer" href={`https://wa.me/${open.phone.replace(/\D/g, "").replace(/^0/, "212")}`}><Button variant="outline" className="w-full"><MessageCircle className="h-4 w-4" /> واتساب</Button></a>
                </div>
                <div className="divide-y rounded-xl border">
                  {open.items.map((i: any, k: number) => (
                    <div key={k} className="flex gap-3 p-3">
                      {i.image && <img src={i.image} alt="" className="h-14 w-14 rounded-md object-cover" />}
                      <div className="flex-1"><div className="font-semibold">{i.title} × {i.qty}</div><div className="text-xs text-muted-foreground">{Object.entries(i.options ?? {}).map(([a, b]) => `${a}: ${b}`).join(" · ")}</div></div>
                      <b>{formatMAD(i.price * i.qty)}</b>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-lg font-bold"><span>المجموع</span><span className="text-primary">{formatMAD(open.total)}</span></div>
                <div className="space-y-2">
                  <div className="font-semibold">تغيير الحالة</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(STATUSES).map(([k, v]) => <Button key={k} size="sm" variant={open.status === k ? "default" : "outline"} onClick={() => setStatus(open.id, k)}>{v}</Button>)}
                  </div>
                </div>
                <Button variant="ghost" className="text-destructive" onClick={() => del(open.id)}><Trash2 className="h-4 w-4" /> حذف الطلب</Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
