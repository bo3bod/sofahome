import { describe, expect, it } from "vitest";
import { productVariantGroups, resetPieceSelection, PIECES } from "@/lib/productSelection";
import { computePrice } from "@/lib/pricing";
import { orderVariantSnapshot, adminOrderAppearance } from "@/lib/orderImage";

const product = {
  media: [{ type: "image" as const, url: "base.jpg" }],
  variant_groups: [{ name: PIECES, values: [{ label: "4 pièces", price: 9000 }] }],
  fabrics: [{ name: "Velours", colors: [
    { label: "Rouge", images: ["red.jpg"], piece_options: [1, 2, 3].map((n) => ({ label: `${n} pièce${n > 1 ? "s" : ""}`, image: `red-${n}.jpg`, price: n * 1000 })) },
    { label: "Vert", images: ["green.jpg"], piece_options: [{ label: "2 pièces", image: "green-2.jpg", price: 2500 }] },
    { label: "Sans choix", images: [], piece_options: [] },
    { label: "Ancien", images: [] },
  ] }],
};
describe("piece counts scoped to the chosen color", () => {
  it("offers 1, 2 and 3 pieces only for their configured color", () => {
    expect(productVariantGroups(product, { Tissu: "Velours", Couleur: "Rouge" }, 0)[0]?.values.map((v) => v.label)).toEqual(["1 pièce", "2 pièces", "3 pièces"]);
    expect(productVariantGroups(product, { Tissu: "Velours", Couleur: "Vert" }, 1)[0]?.values.map((v) => v.label)).toEqual(["2 pièces"]);
  });
  it("uses the selected color's price with the same labels", () => {
    for (const [color, index, price] of [["Rouge", 0, 2000], ["Vert", 1, 2500]] as const) {
      const sel = { Tissu: "Velours", Couleur: color, [PIECES]: "2 pièces" };
      expect(computePrice(500, productVariantGroups(product, sel, index), sel)).toBe(price);
    }
  });
  it("clears a previous color's three-piece selection when changing color", () => {
    expect(resetPieceSelection(product, { Tissu: "Velours", Couleur: "Vert", [PIECES]: "3 pièces", Orientation: "Gauche" }, 1)).toEqual({ Tissu: "Velours", Couleur: "Vert", [PIECES]: "2 pièces", Orientation: "Gauche" });
  });
  it("hides an explicitly empty color group and keeps unconfigured products unchanged", () => {
    expect(productVariantGroups(product, { Tissu: "Velours", Couleur: "Sans choix" }, 2)).toEqual([]);
    expect(productVariantGroups(product, { Tissu: "Velours", Couleur: "Ancien" }, 3)).toBe(product.variant_groups);
  });
  it("keeps per-color pricing when saved option spacing or fabric casing differs", () => {
    const spaced = { ...product, fabrics: [{ name: "bouclette rasse ", colors: [{ label: " Rouge ", images: ["red.jpg"], piece_options: [{ label: "2 pièces", image: "red-2.jpg", price: 2000 }] }] }] };
    const selection = { Tissu: "Bouclette rasse", Couleur: "Rouge", [PIECES]: "2 pièces" };
    expect(computePrice(500, productVariantGroups(spaced, selection, 0), selection)).toBe(2000);
  });
  it("retains the ordered color and piece photo after catalog changes", () => {
    const snapshot = orderVariantSnapshot(product, { Tissu: "Velours", Couleur: "Rouge", [PIECES]: "3 pièces" }, 0);
    expect(snapshot.color_image_url).toBe("red-3.jpg");
    expect(snapshot.color_name).toBe("Rouge");
    expect(adminOrderAppearance(snapshot, { ...product, fabrics: [] }).image).toBe("red-3.jpg");
  });
});