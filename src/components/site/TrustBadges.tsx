import { Truck, CreditCard, ShieldCheck, Smile, Package, Headset, BadgePercent, Star, MapPin, Wrench, Clock, Gift, Heart, Award } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSettings, cachedStoreName } from "@/lib/data";

export const TRUST_ICONS: Record<string, LucideIcon> = { truck: Truck, card: CreditCard, shield: ShieldCheck, smile: Smile, package: Package, headset: Headset, percent: BadgePercent, star: Star, pin: MapPin, wrench: Wrench, clock: Clock, gift: Gift, heart: Heart, award: Award };

export type TrustItem = { icon: string; title: string; text: string };
export const DEFAULT_TRUST_TITLE = "Pourquoi choisir {nom} ?";
export const DEFAULT_TRUST: TrustItem[] = [
  { icon: "truck", title: "Livraison rapide", text: "Partout au Maroc en 1–3 jours" },
  { icon: "card", title: "Paiement sécurisé", text: "Carte, CMI ou espèce à la livraison" },
  { icon: "shield", title: "Garantie 10 ans", text: "Produits certifiés ISO et TSE (E1) selon les normes Européennes" },
  { icon: "smile", title: "Satisfait ou remboursé", text: "Retour facile sous 14 jours" },
  { icon: "package", title: "Emballage anti-choc", text: "Protection maximale pendant le transport" },
  { icon: "headset", title: "Service client", text: "Réponse rapide via WhatsApp" },
  { icon: "percent", title: "Meilleur prix au Maroc", text: "Qualité premium au juste prix" },
];

export function TrustBadges() {
  const { data: s } = useSettings();
  const name = s?.store_name || cachedStoreName();
  const items = s?.trust_items ?? DEFAULT_TRUST;
  const title = (s?.trust_title ?? DEFAULT_TRUST_TITLE).replace("{nom}", name);
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="rounded-2xl border bg-card p-6 md:p-8">
        {title && <h2 className="mb-8 font-display text-2xl font-bold">{title}</h2>}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {items.map((it, i) => {
            const Icon = TRUST_ICONS[it.icon] ?? Star;
            return (
              <div key={i} className="group flex flex-col items-center text-center">
                <Icon className="mb-3 h-8 w-8 text-brand transition group-hover:scale-110" strokeWidth={1.5} />
                <span className="text-base font-bold leading-tight md:text-lg">{it.title}</span>
                {it.text && <span className="mt-1.5 text-xs leading-snug text-muted-foreground md:text-sm">{it.text}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
