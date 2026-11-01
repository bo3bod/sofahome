import { managerHead } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Printer } from "lucide-react";
import { useSettings } from "@/lib/data";
import { cachedStoreName } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { ageBucket, invoiceDue, printDocument, useDocs, usePayments } from "@/lib/gestion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/admin/fields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/releves")({ head: () => managerHead("Relevés et balance âgée", "Consultez les relevés clients et la balance âgée SOFAHOME."), component: Releves });

const BUCKETS = ["Non échu", "1–30 j", "31–60 j", "61–90 j", "+90 j"];

function Releves() {
  const { data: docs = [] } = useDocs();
  const { data: pays = [] } = usePayments();
  const { data: s } = useSettings();
  const invoices = docs.filter((d) => d.kind === "facture" && d.status !== "annulée");
  const avoirs = docs.filter((d) => d.kind === "avoir");
  const clients = Array.from(new Set([...invoices, ...avoirs].map((d) => d.customer_name).filter(Boolean)));
  const [client, setClient] = useState("");

  const rows = clients.map((c) => {
    const b = [0, 0, 0, 0, 0];
    invoices.filter((i) => i.customer_name === c).forEach((i) => { const due = invoiceDue(i, pays); if (due > 0) b[ageBucket(i.due_date)] += due; });
    const credit = avoirs.filter((a) => a.customer_name === c).reduce((t, a) => t + Number(a.total), 0);
    return { c, b, credit, total: b.reduce((x, y) => x + y, 0) - credit };
  });

  const lines = client ? [
    ...invoices.filter((i) => i.customer_name === client).map((i) => ({ date: i.doc_date, label: `Facture ${i.number}`, debit: Number(i.total), credit: 0 })),
    ...avoirs.filter((a) => a.customer_name === client).map((a) => ({ date: a.doc_date, label: `Avoir ${a.number}`, debit: 0, credit: Number(a.total) })),
    ...pays.filter((p) => p.customer_name === client).map((p) => ({ date: p.paid_at, label: `Encaissement ${p.method}`, debit: 0, credit: Number(p.amount) })),
  ].sort((a, b) => a.date.localeCompare(b.date)) : [];
  let run = 0;
  const withBal = lines.map((l) => ({ ...l, bal: (run += l.debit - l.credit) }));

  const printReleve = () => printDocument({ title: "Relevé de compte", number: client, date: new Date().toLocaleDateString("fr-FR"), store: s?.store_name || cachedStoreName(),
    customer: { name: client, phone: "", city: "", address: "" },
    items: withBal.map((l) => ({ title: `${new Date(l.date).toLocaleDateString("fr-FR")} — ${l.label}`, qty: 1, price: l.debit - l.credit })), total: run, extra: "Solde restant dû" });
  const printBalance = () => printDocument({ title: "Balance âgée", number: new Date().toLocaleDateString("fr-FR"), date: "", store: s?.store_name || cachedStoreName(),
    customer: { name: "Tous les clients", phone: "", city: "", address: "" },
    items: rows.map((r) => ({ title: r.c, detail: BUCKETS.map((n, i) => `${n}: ${formatMAD(r.b[i])}`).join(" · "), qty: 1, price: r.total })), total: rows.reduce((t, r) => t + r.total, 0) });

  return (
    <div className="space-y-5">
      <h1 className="font-display text-3xl font-bold">Relevés & balance âgée</h1>
      <Card title="Balance âgée" actions={<Button size="sm" variant="outline" onClick={printBalance}><Printer className="h-4 w-4" /> Imprimer</Button>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted text-muted-foreground"><tr>{["Client", ...BUCKETS, "Avoirs", "Solde"].map((h) => <th key={h} className="p-2 text-start font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.c} className="cursor-pointer hover:bg-muted/50" onClick={() => setClient(r.c)}>
                  <td className="p-2 font-semibold">{r.c}</td>
                  {r.b.map((v, i) => <td key={i} className={`whitespace-nowrap p-2 ${i >= 2 && v > 0 ? "font-bold text-destructive" : ""}`}>{formatMAD(v)}</td>)}
                  <td className="whitespace-nowrap p-2">{formatMAD(r.credit)}</td>
                  <td className="whitespace-nowrap p-2 font-bold">{formatMAD(r.total)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Aucune facture</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Relevé de compte client" actions={client ? <Button size="sm" variant="outline" onClick={printReleve}><Printer className="h-4 w-4" /> Imprimer</Button> : undefined}>
        <Select value={client} onValueChange={setClient}>
          <SelectTrigger className="mb-4 w-64"><SelectValue placeholder="Choisir un client" /></SelectTrigger>
          <SelectContent>{clients.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
        {client && (
          <table className="w-full text-sm">
            <thead className="bg-muted text-muted-foreground"><tr>{["Date", "Libellé", "Débit", "Crédit", "Solde"].map((h) => <th key={h} className="p-2 text-start font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y">
              {withBal.map((l, i) => (
                <tr key={i}><td className="p-2 text-xs">{new Date(l.date).toLocaleDateString("fr-FR")}</td><td className="p-2">{l.label}</td><td className="p-2">{l.debit ? formatMAD(l.debit) : ""}</td><td className="p-2">{l.credit ? formatMAD(l.credit) : ""}</td><td className="p-2 font-bold">{formatMAD(l.bal)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
