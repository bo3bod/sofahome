import type { Fabric, Media } from "./data";
import type { VariantGroup } from "./pricing";

type OrderProduct = {
  media?: Media[] | null;
  fabrics?: Fabric[] | null;
  variant_groups?: VariantGroup[] | null;
  direction_images?: { Droite?: string; Gauche?: string } | null;
};

const isImage = (url: string) => !/\.(mp4|webm|mov|m4v|ogg|glb|gltf|usdz)(\?|$)/i.test(url);

/** Resolve the purchased color from catalog data, never a client-supplied URL. */
export function orderImage(product: OrderProduct, options: Record<string, string>, colorIndex?: number): string | undefined {
  const fabric = product.fabrics?.find((f) => f.name === options["Tissu"]);
  const matchingColors = fabric?.colors.filter((c) => c.label === options["Couleur"]) ?? [];
  const indexedColor = colorIndex === undefined ? undefined : fabric?.colors[colorIndex];
  const color = indexedColor?.label === options["Couleur"] ? indexedColor : matchingColors.length === 1 ? matchingColors[0] : undefined;
  const colorImage = color?.images.find(isImage) || color?.banner_image_url;
  if (colorImage) return colorImage;

  const colorGroup = product.variant_groups?.find((g) => g.name === "Couleur");
  const variantColorImage = colorGroup?.values.find((v) => v.label === options["Couleur"])?.image;
  if (variantColorImage && isImage(variantColorImage)) return variantColorImage;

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