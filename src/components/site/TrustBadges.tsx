import { Truck, CreditCard, ShieldCheck, Smile, Package, Headset, BadgePercent } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSettings } from "@/lib/data";

type Item = { icon: LucideIcon; title: string; text: string };

const ITEMS: Item[] = [
  { icon: Truck, title: "Livraison rapide", text: "Partout au Maroc en 1–3 jours" },
  { icon: CreditCard, title: "Paiement sécurisé", text: "Carte, CMI ou espèce à la livraison" },
  { icon: ShieldCheck, title: "Garantie 1 an", text: "Produits certifiés ISO et TSE (E1) selon les normes Européennes" },
  { icon: Smile, title: "Satisfait ou remboursé", text: "Retour facile sous 14 jours" },
  { icon: Package, title: "Emballage anti-choc", text: "Protection maximale pendant le transport" },
  { icon: Headset, title: "Service client", text: "Réponse rapide via WhatsApp" },
  { icon: BadgePercent, title: "Meilleur prix au Maroc", text: "Qualité premium au juste prix" },
];

export function TrustBadges() {
  const { data: s } = useSettings();
  const name = s?.store_name || "SOFAMAROC";
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="rounded-2xl border bg-card p-6 md:p-8">
        <h2 className="mb-8 font-display text-2xl font-bold">Pourquoi choisir {name} ?</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="group flex flex-col items-center text-center">
              <Icon className="mb-3 h-8 w-8 text-brand transition group-hover:scale-110" strokeWidth={1.5} />
              <span className="text-base font-bold leading-tight md:text-lg">{title}</span>
              <span className="mt-1.5 text-xs leading-snug text-muted-foreground md:text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
