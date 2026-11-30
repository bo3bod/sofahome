import { describe, expect, it } from "vitest";
import { adminOrderAppearance, orderImage, orderSelectionKey, orderVariantSnapshot } from "./orderImage";

const product = {
  media: [{ type: "image" as const, url: "base.jpg" }],
  fabrics: [
    { name: "Velours", colors: [{ label: "Rouge", images: ["rouge.mp4", "velours-rouge.jpg"] }, { label: "Vert", images: ["velours-vert.jpg"] }] },
    { name: "Bouclé", colors: [{ label: "Rouge", images: ["boucle-rouge.jpg"] }] },
  ],
  variant_groups: [{ name: "Composition", values: [{ label: "Mousse", image: "composition.jpg" }] }],
  direction_images: { Gauche: "gauche.jpg" },
};

describe("ordered color snapshot", () => {
  it("saves the exact selected color instead of the base or composition photo", () => {
    expect(orderImage(product, { Tissu: "Velours", Couleur: "Vert", Composition: "Mousse", Orientation: "Gauche" })).toBe("velours-vert.jpg");
  });
  it("resolves the same color label only inside the customer's selected fabric", () => {
    expect(orderImage(product, { Tissu: "Bouclé", Couleur: "Rouge" })).toBe("boucle-rouge.jpg");
  });
  it("skips videos when saving the chosen color picture", () => {
    expect(orderImage(product, { Tissu: "Velours", Couleur: "Rouge" })).toBe("velours-rouge.jpg");
  });
  it("uses a selected variant-group color before an unrelated composition", () => {
    expect(orderImage({ ...product, variant_groups: [...product.variant_groups, { name: "Couleur", values: [{ label: "Bleu", image: "bleu.jpg" }] }] }, { Couleur: "Bleu", Composition: "Mousse" })).toBe("bleu.jpg");
  });
  it("does not invent a fabric color when none is selected", () => {
    expect(orderImage(product, { Tissu: "Velours" })).toBe("base.jpg");
  });
  it("keeps the exact color even when multiple swatches share the same label", () => {
    const duplicateLabels = { ...product, fabrics: [{ name: "Velours", colors: [{ label: "Couleur", images: ["rouge.jpg"] }, { label: "Couleur", images: ["vert.jpg"] }] }] };
    expect(orderImage(duplicateLabels, { Tissu: "Velours", Couleur: "Couleur" }, 1)).toBe("vert.jpg");
    expect(orderImage(duplicateLabels, { Tissu: "Velours", Couleur: "Couleur" }, 0)).toBe("rouge.jpg");
    expect(orderSelectionKey("sofa", { Couleur: "Couleur" }, 0)).not.toBe(orderSelectionKey("sofa", { Couleur: "Couleur" }, 1));
  });
  it("saves the exact catalog color despite option trimming and fabric casing", () => {
    const catalog = { ...product, fabrics: [{ name: "bouclette rasse ", colors: [{ label: "Orange Brique ", images: ["orange.jpg"] }, { label: " Rouge Teracota  ", images: ["rouge-teracota.jpg"] }] }] };
    expect(orderVariantSnapshot(catalog, { Tissu: "Bouclette rasse", Couleur: "Rouge Teracota" }, 1)).toMatchObject({ color_name: "Rouge Teracota", color_image_url: "rouge-teracota.jpg" });
    expect(orderVariantSnapshot(catalog, { Tissu: "Bouclette rasse", Couleur: "Orange Brique" }, 0)).toMatchObject({ color_name: "Orange Brique", color_image_url: "orange.jpg" });
  });
  it("recovers a missing snapshot photo from its saved color index", () => {
    const catalog = { ...product, fabrics: [{ name: "Bouclette rasse", colors: [{ label: "Orange Brique ", images: ["orange.jpg"] }, { label: "Rouge Teracota ", images: ["rouge-teracota.jpg"] }] }] };
    const historic = { variant_snapshot_version: 1, color_name: "Rouge Teracota", color_image_url: null, product_image_url: "base.jpg", fabric_color_index: 1, options: { Tissu: "Bouclette rasse", Couleur: "Rouge Teracota" } };
    expect(adminOrderAppearance(historic, catalog)).toMatchObject({ name: "Rouge Teracota", image: "rouge-teracota.jpg" });
  });
  it("retains the exact name, original image, real variant ID and product fallback", () => {
    const catalog = { ...product, fabrics: [{ name: "Velours", colors: [{ id: "color-vert", label: "Vert", images: ["vert-original.jpg"] }] }] };
    expect(orderVariantSnapshot(catalog, { Tissu: "Velours", Couleur: "Vert" }, 0)).toEqual({ variant_snapshot_version: 1, variant_id: "color-vert", color_name: "Vert", color_image_url: "vert-original.jpg", product_image_url: "base.jpg" });
  });
  it("does not replace the purchased snapshot when the current catalog changes", () => {
    const snapshot = orderVariantSnapshot(product, { Tissu: "Velours", Couleur: "Vert" });
    const changed = { ...product, fabrics: [{ name: "Velours", colors: [{ label: "Vert", images: ["new-vert.jpg"] }] }] };
    expect(adminOrderAppearance(snapshot, changed).image).toBe("velours-vert.jpg");
  });
  it("uses the main product fallback when the chosen color has no photo, not another option's photo", () => {
    const catalog = { ...product, fabrics: [{ name: "Velours", colors: [{ label: "Vert", images: [] }] }] };
    const snapshot = orderVariantSnapshot(catalog, { Tissu: "Velours", Couleur: "Vert", Composition: "Mousse" });
    expect(snapshot.color_image_url).toBeNull();
    expect(orderImage(catalog, { Tissu: "Velours", Couleur: "Vert", Composition: "Mousse" })).toBe("base.jpg");
    expect(adminOrderAppearance(snapshot).image).toBe("base.jpg");
  });
  it("recovers a historic color only from an unambiguous fabric/color match", () => {
    expect(adminOrderAppearance({ image: "base.jpg", options: { Tissu: "Bouclé", Couleur: "Rouge" } }, product).image).toBe("boucle-rouge.jpg");
    const duplicates = { ...product, fabrics: [{ name: "Velours", colors: [{ label: "Couleur", images: ["red.jpg"] }, { label: "Couleur", images: ["green.jpg"] }] }] };
    expect(adminOrderAppearance({ image: "historic.jpg", options: { Tissu: "Velours", Couleur: "Couleur" } }, duplicates).image).toBe("historic.jpg");
  });
  it("recovers by stable variant ID without guessing from a historic index", () => {
    const catalog = { ...product, fabrics: [{ name: "Velours", colors: [{ id: "green-id", label: "Couleur", images: ["green.jpg"] }] }] };
    expect(adminOrderAppearance({ image: "base.jpg", variant_id: "green-id", options: { Couleur: "Couleur" } }, catalog).image).toBe("green.jpg");
  });
});