export type VariantValue = {
  label: string;
  price?: number | null;
  image?: string;
  size?: string;
  color?: string;
};
export type VariantGroup = { name: string; values: VariantValue[] };

/**
 * Price of a product for the chosen variant values.
 * Each variant value may carry its own (absolute) price. When several chosen
 * values have a price, the one from the later group wins. Without any, the
 * product base price is used.
 */
export function computePrice(
  basePrice: number,
  groups: VariantGroup[],
  selection: Record<string, string>,
): number {
  let price = Number(basePrice) || 0;
  for (const g of groups) {
    const v = g.values.find((x) => x.label === selection[g.name]);
    if (v && v.price != null && !Number.isNaN(Number(v.price)) && String(v.price) !== "") {
      price = Number(v.price);
    }
  }
  return price;
}

export function formatMAD(n: number): string {
  return `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(Number(n) || 0)} MAD`;
}

export function buildWhatsAppMessage(input: {
  name: string;
  city: string;
  address: string;
  phone: string;
  items: { title: string; qty: number; price: number; options: Record<string, string> }[];
  total: number;
}): string {
  const lines = [
    "Nouvelle commande",
    ...input.items.map((i) => {
      const opts = Object.entries(i.options).map(([k, v]) => `${k}: ${v}`).join(" | ");
      return `• ${i.title} × ${i.qty} — ${formatMAD(i.price * i.qty)}${opts ? `\n  (${opts})` : ""}`;
    }),
    `Total : ${formatMAD(input.total)}`,
    "",
    `Nom : ${input.name}`,
    `Ville : ${input.city}`,
    `Adresse : ${input.address}`,
    `Téléphone : ${input.phone}`,
    "Paiement à la livraison",
  ];
  return lines.join("\n");
}

/** Numéro de commande affiché au client et dans l'admin (identique partout). */
export const orderNo = (id: string) => id.slice(0, 8).toUpperCase();
