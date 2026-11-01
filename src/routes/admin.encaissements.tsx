import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Printer, Trash2 } from "lucide-react";
import { db, useSettings } from "@/lib/data";
import { cachedStoreName } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { invoiceDue, printDocument, useDocs, usePayments } from "@/lib/gestion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Field } from "@/components/admin/fields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/encaissements")({ head: () => managerHead("Encaissements clients", "Gérez les encaissements clients SOFAHOME."), component: Encaissements });

const METHODS = ["Espèces", "Virement", "Chèque", "Carte"];

function Encaissements() {
  const qc = useQueryClient();
  const { data: docs = [] } = useDocs();
  const { data: pays = [] } = usePayments();
  const { data: s } = useSettings();
  const invoices = docs.filter((d) => d.kind === "facture" && d.status !== "annulée");
  const [f, setF] = useState({ invoice_id: "", amount: 0, method: "Espèces", paid_at: new Date().toISOString().slice(0, 10), notes: "" });

  const add = async () => {
    const inv = invoices.find((i) => i.id === f.invoice_id);
    if (!f.amount) return toast.error("Montant requis");
    const { error } = await db.from("payments").insert({ ...f, invoice_id: f.invoice_id || null, customer_name: inv?.customer_name ?? "" });
    if (error) return toast.error(error.message);
    toast.success("Encaissement enregistré");
    setF({ ...f, amount: 0, notes: "" });
    qc.invalidateQueries({ queryKey: ["payments"] });
  };
  const del = async (id: string) => { if (!confirm("Supprimer ?")) return; await db.from("payments").delete().eq("id", id); qc.invalidateQueries({ queryKey: ["payments"] }); };
  const receipt = (p: any) => {
    const inv = invoices.find((i) => i.id === p.invoice_id);
    printDocument({ title: "Reçu d'encaissement", number: p.id.slice(0, 8).toUpperCase(), date: new Date(p.paid_at).toLocaleDateString("fr-FR"), store: s?.store_name || cachedStoreName(),
      customer: { name: p.customer_name, phone: inv?.phone ?? "", city: inv?.city ?? "", address: inv?.address ?? "" },
      items: [{ title: `Règlement ${inv ? `facture ${inv.number}` : ""} — ${p.method}`, qty: 1, price: Number(p.amount) }], total: Number(p.amount) });
  };
  const total = pays.reduce((t, p) => t + Number(p.amount), 0);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-3xl font-bold">Encaissements clients</h1>
      <Card title="Nouvel encaissement">
        <div className="grid gap-3 md:grid-cols-5">
          <Field label="Facture">
            <Select value={f.invoice_id} onValueChange={(v) => { const inv = invoices.find((i) => i.id === v); setF({ ...f, invoice_id: v, amount: inv ? Math.max(0, invoiceDue(inv, pays)) : f.amount }); }}>
              <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
              <SelectContent>{invoices.map((i) => <SelectItem key={i.id} value={i.id}>{i.number} — {i.customer_name} ({formatMAD(invoiceDue(i, pays))})</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Montant (MAD)"><Input type="number" value={f.amount} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></Field>
          <Field label="Mode">
            <Select value={f.method} onValueChange={(v) => setF({ ...f, method: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select>
          </Field>
          <Field label="Date"><Input type="date" value={f.paid_at} onChange={(e) => setF({ ...f, paid_at: e.target.value })} /></Field>
          <div className="flex items-end"><Button className="w-full" onClick={add}><Plus className="h-4 w-4" /> Encaisser</Button></div>
        </div>
      </Card>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground"><tr>{["Date", "Client", "Facture", "Mode", "Montant", ""].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {pays.map((p) => (
              <tr key={p.id}>
                <td className="p-3 text-xs">{new Date(p.paid_at).toLocaleDateString("fr-FR")}</td>
                <td className="p-3 font-semibold">{p.customer_name || "—"}</td>
                <td className="p-3 font-mono text-xs">{invoices.find((i) => i.id === p.invoice_id)?.number ?? "—"}</td>
                <td className="p-3">{p.method}</td>
                <td className="whitespace-nowrap p-3 font-bold">{formatMAD(Number(p.amount))}</td>
                <td className="p-3"><div className="flex gap-1">
                  <Button size="icon" variant="outline" onClick={() => receipt(p)} aria-label="Imprimer"><Printer className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(p.id)} aria-label="Supprimer"><Trash2 className="h-4 w-4" /></Button>
                </div></td>
              </tr>
            ))}
            {!pays.length && <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">Aucun encaissement</td></tr>}
          </tbody>
          <tfoot><tr className="bg-muted font-bold"><td colSpan={4} className="p-3">Total encaissé</td><td className="p-3">{formatMAD(total)}</td><td /></tr></tfoot>
        </table>
      </div>
    </div>
  );
}
