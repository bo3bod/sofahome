import { describe, expect, it } from "vitest";
import { initialProductSelection, selectFabric } from "@/lib/productSelection";

describe("manual fabric color selection", () => {
  it("does not select a fabric color when opening a product", () => {
    const selection = initialProductSelection({ variant_groups: [{ name: "Couleur", values: [{ label: "Rouge" }] }], has_direction: true, fabrics: [{ name: "Velours", colors: [{ label: "Rouge", images: [] }] }] });
    expect(selection).toEqual({ Orientation: "Droite", Tissu: "Velours" });
  });
  it("clears the checked color when changing fabric without choosing another", () => {
    expect(selectFabric({ Tissu: "Velours", Couleur: "Rouge", Orientation: "Gauche" }, "Bouclé")).toEqual({ Tissu: "Bouclé", Orientation: "Gauche" });
  });
});