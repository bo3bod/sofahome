/** Étapes de suivi visibles par le client (ordre chronologique). */
export const TRACK_STEPS = [
  { key: "new", label: "Commande reçue" },
  { key: "confirmed", label: "En préparation" },
  { key: "packed", label: "Préparée & emballée" },
  { key: "shipped", label: "Expédiée" },
  { key: "delivered", label: "Livrée" },
] as const;

export const stepIndex = (status: string) => TRACK_STEPS.findIndex((s) => s.key === status);

/** Moment où le formulaire d'avis s'ouvre : livraison + délai (minutes) choisi par l'admin. */
export function reviewOpensAt(deliveredAt: string | null, delayMinutes: number): number | null {
  if (!deliveredAt) return null;
  return new Date(deliveredAt).getTime() + Math.max(0, delayMinutes) * 60_000;
}
