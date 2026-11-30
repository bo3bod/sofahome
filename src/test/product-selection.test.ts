import { describe, expect, it } from "vitest";
import { initialProductSelection, initialFabricColorIndex, selectFabric } from "@/lib/productSelection";
import { orderVariantSnapshot } from "@/lib/orderImage";

describe("initial product color selection", () => {
  it("selects the first fabric color when opening a product", () => {
    const selection = initialProductSelection({ variant_groups: [{ name: "Couleur", values: [{ label: "Rouge" }] }], has_direction: true, fabrics: [{ name: "Velours", colors: [{ label: "Rouge", images: [] }] }] });
    expect(selection).toEqual({ Orientation: "Droite", Tissu: "Velours", Couleur: "Rouge" });
  });
  it("skips unavailable colors and saves the exact initial color name and photo", () => {
    const product = { variant_groups: [], has_direction: false, fabrics: [{ name: "Velours", colors: [{ label: "Rouge", images: ["rouge.jpg"], unavailable: true }, { label: "Vert", images: ["vert.jpg"] }] }] };
    const selection = initialProductSelection(product);
    const index = initialFabricColorIndex(product, selection);
    expect(index).toBe(1);
    expect(orderVariantSnapshot(product, selection, index)).toMatchObject({ color_name: "Vert", color_image_url: "vert.jpg" });
  });
  it("keeps the first color's exact image when labels repeat", () => {
    const product = { variant_groups: [], has_direction: false, fabrics: [{ name: "Velours", colors: [{ label: "Rouge", images: ["first.jpg"], piece_options: [{ label: "1 pièce", image: "first-piece.jpg" }] }, { label: "Rouge", images: ["second.jpg"] }] }] };
    const selection = initialProductSelection(product);
    const index = initialFabricColorIndex(product, selection);
    expect(index).toBe(0);
    expect(selection["Nombre de pièces"]).toBe("1 pièce");
    expect(orderVariantSnapshot(product, selection, index)).toMatchObject({ color_name: "Rouge", color_image_url: "first-piece.jpg" });
  });
  it("selects the first legacy color option for products without fabrics", () => {
    expect(initialProductSelection({ variant_groups: [{ name: "Couleur", values: [{ label: "Bleu" }, { label: "Vert" }] }], has_direction: false, fabrics: [] })).toEqual({ Couleur: "Bleu" });
  });
  it("does not select an unavailable color if none can be ordered", () => {
    const product = { variant_groups: [], has_direction: false, fabrics: [{ name: "Velours", colors: [{ label: "Rouge", images: [], unavailable: true }] }] };
    const selection = initialProductSelection(product);
    expect(selection).toEqual({ Tissu: "Velours" });
    expect(initialFabricColorIndex(product, selection)).toBe(-1);
  });
  it("clears the checked color when changing fabric without choosing another", () => {
    expect(selectFabric({ Tissu: "Velours", Couleur: "Rouge", Orientation: "Gauche" }, "Bouclé")).toEqual({ Tissu: "Bouclé", Orientation: "Gauche" });
  });
});