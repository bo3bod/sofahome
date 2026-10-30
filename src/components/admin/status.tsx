export const STATUSES: Record<string, string> = { new: "Nouveau", confirmed: "En préparation", packed: "Emballée", shipped: "Expédiée", delivered: "Livrée", cancelled: "Annulée" };

export function StatusBadge({ s }: { s: string }) {
  const cls = s === "new" ? "bg-primary text-primary-foreground" : s === "cancelled" ? "bg-muted text-muted-foreground line-through" : s === "delivered" ? "bg-secondary text-secondary-foreground" : "bg-accent text-accent-foreground";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{STATUSES[s] ?? s}</span>;
}
