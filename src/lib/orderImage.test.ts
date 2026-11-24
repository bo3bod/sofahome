import { describe, expect, it } from "vitest";
import { orderImage, orderSelectionKey } from "./orderImage";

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
});