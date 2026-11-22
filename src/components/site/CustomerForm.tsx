import { Banknote, Check, Home, MapPin, Phone, UserRound } from "lucide-react";
import { useState, type CSSProperties, type ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CHECKOUT_COPY, type CheckoutCopy } from "@/lib/checkoutCopy";

export type Customer = { customer_name: string; phone: string; city: string; address: string };
export function CustomerForm({ onSubmit, submitLabel, submitStyle, busy, copy = CHECKOUT_COPY }: {
  onSubmit: (c: Customer) => void; submitLabel: string; submitStyle?: CSSProperties; busy?: boolean; copy?: CheckoutCopy;
}) {
  const [c, setC] = useState<Customer>({ customer_name: "", phone: "", city: "", address: "" });
  const f = (k: keyof Customer) => (e: ChangeEvent<HTMLInputElement>) => setC({ ...c, [k]: e.target.value });
  const fields = [
    { key: "customer_name" as const, label: copy.name, placeholder: copy.namePlaceholder, icon: UserRound, autocomplete: "name", max: 120, type: "text" },
    { key: "phone" as const, label: copy.phone, placeholder: copy.phonePlaceholder, icon: Phone, autocomplete: "tel", max: 30, type: "tel" },
    { key: "city" as const, label: copy.city, placeholder: copy.cityPlaceholder, icon: MapPin, autocomplete: "address-level2", max: 80, type: "text" },
    { key: "address" as const, label: copy.address, placeholder: copy.addressPlaceholder, icon: Home, autocomplete: "street-address", max: 300, type: "text" },
  ];
  return <form className="space-y-4 sm:space-y-5" onSubmit={(e) => { e.preventDefault(); onSubmit(c); }}>
    <section className="checkout-panel space-y-2.5 p-4 sm:p-6">
      <h1 className="checkout-heading mb-3 flex items-center gap-3"><MapPin className="h-7 w-7 shrink-0 text-brand" /><span className="min-w-0">{copy.informationTitle}</span></h1>
      {fields.map(({ key, label, placeholder, icon: Icon, autocomplete, max, type }) => <div key={key} className="space-y-1.5">
        <Label htmlFor={`cf-${key}`} className="text-sm font-bold sm:text-base">{label} <span className="text-brand" aria-hidden="true">*</span></Label>
        <div className="relative"><Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2" />
          <Input id={`cf-${key}`} required type={type} autoComplete={autocomplete} placeholder={placeholder} value={c[key]} onChange={f(key)} maxLength={max} className="h-10 rounded-lg border-input bg-background pl-10 text-base shadow-none sm:h-11" />
        </div>
      </div>)}
    </section>
    <div className="flex items-center gap-4 rounded-xl bg-brand/5 px-4 py-4 sm:px-6">
      <Banknote className="h-12 w-12 shrink-0 text-brand" strokeWidth={1.5} />
      <div className="min-w-0 border-l border-brand/50 pl-4"><h2 className="checkout-heading text-lg">{copy.paymentTitle}</h2><p className="mt-1 text-sm leading-snug sm:text-base">{copy.paymentDescription}</p></div>
    </div>
    <Button type="submit" disabled={busy} className="h-auto min-h-12 w-full whitespace-normal rounded-xl bg-brand px-3 py-3 text-center text-lg font-bold text-primary-foreground hover:bg-brand/90 sm:text-xl" style={submitStyle}>
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-foreground text-brand"><Check className="h-4 w-4" strokeWidth={3} /></span>
      {busy ? copy.submitting : submitLabel}
    </Button>
  </form>;
}
