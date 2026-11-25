import type { Product } from "./data";
import type { VariantGroup } from "./pricing";

export const PIECES = "Nombre de pièces";

/** Explicit color options replace the shared group; absent options retain legacy behavior. */
export function productVariantGroups(product: Pick<Product, "variant_groups" | "fabrics">, selection: Record<string, string>, colorIndex?: number): VariantGroup[] {
  const groups = product.variant_groups ?? [];
  const fabrics = product.fabrics?.filter((f) => f.name === selection.Tissu) ?? [];
  const fabric = fabrics.length === 1 ? fabrics[0] : undefined;
  const matches = fabric?.colors.filter((c) => c.label === selection.Couleur) ?? [];
  const indexed = colorIndex === undefined ? undefined : fabric?.colors[colorIndex];
  const color = indexed?.label === selection.Couleur ? indexed : matches.length === 1 ? matches[0] : undefined;
  if (!color?.piece_options) return groups;
  const shared = groups.findIndex((g) => g.name === PIECES);
  const next = groups.filter((g) => g.name !== PIECES);
  if (color.piece_options.length) next.splice(shared < 0 ? next.length : shared, 0, { name: PIECES, values: color.piece_options });
  return next;
}

export function resetPieceSelection(product: Pick<Product, "variant_groups" | "fabrics">, selection: Record<string, string>, colorIndex?: number): Record<string, string> {
  const next = { ...selection };
  delete next[PIECES];
  const first = productVariantGroups(product, next, colorIndex).find((g) => g.name === PIECES)?.values[0];
  if (first) next[PIECES] = first.label;
  return next;
}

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