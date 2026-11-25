import { createServerFn } from "@tanstack/react-start";
import { computePrice } from "./pricing";
import { orderImage, orderVariantSnapshot } from "./orderImage";
import { productVariantGroups, PIECES } from "./productSelection";

type Input = {
  customer_name: string;
  phone: string;
  city: string;
  address: string;
  source: "site" | "whatsapp";
  items: { product_id: string; qty: number; options: Record<string, string>; fabric_color_index?: number }[];
};

const clean = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((d: Input) => {
    const out = {
      customer_name: clean(d.customer_name, 120),
      phone: clean(d.phone, 30),
      city: clean(d.city, 80),
      address: clean(d.address, 300),
      source: d.source === "whatsapp" ? "whatsapp" : "site",
      items: (Array.isArray(d.items) ? d.items : []).slice(0, 50).map((i) => ({
        product_id: clean(i.product_id, 64),
        qty: Math.min(99, Math.max(1, Math.floor(Number(i.qty) || 1))),
        options: Object.fromEntries(Object.entries(i.options ?? {}).slice(0, 10).map(([k, v]) => [clean(k, 60), clean(v, 120)])),
        ...(Number.isInteger(i.fabric_color_index) && Number(i.fabric_color_index) >= 0 ? { fabric_color_index: i.fabric_color_index } : {}),
      })),
    } as Input;
    if (!out.customer_name || !out.phone || !out.city || !out.address) throw new Error("Veuillez remplir tous les champs");
    if (!/^[+\d\s-]{6,30}$/.test(out.phone)) throw new Error("Numéro de téléphone invalide");
    if (!out.items.length) throw new Error("Le panier est vide");
    return out;
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const sb = supabaseAdmin as any;
    const ids = [...new Set(data.items.map((i) => i.product_id))];
    const { data: products, error } = await sb.from("products").select("id,title,price,variant_groups,media,fabrics,direction_images").in("id", ids);
    if (error) throw new Error(error.message);
    const nowIso = new Date().toISOString();
    const { data: offers } = await sb.from("offers").select("product_id,price").eq("active", true).lte("starts_at", nowIso).gt("ends_at", nowIso).in("product_id", ids);
    const items = data.items.map((i) => {
      const p = products.find((x: any) => x.id === i.product_id);
      if (!p) throw new Error("Produit introuvable");
      const offer = (offers ?? []).find((o: any) => o.product_id === p.id);
      const groups = productVariantGroups(p, i.options, i.fabric_color_index);
      const pieces = groups.find((g) => g.name === PIECES);
      if (groups !== p.variant_groups) {
        if (pieces && !pieces.values.some((v) => v.label === i.options[PIECES])) throw new Error("Veuillez sélectionner un nombre de pièces disponible pour cette couleur");
        if (!pieces && i.options[PIECES]) throw new Error("Ce nombre de pièces n’est pas disponible pour cette couleur");
      }
      const price = computePrice(offer ? offer.price : p.price, groups, i.options);
      return { product_id: p.id, title: p.title, qty: i.qty, price, options: i.options, image: orderImage(p, i.options, i.fabric_color_index), ...orderVariantSnapshot(p, i.options, i.fabric_color_index), ...(i.fabric_color_index !== undefined ? { fabric_color_index: i.fabric_color_index } : {}) };
    });
    const total = items.reduce((s: number, x: any) => s + x.price * x.qty, 0);
    const { data: order, error: e2 } = await sb
      .from("orders")
      .insert({ customer_name: data.customer_name, phone: data.phone, city: data.city, address: data.address, source: data.source, items, total })
      .select("id,status")
      .single();
    if (e2) throw new Error(e2.message);
    // Push Android (serveur uniquement) — ne bloque jamais la commande.
    try {
      const { sendPushToAdmins } = await import("./push.server");
      const ref = String(order.id).slice(0, 8).toUpperCase();
      const { data: st } = await sb.from("settings").select("store_name").eq("id", 1).maybeSingle();
      await sendPushToAdmins(sb, `Nouvelle commande ${st?.store_name || "SOFAHOME"} !`, `Nouvelle commande #${ref} – ${total} DH – ${data.customer_name}`, { order_id: String(order.id) });
    } catch (err) { console.error("push failed", err); }
    return { id: order.id as string, status: order.status as string, total, items };
  });
