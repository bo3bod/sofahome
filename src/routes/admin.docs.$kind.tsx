import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Printer, Trash2, ArrowRightLeft, PackageMinus, PackagePlus, Save } from "lucide-react";
import { db, useProducts, useSettings } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { KINDS, docTotal, nextNumber, printDocument, type Doc, type DocKind, type DocItem } from "@/lib/gestion";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/admin/fields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/docs/$kind")({
  beforeLoad: ({ params }) => { if (!(params.kind in KINDS)) throw notFound(); },
  component: DocsPage,
});

export const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "212")}?text=${encodeURIComponent(text)}`;

export function useDocs() {
  return useQuery({ queryKey: ["documents"], queryFn: async () => ((await db.from("documents").select("*").order("created_at", { ascending: false })).data ?? []) as Doc[] });
}

function DocsPage() {
  const kind = Route.useParams().kind as DocKind;
  const K = KINDS[kind];
  const qc = useQueryClient();
  const { data: all = [] } = useDocs();
  const { data: s } = useSettings();
  const [edit, setEdit] = useState<Partial<Doc> | null>(null);
  const [search, setSearch] = useState("");
  const list = all.filter((d) => d.kind === kind && (!search || `${d.number} ${d.customer_name} ${d.phone}`.toLowerCase().includes(search.toLowerCase())));
  const refresh = () => qc.invalidateQueries({ queryKey: ["documents"] });

  const print = (d: Doc) => printDocument({ title: KINDS[d.kind].title, number: d.number, date: new Date(d.doc_date).toLocaleDateString("fr-FR"), store: s?.store_name ?? "SOFAMAROC",
    customer: { name: d.customer_name, phone: d.phone, city: d.city, address: d.address }, items: d.items, total: Number(d.total),
    extra: d.due_date ? `Échéance : ${new Date(d.due_date).toLocaleDateString("fr-FR")}` : d.notes });
  const wa = (d: Doc) => window.open(waLink(d.phone, `Bonjour ${d.customer_name},\n${KINDS[d.kind].title} N° ${d.number}\n${d.items.map((i) => `• ${i.title} × ${i.qty} — ${formatMAD(i.qty * i.price)}`).join("\n")}\nTotal : ${formatMAD(Number(d.total))}\n${s?.store_name ?? "SOFAMAROC"}`), "_blank");
  const convert = async (d: Doc, to: DocKind) => {
    const due = to === "facture" ? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) : null;
    const { error } = await db.from("documents").insert({ kind: to, number: nextNumber(to, all), customer_name: d.customer_name, phone: d.phone, city: d.city, address: d.address, items: d.items, total: d.total, status: KINDS[to].statuses[0], due_date: due, source_id: d.id, notes: `Depuis ${d.number}` });
    if (error) return toast.error(error.message);
    toast.success(`${KINDS[to].title} créé(e) — voir « ${KINDS[to].label} »`); refresh();
  };
  const del = async (d: Doc) => { if (!confirm(`Supprimer ${d.number} ?`)) return; await db.from("documents").delete().eq("id", d.id); refresh(); };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">{K.label}</h1>
        <div className="flex gap-2">
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
          <Button onClick={() => setEdit({ kind, number: nextNumber(kind, all), items: [], status: K.statuses[0], doc_date: new Date().toISOString().slice(0, 10), due_date: kind === "facture" ? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) : null })}><Plus className="h-4 w-4" /> Nouveau</Button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground"><tr>{["N°", "Client", "Date", ...(kind === "facture" ? ["Échéance"] : []), "Total", "Statut", "Actions"].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {list.map((d) => (
              <tr key={d.id} className="hover:bg-muted/50">
                <td className="cursor-pointer p-3 font-mono text-xs" onClick={() => setEdit(d)}>{d.number}</td>
                <td className="cursor-pointer p-3 font-semibold" onClick={() => setEdit(d)}>{d.customer_name || "—"}</td>
                <td className="p-3 text-xs">{new Date(d.doc_date).toLocaleDateString("fr-FR")}</td>
                {kind === "facture" && <td className="p-3 text-xs">{d.due_date ? new Date(d.due_date).toLocaleDateString("fr-FR") : "—"}</td>}
                <td className="whitespace-nowrap p-3 font-bold">{formatMAD(Number(d.total))}</td>
                <td className="p-3"><span className="rounded-full bg-muted px-2 py-1 text-xs capitalize">{d.status}</span></td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    <Button size="icon" variant="outline" onClick={() => print(d)} aria-label="Imprimer"><Printer className="h-4 w-4" /></Button>
                    <Button size="icon" variant="outline" disabled={!d.phone} onClick={() => wa(d)} aria-label="WhatsApp"><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /></Button>
                    {K.convert.map((to) => <Button key={to} size="sm" variant="outline" onClick={() => convert(d, to)}><ArrowRightLeft className="h-3 w-3" /> {KINDS[to].title}</Button>)}
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(d)} aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={8} className="p-10 text-center text-muted-foreground">Aucun document</td></tr>}
          </tbody>
        </table>
      </div>
      <Editor doc={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); refresh(); }} />
    </div>
  );
}

function Editor({ doc, onClose, onSaved }: { doc: Partial<Doc> | null; onClose: () => void; onSaved: () => void }) {
  const { data: products = [] } = useProducts();
  const qc = useQueryClient();
  const [d, setD] = useState<Partial<Doc> | null>(doc);
  const [last, setLast] = useState(doc);
  if (doc !== last) { setLast(doc); setD(doc); }
  if (!d) return <Sheet open={false} onOpenChange={onClose}><SheetContent /></Sheet>;
  const K = KINDS[d.kind as DocKind];
  const items = (d.items ?? []) as DocItem[];
  const setItems = (it: DocItem[]) => setD({ ...d, items: it });
  const set = (k: keyof Doc, v: any) => setD({ ...d, [k]: v });

  const save = async () => {
    const row = { ...d, items, total: docTotal(items) };
    const { error } = d.id ? await db.from("documents").update(row).eq("id", d.id) : await db.from("documents").insert(row);
    if (error) return toast.error(error.message);
    toast.success("Enregistré"); onSaved();
  };
  const moveStock = async (sign: 1 | -1) => {
    for (const i of items.filter((x) => x.product_id)) {
      const p: any = products.find((x) => x.id === i.product_id);
      if (!p) continue;
      await db.from("products").update({ stock: (p.stock ?? 0) + sign * i.qty }).eq("id", p.id);
      await db.from("stock_movements").insert({ product_id: p.id, qty: sign * i.qty, reason: `${K.title} ${d.number}` });
    }
    qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["stock_movements"] });
    toast.success(sign < 0 ? "Stock diminué" : "Stock augmenté");
  };

  return (
    <Sheet open onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader><SheetTitle>{K.title} {d.number}</SheetTitle></SheetHeader>
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Client"><Input value={d.customer_name ?? ""} onChange={(e) => set("customer_name", e.target.value)} /></Field>
            <Field label="Téléphone"><Input dir="ltr" value={d.phone ?? ""} onChange={(e) => set("phone", e.target.value)} /></Field>
            <Field label="Ville"><Input value={d.city ?? ""} onChange={(e) => set("city", e.target.value)} /></Field>
            <Field label="Adresse"><Input value={d.address ?? ""} onChange={(e) => set("address", e.target.value)} /></Field>
            <Field label="Date"><Input type="date" value={d.doc_date ?? ""} onChange={(e) => set("doc_date", e.target.value)} /></Field>
            {d.kind === "facture" && <Field label="Échéance"><Input type="date" value={d.due_date ?? ""} onChange={(e) => set("due_date", e.target.value || null)} /></Field>}
            <Field label="Statut">
              <Select value={d.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{K.statuses.map((x) => <SelectItem key={x} value={x} className="capitalize">{x}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
          <div className="space-y-2">
            <div className="font-semibold">Lignes</div>
            {items.map((i, k) => (
              <div key={k} className="grid grid-cols-[1fr_70px_110px_auto] gap-2">
                <Input value={i.title} placeholder="Désignation" onChange={(e) => setItems(items.map((x, j) => (j === k ? { ...x, title: e.target.value } : x)))} />
                <Input type="number" min={1} value={i.qty} onChange={(e) => setItems(items.map((x, j) => (j === k ? { ...x, qty: Number(e.target.value) } : x)))} />
                <Input type="number" value={i.price} onChange={(e) => setItems(items.map((x, j) => (j === k ? { ...x, price: Number(e.target.value) } : x)))} />
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setItems(items.filter((_, j) => j !== k))}><Trash2 className="h-4 w-4" /></Button>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Select value="" onValueChange={(id) => { const p = products.find((x) => x.id === id); if (p) setItems([...items, { title: p.title, qty: 1, price: Number(p.price), product_id: p.id }]); }}>
                <SelectTrigger className="w-60"><SelectValue placeholder="+ Ajouter un produit" /></SelectTrigger>
                <SelectContent>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}</SelectContent>
              </Select>
              <Button size="sm" variant="outline" onClick={() => setItems([...items, { title: "", qty: 1, price: 0 }])}><Plus className="h-4 w-4" /> Ligne libre</Button>
            </div>
            <div className="text-right text-lg font-bold">Total : <span className="text-price">{formatMAD(docTotal(items))}</span></div>
          </div>
          <Field label="Notes"><Textarea value={d.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></Field>
          <div className="flex flex-wrap gap-2">
            <Button onClick={save}><Save className="h-4 w-4" /> Enregistrer</Button>
            {d.kind === "livraison" && <Button variant="outline" onClick={() => moveStock(-1)}><PackageMinus className="h-4 w-4" /> Sortir du stock</Button>}
            {d.kind === "retour" && <Button variant="outline" onClick={() => moveStock(1)}><PackagePlus className="h-4 w-4" /> Remettre en stock</Button>}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
