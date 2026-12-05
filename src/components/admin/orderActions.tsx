import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { db, useSettings, cachedStoreName, type Order } from "@/lib/data";
import { printDocument, waLink, SHIPPING_LABEL, cleanShipping } from "@/lib/gestion";
import { formatMAD, orderNo } from "@/lib/pricing";

/**
 * Shared order actions used by both the Orders page and the dashboard's
 * "Dernières commandes" list so every surface offers the same controls.
 */
export function useOrderHelpers() {
  const qc = useQueryClient();
  const { data: st } = useSettings();
  const store = st?.store_name || cachedStoreName();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["orders"] });

  const printOrder = (o: Order) =>
    printDocument({
      title: "Bon de commande",
      number: `#${orderNo(o.id)}`,
      date: new Date(o.created_at).toLocaleString("fr-FR"),
      store,
      customer: { name: o.customer_name, phone: o.phone, city: o.city, address: o.address },
      items: o.items.map((i: any) => ({ title: i.title, qty: i.qty, price: i.price, detail: Object.entries(i.options ?? {}).map(([a, b]) => `${a}: ${b}`).join(" · ") })).concat(cleanShipping(o.shipping) ? [{ title: SHIPPING_LABEL, qty: 1, price: cleanShipping(o.shipping), detail: "" }] : []),
      total: Number(o.total),
      extra: o.notes ?? "",
    });

  const waOrder = (o: Order) =>
    window.open(
      waLink(
        o.phone,
        `Bonjour ${o.customer_name},\nVotre commande #${orderNo(o.id)} chez ${store} :\n${o.items.map((i: any) => `• ${i.title} × ${i.qty}`).join("\n")}${cleanShipping(o.shipping) ? `\n${SHIPPING_LABEL} : ${formatMAD(cleanShipping(o.shipping))}` : ""}\nTotal : ${formatMAD(Number(o.total))} (paiement à la livraison)`
      ),
      "_blank"
    );

  const del = async (id: string) => {
    if (!confirm("Supprimer la commande ?")) return false;
    const { error } = await db.from("orders").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return false;
    }
    toast.success("Commande supprimée");
    invalidate();
    return true;
  };

  const setStatus = async (id: string, status: string) => {
    const { error } = await db.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    invalidate();
    return true;
  };

  return { printOrder, waOrder, del, setStatus };
}
