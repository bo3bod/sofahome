import { Truck, CreditCard, BadgeCheck, RotateCcw, Package, Headset, Medal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Item = { icon: LucideIcon; title: string; text: string };

const ITEMS: Item[] = [
  { icon: Truck, title: "Livraison rapide", text: "Partout au Maroc en 1–3 jours" },
  { icon: CreditCard, title: "Paiement sécurisé", text: "Carte, CMI ou espèce à la livraison" },
  { icon: BadgeCheck, title: "Garantie 1 an", text: "Produits certifiés ISO et TSE (E1) selon les normes Européennes" },
  { icon: RotateCcw, title: "Satisfait ou remboursé", text: "Retour facile sous 14 jours" },
  { icon: Package, title: "Emballage anti-choc", text: "Protection maximale pendant le transport" },
  { icon: Headset, title: "Service client", text: "Réponse rapide via WhatsApp" },
];

export function TrustBadges() {
  return (
    <div className="mt-4">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="group flex items-start gap-3 rounded-xl border bg-muted/50 p-3.5 transition hover:border-brand/40 hover:bg-muted">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand/25 bg-accent text-brand transition group-hover:scale-105">
              <Icon className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-bold uppercase tracking-wide">{title}</span>
              <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{text}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-header px-4 py-3.5 text-header-foreground">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-header-foreground/25 bg-brand text-primary-foreground">
          <Medal className="h-5 w-5" strokeWidth={1.6} />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-bold uppercase tracking-wide">Meilleur prix au Maroc</span>
          <span className="mt-0.5 block text-xs leading-snug opacity-70">Le meilleur rapport qualité-prix garanti</span>
        </span>
        <span className="ml-auto hidden shrink-0 rounded-full bg-brand px-3 py-1 text-[11px] font-bold text-primary-foreground sm:block">Garanti</span>
      </div>
    </div>
  );
}
