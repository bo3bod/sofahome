import type { Product } from "./data";

export function initialProductSelection(product: Pick<Product, "variant_groups" | "has_direction" | "fabrics">): Record<string, string> {
  const selection: Record<string, string> = {};
  for (const group of product.variant_groups ?? []) {
    if (group.name !== "Couleur" && group.values[0]) selection[group.name] = group.values[0].label;
  }
  if (product.has_direction) selection.Orientation = "Droite";
  if (product.fabrics?.[0]) selection.Tissu = product.fabrics[0].name;
  return selection;
}

export function selectFabric(selection: Record<string, string>, name: string): Record<string, string> {
  const next: Record<string, string> = { ...selection, Tissu: name };
  delete next.Couleur;
  return next;
}