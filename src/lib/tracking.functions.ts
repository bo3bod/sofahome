import { createServerFn } from "@tanstack/react-start";
import { reviewOpensAt } from "./tracking";

const UUID = /^[0-9a-f-]{36}$/i;
const clean = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

/** Suivi public d'une commande : l'identifiant (UUID) sert de lien secret. */
export const getTracking = createServerFn({ method: "GET" })
  .inputValidator((d: { id: string }) => {
    if (!UUID.test(String(d?.id))) throw new Error("Commande introuvable");
    return { id: d.id };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const sb = supabaseAdmin as any;
    const { data: o } = await sb.from("orders").select("id,customer_name,city,status,items,total,created_at,delivered_at").eq("id", data.id).maybeSingle();
    if (!o) throw new Error("Commande introuvable");
    const { data: st } = await sb.from("settings").select("review_delay_minutes").eq("id", 1).maybeSingle();
    const { data: done } = await sb.from("reviews").select("product_id").eq("order_id", o.id);
    const opens = reviewOpensAt(o.delivered_at, st?.review_delay_minutes ?? 60);
    return {
      id: o.id as string,
      firstName: String(o.customer_name).split(" ")[0],
      city: o.city as string,
      status: o.status as string,
      total: Number(o.total),
      created_at: o.created_at as string,
      items: ((o.items ?? []) as any[]).map((i): { product_id: string; title: string; qty: number; image: string | null } => ({ product_id: String(i.product_id), title: String(i.title), qty: Number(i.qty), image: i.image ?? null })),
      reviewOpensAt: opens,
      reviewed: ((done ?? []) as any[]).map((r) => String(r.product_id)),
    };
  });

type ReviewIn = { order_id: string; product_id: string; rating: number; quality: number; value: number; title: string; body: string; recommend: boolean; photos: { data: string; type: string }[] };

/** Avis lié à une commande livrée, avec photos — publié seulement après validation admin. */
export const submitOrderReview = createServerFn({ method: "POST" })
  .inputValidator((d: ReviewIn) => {
    const n = (x: unknown) => Math.min(5, Math.max(1, Math.round(Number(x) || 5)));
    if (!UUID.test(String(d.order_id)) || !UUID.test(String(d.product_id))) throw new Error("Données invalides");
    const photos = (Array.isArray(d.photos) ? d.photos : []).slice(0, 4).filter((p) => /^image\/(jpeg|png|webp)$/.test(p.type) && typeof p.data === "string" && p.data.length < 2_800_000);
    const body = clean(d.body, 2000);
    if (!body) throw new Error("Écrivez votre avis");
    return { order_id: d.order_id, product_id: d.product_id, rating: n(d.rating), quality: n(d.quality), value: n(d.value), title: clean(d.title, 150), body, recommend: !!d.recommend, photos };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const sb = supabaseAdmin as any;
    const { data: o } = await sb.from("orders").select("customer_name,city,items,delivered_at,status").eq("id", data.order_id).maybeSingle();
    if (!o || o.status !== "delivered") throw new Error("Commande non livrée");
    const { data: st } = await sb.from("settings").select("review_delay_minutes").eq("id", 1).maybeSingle();
    const opens = reviewOpensAt(o.delivered_at, st?.review_delay_minutes ?? 60);
    if (!opens || Date.now() < opens) throw new Error("L'avis n'est pas encore ouvert");
    if (!(o.items ?? []).some((i: any) => i.product_id === data.product_id)) throw new Error("Produit hors commande");
    const { data: ex } = await sb.from("reviews").select("id").eq("order_id", data.order_id).eq("product_id", data.product_id).maybeSingle();
    if (ex) throw new Error("Vous avez déjà donné votre avis");

    const urls: { url: string; type: "image" }[] = [];
    for (const p of data.photos) {
      const bin = Uint8Array.from(atob(p.data), (c) => c.charCodeAt(0));
      const path = `reviews/${data.order_id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${p.type.split("/")[1]}`;
      const { error } = await sb.storage.from("media").upload(path, bin, { contentType: p.type });
      if (error) continue;
      const { data: s } = await sb.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
      if (s?.signedUrl) urls.push({ url: s.signedUrl, type: "image" });
    }
    const { error } = await sb.from("reviews").insert({
      product_id: data.product_id, order_id: data.order_id, name: clean(o.customer_name, 80), city: clean(o.city, 80),
      rating: data.rating, quality: data.quality, value: data.value, title: data.title, body: data.body, recommend: data.recommend,
      photos: urls, approved: false,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
