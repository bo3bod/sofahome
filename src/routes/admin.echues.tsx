import { managerHead } from "@/lib/brand";
import { cachedStoreName } from "@/lib/data";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Printer, Banknote } from "lucide-react";
import { useSettings } from "@/lib/data";
import { formatMAD } from "@/lib/pricing";
import { invoiceDue, printDocument, useDocs, usePayments, waLink } from "@/lib/gestion";
import { WhatsAppIcon } from "@/components/site/BrandIcons";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/echues")({ head: () => managerHead("Factures échues", "Consultez les factures échues de SOFAHOME."), component: Echues });

function Echues() {
  const { data: docs = [] } = useDocs();
  const { data: pays = [] } = usePayments();
  const { data: s } = useSettings();
  const today = new Date().toISOString().slice(0, 10);
  const list = docs
    .filter((d) => d.kind === "facture" && d.status !== "annulée" && d.due_date && d.due_date < today)
    .map((d) => ({ d, due: invoiceDue(d, pays), days: Math.floor((Date.now() - new Date(d.due_date!).getTime()) / 86400000) }))
    .filter((x) => x.due > 0)
    .sort((a, b) => b.days - a.days);
  const total = list.reduce((t, x) => t + x.due, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Factures échues</h1>
        <div className="flex items-center gap-2 rounded-xl bg-destructive/10 px-4 py-2 font-bold text-destructive"><AlertTriangle className="h-4 w-4" /> {list.length} · {formatMAD(total)}</div>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-muted-foreground"><tr>{["Facture", "Client", "Échéance", "Retard", "Reste dû", "Actions"].map((h) => <th key={h} className="p-3 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {list.map(({ d, due, days }) => (
              <tr key={d.id}>
                <td className="p-3 font-mono text-xs">{d.number}</td>
                <td className="p-3 font-semibold">{d.customer_name}</td>
                <td className="p-3 text-xs">{new Date(d.due_date!).toLocaleDateString("fr-FR")}</td>
                <td className="p-3 font-bold text-destructive">{days} j</td>
                <td className="whitespace-nowrap p-3 font-bold">{formatMAD(due)}</td>
                <td className="p-3"><div className="flex gap-1">
                  <Button size="icon" variant="outline" disabled={!d.phone} aria-label="Relance WhatsApp" onClick={() => window.open(waLink(d.phone, `Bonjour ${d.customer_name},\nNous vous rappelons que la facture N° ${d.number} est échue depuis ${days} jours.\nReste à payer : ${formatMAD(due)}.\nMerci — ${s?.store_name || cachedStoreName()}`), "_blank")}><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /></Button>
                  <Button size="icon" variant="outline" aria-label="Imprimer" onClick={() => printDocument({ title: "Relance — Facture échue", number: d.number, date: new Date().toLocaleDateString("fr-FR"), store: s?.store_name || cachedStoreName(), customer: { name: d.customer_name, phone: d.phone, city: d.city, address: d.address }, items: d.items, total: due, extra: `Échue depuis ${days} jours` })}><Printer className="h-4 w-4" /></Button>
                  <Link to="/admin/encaissements"><Button size="sm"><Banknote className="h-4 w-4" /> Encaisser</Button></Link>
                </div></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">Aucune facture échue</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
