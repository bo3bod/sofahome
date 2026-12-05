import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { VariantGroup, VariantValue } from "./pricing";

// Loose client: jsonb columns are app-shaped, typed below.
export const db = supabase as any;

export type SlidePos = { x: number; y: number };
export type BrandSeg = { text: string; color: string };
export type SlideKey = "title" | "subtitle" | "button" | "brand";
export type Media = {
  url: string; type: "image" | "video" | "model"; title?: string; subtitle?: string; button_text?: string; button_link?: string;
  brand?: BrandSeg[]; brand_size?: number;
  pos?: Partial<Record<SlideKey, SlidePos>>;
};
export type ButtonStyle = { bg: string; fg: string };
export type Settings = {
  id: number;
  store_name: string;
  categories?: string[] | null;
  logo_url: string | null;
  whatsapp: string;
  facebook?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
  contact_email?: string | null;
  store_address?: string | null;
  maps_query?: string | null;
  google_review_url?: string | null;
  notify_email?: string | null;
  review_delay_minutes?: number;
  notify_sound_url?: string | null;
  review_sound_url?: string | null;
  trust_title?: string | null;
  product_layout?: import("./productLayout").ProductLayout | null;
  trust_items?: { icon: string; title: string; text: string }[] | null;
  theme: { header_bg?: string; header_fg?: string; primary?: string; price?: string; background?: string; text?: string; announcement?: string; checkout?: import("./checkoutCopy").CheckoutPresentation };
  buttons: Record<string, ButtonStyle>;
};
export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  compare_price: number | null;
  media: Media[];
  spin_images: string[];
  model_url: string | null;
  variant_groups: VariantGroup[];
  has_direction: boolean;
  direction_images?: { Droite?: string; Gauche?: string } | null;
  specs: { label: string; value: string }[];
  fabrics?: Fabric[];
  bundle_ids?: string[];
  related_ids?: string[];
  delivery_note?: string;
  sku?: string | null;
  composition?: { filling?: "foam" | "wood_foam" | null; springs?: boolean | null };
  dimensions?: { label: string; value: string }[];
  dimensions_image_url?: string | null;
  category?: string;
  active: boolean;
  position: number;
};
export type FabricColor = { label: string; color?: string; swatch?: string; images: string[]; banner_image_url?: string | null; unavailable?: boolean; piece_options?: VariantValue[] };
export type Fabric = { name: string; colors: FabricColor[] };
export type Review = { id: string; product_id: string; name: string; city: string; rating: number; quality: number | null; value: number | null; title: string; body: string; recommend: boolean; approved: boolean; created_at: string; photos?: { url: string }[]; order_id?: string | null };
export type Slider = { id: string; name: string; height: number; mobile_height: number; max_width: number; autoplay: boolean; interval_ms: number; items: Media[] };
export type CustomButton = { text: string; link: string; bg: string; fg: string };
export type Section = { id: string; type: "slider" | "products" | "buttons" | "text" | "features" | "promo" | "categories" | "reviews" | "instagram"; position: number; active: boolean; config: any };
export type Offer = { id: string; title: string; description: string; product_id: string | null; images: Media[]; price: number; old_price: number | null; starts_at: string; ends_at: string; active: boolean; show_popup: boolean };
export type Order = { id: string; customer_name: string; phone: string; city: string; address: string; items: any[]; total: number; source: string; status: string; notes: string | null; created_at: string; shipping?: number };

export const DEFAULT_BUTTONS: Record<string, ButtonStyle & { label: string }> = {
  add_to_cart: { label: "Ajouter au panier", bg: "#0a0a0a", fg: "#ffffff" },
  whatsapp: { label: "Acheter via WhatsApp", bg: "#1fa855", fg: "#ffffff" },
  order: { label: "Commander sur le site", bg: "#d90429", fg: "#ffffff" },
  checkout: { label: "Confirmer la commande", bg: "#d90429", fg: "#ffffff" },
};

export function btnStyle(s: Settings | undefined, key: string) {
  const b = s?.buttons?.[key] ?? DEFAULT_BUTTONS[key];
  return b ? { backgroundColor: b.bg, color: b.fg } : undefined;
}

async function q<T>(p: PromiseLike<{ data: T; error: any }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw error;
  return data;
}

export const cachedStoreName = () => { try { const name = localStorage.getItem("sofa:store_name"); return name && !/^sofa\s*maroc$/i.test(name.trim()) ? name : "SOFAHOME"; } catch { return "SOFAHOME"; } };
export const cachedLogoUrl = () => { try { return localStorage.getItem("sofa:logo_url") || null; } catch { return null; } };

export const useSettings = () =>
  useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const s = await q<Settings>(db.rpc("storefront_settings"));
      try {
        if (s.store_name) localStorage.setItem("sofa:store_name", s.store_name);
        if (s.logo_url) localStorage.setItem("sofa:logo_url", s.logo_url);
      } catch { /* private mode */ }
      return s;
    },
  });
// Separate cache prevents private admin settings from appearing in public reads.
export const useAdminSettings = (enabled = true) =>
  useQuery({
    queryKey: ["settings", "admin"],
    enabled,
    gcTime: 0,
    queryFn: () => q<Settings>(db.from("settings").select("*").eq("id", 1).single()),
  });
export const useProducts = () =>
  useQuery({ queryKey: ["products"], queryFn: () => q<Product[]>(db.from("products").select("*").order("position").order("created_at")) });
export const useProduct = (slug: string) =>
  useQuery({ queryKey: ["product", slug], queryFn: () => q<Product | null>(db.from("products").select("*").eq("slug", slug).maybeSingle()) });
export const useSliders = () =>
  useQuery({ queryKey: ["sliders"], queryFn: () => q<Slider[]>(db.from("sliders").select("*").order("created_at")) });
export const useSections = () =>
  useQuery({ queryKey: ["sections"], queryFn: () => q<Section[]>(db.from("home_sections").select("*").order("position")) });
export const useOffers = () =>
  useQuery({ queryKey: ["offers"], queryFn: () => q<Offer[]>(db.from("offers").select("*").order("created_at", { ascending: false })) });

export function useInvalidate() {
  const qc = useQueryClient();
  return (...keys: string[]) => keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
}

export function isOfferLive(o: Offer, now = Date.now()) {
  return o.active && new Date(o.starts_at).getTime() <= now && new Date(o.ends_at).getTime() > now;
}

export async function uploadMedia(file: File): Promise<Media> {
  const ext = file.name.split(".").pop() || "bin";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const isModel = /\.(glb|gltf|usdz)$/i.test(file.name) || file.type.startsWith("model");
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type || (isModel ? "model/gltf-binary" : "application/octet-stream"), upsert: false });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 20);
  if (e2 || !data) throw e2;
  return { url: data.signedUrl, type: file.type.startsWith("video") ? "video" : isModel ? "model" : "image" };
}

export function slugify(s: string) {
  return (
    s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "p"
  ) + "-" + Math.random().toString(36).slice(2, 6);
}

export const useReviews = (productId?: string) =>
  useQuery({ queryKey: ["reviews", productId ?? "all"], queryFn: () => { let r = db.from("reviews").select("*").order("created_at", { ascending: false }); if (productId) r = r.eq("product_id", productId); return q<Review[]>(r); } });

/** Moyenne et nombre d'avis approuvés par produit. */
export const useReviewStats = () =>
  useQuery({ queryKey: ["reviews", "stats"], queryFn: async () => {
    const rows = await q<{ product_id: string; rating: number }[]>(db.from("reviews").select("product_id,rating").eq("approved", true));
    const m: Record<string, { avg: number; count: number }> = {};
    for (const r of rows) { const x = (m[r.product_id] ??= { avg: 0, count: 0 }); x.avg = (x.avg * x.count + r.rating) / (x.count + 1); x.count++; }
    return m;
  } });
