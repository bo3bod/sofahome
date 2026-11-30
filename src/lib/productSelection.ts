import type { FabricColor, Product } from "./data";
import type { VariantGroup } from "./pricing";

export const PIECES = "Nombre de pièces";

const optionKey = (value: string | undefined) => String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");

/** One catalog resolver keeps gallery, per-color pricing and order snapshots on the same swatch. */
export function resolveFabricColor<C extends FabricColor>(product: { fabrics?: { name: string; colors: C[] }[] | null }, selection: Record<string, string>, colorIndex?: number) {
  const fabrics = product.fabrics?.filter((f) => optionKey(f.name) === optionKey(selection.Tissu)) ?? [];
  const fabric = fabrics.length === 1 ? fabrics[0] : undefined;
  const colorName = optionKey(selection.Couleur);
  const matches = colorName ? fabric?.colors.filter((c) => optionKey(c.label) === colorName) ?? [] : [];
  const indexed = colorIndex === undefined ? undefined : fabric?.colors[colorIndex];
  const color = indexed && colorName && optionKey(indexed.label) === colorName ? indexed : matches.length === 1 ? matches[0] : undefined;
  return { fabric, color };
}

export function selectedFabricColor(product: { fabrics?: Product["fabrics"] | null }, selection: Record<string, string>, colorIndex?: number) {
  return resolveFabricColor(product, selection, colorIndex).color;
}

/** Explicit color options replace the shared group; absent options retain legacy behavior. */
export function productVariantGroups(product: Pick<Product, "variant_groups" | "fabrics">, selection: Record<string, string>, colorIndex?: number): VariantGroup[] {
  const groups = product.variant_groups ?? [];
  const { color } = resolveFabricColor(product, selection, colorIndex);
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

export function initialFabricColorIndex(product: Pick<Product, "fabrics">, selection: Record<string, string>): number {
  return product.fabrics?.find((fabric) => fabric.name === selection.Tissu)?.colors.findIndex((color) => !color.unavailable) ?? -1;
}

export function initialProductSelection(product: Pick<Product, "variant_groups" | "has_direction" | "fabrics">): Record<string, string> {
  const selection: Record<string, string> = {};
  for (const group of product.variant_groups ?? []) {
    if (group.values[0]) selection[group.name] = group.values[0].label;
  }
  if (product.has_direction) selection.Orientation = "Droite";
  const fabric = product.fabrics?.find((entry) => entry.colors.some((color) => !color.unavailable)) ?? product.fabrics?.[0];
  if (fabric) {
    selection.Tissu = fabric.name;
    delete selection.Couleur;
    const index = initialFabricColorIndex(product, selection);
    const color = fabric.colors[index];
    if (color) selection.Couleur = color.label;
    return resetPieceSelection(product, selection, index);
  }
  return resetPieceSelection(product, selection);
}

export function selectFabric(selection: Record<string, string>, name: string): Record<string, string> {
  const next: Record<string, string> = { ...selection, Tissu: name };
  delete next.Couleur;
  return next;
}