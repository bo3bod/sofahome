import { describe, expect, it } from "vitest";
import { isMobileProductBenefit, productBenefitTitle } from "./productTrust";

describe("product benefit requirements", () => {
  it("excludes the two yellow-marked benefits on mobile only", () => {
    expect(isMobileProductBenefit({ icon: "card", title: "Paiement sécurisé" })).toBe(false);
    expect(isMobileProductBenefit({ icon: "package", title: "Emballage anti-choc" })).toBe(false);
    for (const icon of ["truck", "shield", "smile", "headset", "percent"]) {
      expect(isMobileProductBenefit({ icon, title: "" })).toBe(true);
    }
  });
  it("uses a ten-year product warranty even with legacy settings", () => {
    expect(productBenefitTitle("Garantie 1 an")).toBe("Garantie 10 ans");
    expect(productBenefitTitle("Garantie 10 ans")).toBe("Garantie 10 ans");
  });
});