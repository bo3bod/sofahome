import { Banknote } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type Customer = { customer_name: string; phone: string; city: string; address: string };

export function CustomerForm({
  onSubmit,
  submitLabel,
  submitStyle,
  busy,
}: {
  onSubmit: (c: Customer) => void;
  submitLabel: string;
  submitStyle?: React.CSSProperties;
  busy?: boolean;
}) {
  const [c, setC] = useState<Customer>({ customer_name: "", phone: "", city: "", address: "" });
  const f = (k: keyof Customer) => (e: React.ChangeEvent<HTMLInputElement>) => setC({ ...c, [k]: e.target.value });
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(c);
      }}
    >
      <div className="space-y-1.5"><Label htmlFor="cf-customer_name">Nom complet</Label><Input id="cf-customer_name" required value={c.customer_name} onChange={f("customer_name")} maxLength={120} /></div>
      <div className="space-y-1.5"><Label htmlFor="cf-phone">Numéro de téléphone</Label><Input id="cf-phone" required type="tel" dir="ltr" className="text-right" value={c.phone} onChange={f("phone")} maxLength={30} /></div>
      <div className="space-y-1.5"><Label htmlFor="cf-city">Ville</Label><Input id="cf-city" required value={c.city} onChange={f("city")} maxLength={80} /></div>
      <div className="space-y-1.5"><Label htmlFor="cf-address">Titre</Label><Input id="cf-address" required value={c.address} onChange={f("address")} maxLength={300} /></div>
      <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm"><Banknote className="h-4 w-4" strokeWidth={1.5} /> Paiement à la livraison</div>
      <button type="submit" disabled={busy} className="w-full rounded-xl py-3.5 text-base font-bold shadow-soft transition hover:opacity-90 disabled:opacity-60" style={submitStyle}>
        {busy ? "Envoi en cours..." : submitLabel}
      </button>
    </form>
  );
}
