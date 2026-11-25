import type { Fabric, Media } from "./data";
import type { VariantGroup } from "./pricing";

type CatalogColor = Fabric["colors"][number] & { id?: string };
type OrderProduct = {
  media?: Media[] | null;
  fabrics?: { name: string; colors: CatalogColor[] }[] | null;
  variant_groups?: { name: string; values: (VariantGroup["values"][number] & { id?: string })[] }[] | null;
  direction_images?: { Droite?: string; Gauche?: string } | null;
};

const isImage = (url: string) => !/\.(mp4|webm|mov|m4v|ogg|glb|gltf|usdz)(\?|$)/i.test(url);

function selectedColor(product: OrderProduct, options: Record<string, string>, colorIndex?: number) {
  const fabrics = product.fabrics?.filter((f) => f.name === options["Tissu"]) ?? [];
  const fabric = fabrics.length === 1 ? fabrics[0] : undefined;
  const matches = fabric?.colors.filter((c) => c.label === options["Couleur"]) ?? [];
  const indexed = colorIndex === undefined ? undefined : fabric?.colors[colorIndex];
  const color = indexed?.label === options["Couleur"] ? indexed : matches.length === 1 ? matches[0] : undefined;
  if (color) {
    const pieceImage = color.piece_options?.find((v) => v.label === options["Nombre de pièces"])?.image;
    return { name: color.label, id: color.id ?? null, image: pieceImage && isImage(pieceImage) ? pieceImage : color.images.find(isImage) || (color.banner_image_url && isImage(color.banner_image_url) ? color.banner_image_url : null) };
  }
  // Do not substitute a similarly named variant when a fabric color is ambiguous.
  if (fabric) return undefined;
  const values = product.variant_groups?.filter((g) => g.name === "Couleur").flatMap((g) => g.values.filter((v) => v.label === options["Couleur"])) ?? [];
  const variant = values.length === 1 ? values[0] : undefined;
  return variant ? { name: variant.label, id: variant.id ?? null, image: variant.image && isImage(variant.image) ? variant.image : null } : undefined;
}

export function orderVariantSnapshot(product: OrderProduct, options: Record<string, string>, colorIndex?: number) {
  const color = selectedColor(product, options, colorIndex);
  return {
    variant_snapshot_version: 1,
    variant_id: color?.id ?? null,
    color_name: color?.name ?? options["Couleur"] ?? "",
    color_image_url: color?.image ?? null,
    product_image_url: product.media?.find((m) => m.type === "image")?.url ?? null,
  };
}

/** Resolve the purchased color from catalog data, never a client-supplied URL. */
export function orderImage(product: OrderProduct, options: Record<string, string>, colorIndex?: number): string | undefined {
  const snapshot = orderVariantSnapshot(product, options, colorIndex);
  if (options["Couleur"]) return snapshot.color_image_url || snapshot.product_image_url || undefined;

  for (const group of product.variant_groups ?? []) {
    const image = group.values.find((v) => v.label === options[group.name])?.image;
    if (image && isImage(image)) return image;
  }
  const direction = options["Orientation"];
  const directionImage = direction === "Droite" || direction === "Gauche" ? product.direction_images?.[direction] : undefined;
  return directionImage || product.media?.find((m) => m.type === "image")?.url;
}

export function orderSelectionKey(productId: string, options: Record<string, string>, colorIndex?: number): string {
  return productId + JSON.stringify(options) + (colorIndex === undefined ? "" : `:color:${colorIndex}`);
}

export type OrderAppearanceItem = {
  image?: string;
  variant_snapshot_version?: number;
  variant_id?: string | null;
  color_name?: string;
  color_image_url?: string | null;
  product_image_url?: string | null;
  options?: Record<string, string>;
};

/** Historic labels are resolved only when unique; an array index is not a stable historic ID. */
export function adminOrderAppearance(item: OrderAppearanceItem, product?: OrderProduct | null) {
  const name = item.color_name ?? item.options?.["Couleur"] ?? "";
  if (item.variant_snapshot_version === 1 || item.color_image_url) {
    return { name, image: item.color_image_url || item.product_image_url || item.image || undefined, fallback: item.product_image_url || undefined };
  }
  let recovered: string | null | undefined;
  if (product && item.variant_id) {
    const colors = [...(product.fabrics ?? []).flatMap((f) => f.colors), ...(product.variant_groups ?? []).flatMap((g) => g.values)]
      .filter((v) => v.id === item.variant_id);
    const match = colors.length === 1 ? colors[0] : undefined;
    recovered = match && "images" in match ? match.images.find(isImage) : match && "image" in match ? match.image : undefined;
  } else if (product && name) {
    recovered = selectedColor(product, { ...item.options, Couleur: name })?.image;
  }
  const fallback = item.product_image_url || item.image || product?.media?.find((m) => m.type === "image")?.url;
  return { name, image: recovered || fallback || undefined, fallback: fallback || undefined };
}