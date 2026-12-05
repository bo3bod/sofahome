import { managerHead } from "@/lib/brand";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { KeyRound, Plus, Printer, Trash2, ArrowRightLeft, PackageMinus, PackagePlus, Save, UserCheck, Copy, Users } from "lucide-react";
import { db, useProducts, useSettings } from "@/lib/data";
import { cachedStoreName } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { KINDS, docTotal, nextNumber, printDocument, type Doc, type DocKind, type DocItem, useDocs, waLink, ordersWithoutDoc, orderToDocItems, isDuplicate, type OrderLike, useStaff, docPeople, STAFF_ROLES, SHIPPING_LABEL, type Staff, type StaffRole } from "@/lib/gestion";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/admin/fields";
import { DuplicatePinDialog } from "@/components/admin/DuplicatePinDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/docs/$kind")({
  beforeLoad: ({ params }) => { if (!(params.kind in KINDS)) throw notFound(); },
  head: ({ params }) => managerHead(KINDS[params.kind as DocKind]?.label ?? "Documents", "Gérez les documents commerciaux SOFAHOME."),
  component: DocsPage,
});

function DocsPage() {
  const kind = Route.useParams().kind as DocKind;
  const K = KINDS[kind];
  const qc = useQueryClient();
  const { data: all = [] } = useDocs();
  const { data: s } = useSettings();
  const [edit, setEdit] = useState<Partial<Doc> | null>(null);
  const [search, setSearch] = useState("");
  const [pickOpen, setPickOpen] = useState(false);
  const [pickSearch, setPickSearch] = useState("");
  const [pinDoc, setPinDoc] = useState<Doc | null>(null);
  const [pinChange, setPinChange] = useState(false);
  const [staffOpen, setStaffOpen] = useState(false);
  const [pickDriver, setPickDriver] = useState("");
  const [pickSales, setPickSales] = useState("");
  const { data: staff = [] } = useStaff();
  const { data: orders = [] } = useQuery({ queryKey: ["orders"], queryFn: async () => (await db.from("orders").select("*").order("created_at", { ascending: false }).limit(1000)).data as OrderLike[] });
  const pending = ordersWithoutDoc(orders, all, kind).filter((o) => !pickSearch || `${o.customer_name} ${o.phone} ${o.city}`.toLowerCase().includes(pickSearch.toLowerCase()));
  const list = all.filter((d) => d.kind === kind && (!search || `${d.number} ${d.customer_name} ${d.phone}`.toLowerCase().includes(search.toLowerCase())));
  const refresh = () => qc.invalidateQueries({ queryKey: ["documents"] });

  const print = async (d: Doc) => {
    printDocument({ title: KINDS[d.kind].title, number: d.number, date: new Date(d.doc_date).toLocaleDateString("fr-FR"), store: s?.store_name || cachedStoreName(),
      customer: { name: d.customer_name, phone: d.phone, city: d.city, address: d.address }, items: d.items, total: Number(d.total),
      extra: d.due_date ? `Échéance : ${new Date(d.due_date).toLocaleDateString("fr-FR")}` : d.notes, duplicate: isDuplicate(d), people: docPeople(d) });
    await db.from("documents").update({ print_count: (d.print_count ?? 0) + 1 }).eq("id", d.id);
    refresh();
  };
  const clearDup = (d: Doc) => setPinDoc(d);
  const fromOrder = async (o: OrderLike) => {
    const items = orderToDocItems(o.items, o.shipping);
    const driver = kind === "livraison" ? staff.find((x) => x.id === pickDriver) : undefined;
    const sales = kind === "livraison" ? staff.find((x) => x.id === pickSales) : undefined;
    const note = [`Commande du ${new Date(o.created_at).toLocaleDateString("fr-FR")}`, (o.notes ?? "").trim()].filter(Boolean).join(" — ");
    const due = kind === "facture" ? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) : null;
    const { data, error } = await db.from("documents").insert({ kind, number: nextNumber(kind, all), order_id: o.id, customer_name: o.customer_name, phone: o.phone, city: o.city, address: o.address, items, total: docTotal(items) || Number(o.total), status: K.statuses[1] ?? K.statuses[0], due_date: due, notes: note, driver_name: driver?.name ?? "", driver_phone: driver?.phone ?? "", sales_name: sales?.name ?? "", sales_phone: sales?.phone ?? "" }).select("*").single();
    if (error || !data) return toast.error(error?.message ?? "Erreur");
    setPickOpen(false); setPickSearch("");
    await print(data as unknown as Doc);
  };
  const wa = (d: Doc) => window.open(waLink(d.phone, `Bonjour ${d.customer_name},\n${KINDS[d.kind].title} N° ${d.number}\n${d.items.map((i) => `• ${i.title} × ${i.qty} — ${formatMAD(i.qty * i.price)}`).join("\n")}\nTotal : ${formatMAD(Number(d.total))}\n${s?.store_name || cachedStoreName()}`), "_blank");
  const convert = async (d: Doc, to: DocKind) => {
    const due = to === "facture" ? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) : null;
    const { error } = await db.from("documents").insert({ kind: to, number: nextNumber(to, all), customer_name: d.customer_name, phone: d.phone, city: d.city, address: d.address, items: d.items, total: d.total, status: KINDS[to].statuses[0], due_date: due, order_id: d.order_id ?? null, source_id: d.id, notes: `Depuis ${d.number}` });
    if (error) return toast.error(error.message);
    toast.success(`${KINDS[to].title} créé(e) — voir « ${KINDS[to].label} »`); refresh();
  };
  const del = async (d: Doc) => { if (!confirm(`Supprimer ${d.number} ?`)) return; await db.from("documents").delete().eq("id", d.id); refresh(); };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">{K.label}</h1>
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-48" />
          {(kind === "livraison" || kind === "facture") && <Button variant="outline" onClick={() => setPickOpen(true)}><UserCheck className="h-4 w-4" /> Client enregistré ({ordersWithoutDoc(orders, all, kind).length})</Button>}
          {kind === "livraison" && <Button variant="outline" onClick={() => setStaffOpen(true)}><Users className="h-4 w-4" /> Livreurs & commerciaux</Button>}
          <Button variant="outline" onClick={() => setPinChange(true)} title="Code secret DUPLICATA"><KeyRound className="h-4 w-4" /> Code secret</Button>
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
                <td className="p-3"><span className="rounded-full bg-muted px-2 py-1 text-xs capitalize">{d.status}</span>{isDuplicate(d) && <span className="ms-1 rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">DUPLICATA</span>}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    <Button size="icon" variant="outline" onClick={() => print(d)} aria-label="Imprimer"><Printer className="h-4 w-4" /></Button>
                    <Button size="icon" variant="outline" disabled={!d.phone} onClick={() => wa(d)} aria-label="WhatsApp"><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /></Button>
                    {isDuplicate(d) && <Button size="sm" variant="outline" onClick={() => clearDup(d)} title="Retirer DUPLICATA"><Copy className="h-3 w-3" /> Retirer duplicata</Button>}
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
      <DuplicatePinDialog open={!!pinDoc} onOpenChange={(o) => !o && setPinDoc(null)} mode="reset" docId={pinDoc?.id} docNumber={pinDoc?.number} onDone={refresh} />
      <DuplicatePinDialog open={pinChange} onOpenChange={setPinChange} mode="change" />
      <Sheet open={pickOpen} onOpenChange={setPickOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          <SheetHeader><SheetTitle>Clients sans {K.title.toLowerCase()}</SheetTitle></SheetHeader>
          {kind === "livraison" && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <StaffSelect role="livreur" staff={staff} value={pickDriver} onChange={setPickDriver} />
              <StaffSelect role="commercial" staff={staff} value={pickSales} onChange={setPickSales} />
            </div>
          )}
          <Input className="mt-4" placeholder="Nom, téléphone, ville..." value={pickSearch} onChange={(e) => setPickSearch(e.target.value)} />
          <div className="mt-3 divide-y rounded-xl border">
            {pending.map((o) => (
              <button key={o.id} type="button" onClick={() => fromOrder(o)} className="flex w-full items-center justify-between gap-3 p-3 text-start hover:bg-muted/50">
                <div className="min-w-0"><div className="truncate font-semibold">{o.customer_name}</div><div className="text-xs text-muted-foreground" dir="ltr">{o.phone} · {o.city}</div><div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString("fr-FR")}</div></div>
                <div className="flex shrink-0 items-center gap-2"><span className="font-bold text-price">{formatMAD(Number(o.total))}</span><Printer className="h-4 w-4" /></div>
              </button>
            ))}
            {!pending.length && <div className="p-8 text-center text-sm text-muted-foreground">Tous les clients ont déjà ce document</div>}
          </div>
        </SheetContent>
      </Sheet>
      <StaffManager open={staffOpen} onOpenChange={setStaffOpen} staff={staff} />
      <Editor doc={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); refresh(); }} />
    </div>
  );
}

const NONE = "__none__";
function StaffSelect({ role, staff, value, onChange }: { role: StaffRole; staff: Staff[]; value: string; onChange: (id: string) => void }) {
  const people = staff.filter((x) => x.role === role);
  return (
    <Field label={STAFF_ROLES[role]}>
      <Select value={value || NONE} onValueChange={(v) => onChange(v === NONE ? "" : v)}>
        <SelectTrigger aria-label={STAFF_ROLES[role]}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>Aucun</SelectItem>
          {people.map((x) => <SelectItem key={x.id} value={x.id}>{x.name}{x.phone ? ` — ${x.phone}` : ""}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  );
}

function StaffManager({ open, onOpenChange, staff }: { open: boolean; onOpenChange: (v: boolean) => void; staff: Staff[] }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Record<StaffRole, { name: string; phone: string }>>({ livreur: { name: "", phone: "" }, commercial: { name: "", phone: "" } });
  const refresh = () => qc.invalidateQueries({ queryKey: ["staff_members"] });
  const add = async (role: StaffRole) => {
    const name = draft[role].name.trim();
    if (!name) return toast.error("Saisissez un nom");
    const { error } = await db.from("staff_members").insert({ role, name, phone: draft[role].phone.trim() });
    if (error) return toast.error(error.message);
    setDraft({ ...draft, [role]: { name: "", phone: "" } }); refresh();
  };
  const remove = async (x: Staff) => {
    if (!confirm(`Supprimer ${x.name} ?`)) return;
    const { error } = await db.from("staff_members").delete().eq("id", x.id);
    if (error) return toast.error(error.message);
    refresh();
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader><SheetTitle>Livreurs & commerciaux</SheetTitle></SheetHeader>
        <div className="mt-4 space-y-6">
          {(Object.keys(STAFF_ROLES) as StaffRole[]).map((role) => (
            <div key={role} className="space-y-2">
              <div className="font-semibold">{STAFF_ROLES[role]}s</div>
              <div className="divide-y rounded-xl border">
                {staff.filter((x) => x.role === role).map((x) => (
                  <div key={x.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0"><div className="truncate font-semibold">{x.name}</div><div className="text-xs text-muted-foreground" dir="ltr">{x.phone || "—"}</div></div>
                    <Button size="icon" variant="ghost" className="shrink-0 text-destructive" onClick={() => remove(x)} aria-label={`Supprimer ${x.name}`}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
                {!staff.some((x) => x.role === role) && <div className="p-4 text-center text-sm text-muted-foreground">Aucun {STAFF_ROLES[role].toLowerCase()} enregistré</div>}
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
                <Input placeholder="Nom" aria-label={`Nom du ${STAFF_ROLES[role].toLowerCase()}`} value={draft[role].name} onChange={(e) => setDraft({ ...draft, [role]: { ...draft[role], name: e.target.value } })} />
                <Input placeholder="Téléphone" dir="ltr" inputMode="tel" aria-label={`Téléphone du ${STAFF_ROLES[role].toLowerCase()}`} value={draft[role].phone} onChange={(e) => setDraft({ ...draft, [role]: { ...draft[role], phone: e.target.value } })} />
                <Button size="icon" onClick={() => add(role)} aria-label={`Ajouter un ${STAFF_ROLES[role].toLowerCase()}`}><Plus className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Editor({ doc, onClose, onSaved }: { doc: Partial<Doc> | null; onClose: () => void; onSaved: () => void }) {
  const { data: products = [] } = useProducts();
  const { data: staff = [] } = useStaff();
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
            {d.kind === "livraison" && (["livreur", "commercial"] as StaffRole[]).map((role) => {
              const nameKey = role === "livreur" ? "driver_name" : "sales_name";
              const phoneKey = role === "livreur" ? "driver_phone" : "sales_phone";
              const current = staff.find((x) => x.role === role && x.name === d[nameKey] && x.phone === (d[phoneKey] ?? ""));
              return (
                <div key={role} className="space-y-1">
                  <StaffSelect role={role} staff={staff} value={current?.id ?? ""} onChange={(id) => { const x = staff.find((y) => y.id === id); setD({ ...d, [nameKey]: x?.name ?? "", [phoneKey]: x?.phone ?? "" }); }} />
                  {d[nameKey] && <p className="text-[11px] text-muted-foreground">{d[nameKey]}{d[phoneKey] ? <span dir="ltr"> — {d[phoneKey]}</span> : null}</p>}
                </div>
              );
            })}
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
              {!items.some((i) => i.title === SHIPPING_LABEL) && <Button size="sm" variant="outline" onClick={() => setItems([...items, { title: SHIPPING_LABEL, qty: 1, price: 0 }])}><Plus className="h-4 w-4" /> {SHIPPING_LABEL}</Button>}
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
