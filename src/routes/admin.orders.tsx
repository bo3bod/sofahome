import { managerHead } from "@/lib/brand";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { notificationOrderId } from "@/lib/orderNotification";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MessageCircle, Phone, Trash2, Printer, Save } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { SHIPPING_LABEL, cleanShipping, totalWithShipping } from "@/lib/gestion";
import { db, type Order } from "@/lib/data";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import { supabase } from "@/integrations/supabase/client";
import { formatMAD, orderNo } from "@/lib/pricing";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { markOrdersSeen } from "@/components/admin/OrderNotifier";
import { useOrderHelpers } from "@/components/admin/orderActions";
import { STATUSES, StatusBadge } from "@/components/admin/status";
import { OrderItemAppearance } from "@/components/admin/OrderItemAppearance";
import type { Product } from "@/lib/data";

export const Route = createFileRoute("/admin/orders")({
  validateSearch: (search: Record<string, unknown>): { order_id?: string } => ({ order_id: notificationOrderId(search.order_id) }),
  head: () => managerHead("Gestion des commandes", "Consultez et gérez les commandes SOFAHOME."), component: Orders,
});

function Orders() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { order_id } = Route.useSearch();
  const detail = useQuery({
    queryKey: ["orders", "detail", order_id],
    enabled: !!order_id,
    queryFn: async () => {
      const { data, error } = await db.from("orders").select("*").eq("id", order_id).maybeSingle();
      if (error) throw error;
      return data as Order | null;
    },
  });
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: async () => (await db.from("orders").select("*").order("created_at", { ascending: false }).limit(1000)).data as Order[] });
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<Order | null>(null);
  const legacyProductIds = [...new Set((open?.items ?? []).filter((item) => !item.color_image_url && (item.color_name || item.options?.Couleur || item.variant_id)).map((item) => String(item.product_id)))];
  const { data: legacyProducts = [] } = useQuery<Product[]>({
    queryKey: ["orders", "legacy-variant-products", legacyProductIds],
    enabled: legacyProductIds.length > 0,
    queryFn: async () => {
      const { data, error } = await db.from("products").select("id,media,fabrics,variant_groups").in("id", legacyProductIds);
      if (error) throw error;
      return data ?? [];
    },
  });
  useEffect(() => {
    if (!order_id) { setOpen(null); return; }
    setOpen(null);
    if (detail.data) setOpen(detail.data);
    else if (detail.isSuccess || detail.isError) {
      toast.error(detail.isError ? "Impossible d’ouvrir la commande" : "Commande introuvable");
      void navigate({ to: "/admin/orders", search: {}, replace: true });
    }
  }, [order_id, detail.data, detail.isSuccess, detail.isError, navigate]);
  const closeDetails = () => {
    setOpen(null);
    if (order_id) void navigate({ to: "/admin/orders", search: {}, replace: true });
  };
  const { printOrder, waOrder, setStatus: persistStatus } = useOrderHelpers();

  useEffect(() => { markOrdersSeen(); qc.invalidateQueries({ queryKey: ["orders", "unseen"] }); }, [orders.length]);
  useEffect(() => {
    const ch = supabase
      .channel(`orders-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (p) => {
        
        qc.invalidateQueries({ queryKey: ["orders"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const setStatus = async (id: string, status: string) => {
    const ok = await persistStatus(id, status);
    if (!ok) return;
    if (open?.id === id) setOpen({ ...open, status });
  };
  const [noteDraft, setNoteDraft] = useState("");
  const [shipDraft, setShipDraft] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => { setNoteDraft(open?.notes ?? ""); setShipDraft(cleanShipping(open?.shipping) ? String(cleanShipping(open?.shipping)) : ""); }, [open?.id]);
  const saveExtras = async () => {
    if (!open) return;
    const shipping = cleanShipping(shipDraft);
    const total = totalWithShipping(Number(open.total), Number(open.shipping ?? 0), shipping);
    const notes = noteDraft.trim() || null;
    setSaving(true);
    const { error } = await db.from("orders").update({ shipping, total, notes }).eq("id", open.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Commande mise à jour");
    setOpen({ ...open, shipping, total, notes });
    qc.invalidateQueries({ queryKey: ["orders"] });
  };
  const [sel, setSel] = useState<Set<string>>(new Set());
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const delMany = async (ids: string[]) => {
    if (!ids.length) return;
    if (!confirm(ids.length === 1 ? "Supprimer la commande ?" : `Supprimer ${ids.length} commandes ?`)) return;
    const { error } = await db.from("orders").delete().in("id", ids);
    if (error) return toast.error(error.message);
    toast.success(ids.length === 1 ? "Commande supprimée" : `${ids.length} commandes supprimées`);
    setSel((s) => { const n = new Set(s); ids.forEach((i) => n.delete(i)); return n; });
    if (open && ids.includes(open.id)) closeDetails();
    qc.invalidateQueries({ queryKey: ["orders"] });
  };
  const del = (id: string) => delMany([id]);

  const needle = search.trim().toLowerCase().replace(/^#/, "");
  const list = orders.filter(
    (o) =>
      (filter === "all" || o.status === filter) &&
      (!needle ||
        `${o.customer_name} ${o.phone} ${o.city} ${orderNo(o.id)}`.toLowerCase().includes(needle))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Commandes</h1>
        <div className="flex w-full gap-2 sm:w-auto">
          <Input placeholder="Nom, téléphone ou N° commande..." value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 flex-1 sm:w-64 sm:flex-none" />
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-28 shrink-0 sm:w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tout</SelectItem>
              {Object.entries(STATUSES).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      {sel.size > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm">
          <span className="font-semibold">{sel.size} commande(s) sélectionnée(s)</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setSel(new Set())}>Annuler</Button>
            <Button size="sm" variant="destructive" onClick={() => delMany([...sel])}><Trash2 className="h-4 w-4" /> Supprimer</Button>
          </div>
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="p-3"><input type="checkbox" aria-label="Tout sélectionner" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={!!list.length && list.every((o) => sel.has(o.id))} onChange={(e) => setSel(e.target.checked ? new Set(list.map((o) => o.id)) : new Set())} /></th>
              {["N° de suivi", "Client", "Téléphone", "Ville", "Source", "Total", "Statut", "Date", "Actions"].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y">
            {list.map((o) => (
              <tr key={o.id} className={`cursor-pointer hover:bg-muted/50 ${sel.has(o.id) ? "bg-primary/5" : ""}`} onClick={() => { void navigate({ to: "/admin/orders", search: { order_id: o.id } }); }}>
                <td className="p-3" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label="Sélectionner" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={sel.has(o.id)} onChange={() => toggle(o.id)} /></td>
                <td className="p-3 font-mono text-xs">{orderNo(o.id)}</td>
                <td className="p-3 font-semibold">{o.customer_name}</td>
                <td className="p-3" dir="ltr">{o.phone}</td>
                <td className="p-3">{o.city}</td>
                <td className="p-3">{o.source === "whatsapp" ? "WhatsApp" : "Site"}</td>
                <td className="p-3 font-bold">{formatMAD(o.total)}</td>
                <td className="p-3"><StatusBadge s={o.status} /></td>
                <td className="p-3 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("fr-FR")}</td>
                <td className="p-3" onClick={(e) => e.stopPropagation()}>
                  <div className="flex gap-1">
                    <Button size="icon" variant="outline" onClick={() => waOrder(o)} aria-label="WhatsApp"><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /></Button>
                    <Button size="icon" variant="outline" onClick={() => printOrder(o)} aria-label="Imprimer"><Printer className="h-4 w-4" /></Button>
                    <Button size="icon" variant="outline" className="text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => del(o.id)} aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={10} className="p-10 text-center text-muted-foreground">Aucune commande</td></tr>}
          </tbody>
        </table>
      </div>

      <Sheet open={!!open} onOpenChange={(v) => !v && closeDetails()}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          {open && (
            <>
              <SheetHeader><SheetTitle>Commande {orderNo(open.id)}</SheetTitle></SheetHeader>
              <div className="mt-4 min-w-0 space-y-4 overflow-x-hidden text-sm">
                <div className="space-y-1 rounded-xl bg-muted p-4">
                  <div><b>Nom :</b> {open.customer_name}</div>
                  <div><b>Téléphone :</b> <span dir="ltr">{open.phone}</span></div>
                  <div><b>Ville :</b> {open.city}</div>
                  <div><b>Adresse :</b> {open.address}</div>
                  <div><b>Source :</b> {open.source === "whatsapp" ? "WhatsApp" : "Site"}</div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <a className="min-w-0" href={`tel:${open.phone}`}><Button variant="outline" className="w-full px-2"><Phone className="h-4 w-4" /> Contact</Button></a>
                  <a className="min-w-0" target="_blank" rel="noreferrer" href={`https://wa.me/${open.phone.replace(/\D/g, "").replace(/^0/, "212")}`}><Button variant="outline" className="w-full px-2"><MessageCircle className="h-4 w-4" /> WhatsApp</Button></a>
                  <Button variant="outline" className="w-full min-w-0 px-2" onClick={() => printOrder(open)}><Printer className="h-4 w-4" /> Imprimer</Button>
                </div>
                <div className="divide-y rounded-xl border">
                  {open.items.map((i: any, k: number) => <OrderItemAppearance key={k} item={i} product={legacyProducts.find((p) => p.id === i.product_id)} />)}
                </div>
                {cleanShipping(open.shipping) > 0 && (
                  <div className="space-y-1 text-muted-foreground">
                    <div className="flex justify-between"><span>Sous-total produits</span><span className="whitespace-nowrap">{formatMAD(Number(open.total) - cleanShipping(open.shipping))}</span></div>
                    <div className="flex justify-between"><span>{SHIPPING_LABEL}</span><span className="whitespace-nowrap">{formatMAD(cleanShipping(open.shipping))}</span></div>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold"><span>Total</span><span className="whitespace-nowrap text-primary">{formatMAD(open.total)}</span></div>
                <div className="space-y-3 rounded-xl border p-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-muted-foreground">{SHIPPING_LABEL} (MAD)</span>
                    <Input type="number" min={0} inputMode="decimal" placeholder="0" value={shipDraft} onChange={(e) => setShipDraft(e.target.value)} />
                    <span className="block text-[11px] text-muted-foreground">Ajoutés automatiquement au total de la commande.</span>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-muted-foreground">Note</span>
                    <Textarea rows={3} placeholder="Écrire une note sur cette commande..." value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} />
                  </label>
                  <Button className="w-full" disabled={saving} onClick={saveExtras}><Save className="h-4 w-4" /> Enregistrer</Button>
                </div>
                <div className="space-y-2">
                  <div className="font-semibold">Changer le statut</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(STATUSES).map(([k, v]) => <Button key={k} size="sm" variant={open.status === k ? "default" : "outline"} onClick={() => setStatus(open.id, k)}>{v}</Button>)}
                  </div>
                </div>
                <Button variant="ghost" className="text-destructive" onClick={() => del(open.id)}><Trash2 className="h-4 w-4" /> Supprimer la commande</Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
