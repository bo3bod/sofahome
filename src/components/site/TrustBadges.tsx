import { Truck, CreditCard, ShieldCheck, Smile, Package, Headset, BadgePercent, Star, MapPin, Wrench, Clock, Gift, Heart, Award } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSettings, cachedStoreName } from "@/lib/data";
import { isMobileProductBenefit, productBenefitTitle } from "@/lib/productTrust";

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
      <div className="border bg-card px-2 py-5 md:p-8">
        {title && <h2 className="mb-6 whitespace-nowrap font-display text-lg font-bold md:text-2xl">{title}</h2>}
        <div className="flex items-start gap-1 md:gap-4">
          {items.map((it, i) => {
            const Icon = TRUST_ICONS[it.icon] ?? Star;
            return (
              <div key={i} className={`group min-w-0 flex-1 flex-col items-center text-center ${isMobileProductBenefit(it) ? "flex" : "hidden md:flex"}`}>
                <Icon className="mb-2 h-6 w-6 shrink-0 text-brand transition group-hover:scale-110 md:mb-3 md:h-8 md:w-8" strokeWidth={1.5} />
                <span className="w-full break-words text-[10px] font-bold leading-tight md:text-sm lg:text-base">{productBenefitTitle(it.title)}</span>
                {it.text && <span className="mt-1.5 w-full break-words text-[9px] leading-snug text-muted-foreground md:text-xs lg:text-sm">{it.text}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
