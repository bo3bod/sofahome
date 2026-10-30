import { describe, it, expect } from "vitest";
import { computePrice, formatMAD, buildWhatsAppMessage } from "./pricing";

const groups = [
  { name: "Tissu", values: [{ label: "Lin", price: 8900 }, { label: "Velours", price: 9600 }] },
  { name: "Taille", values: [{ label: "Petit", price: null }, { label: "Grand", price: 11200 }] },
];

describe("pricing", () => {
  it("uses base price without selection", () => {
    expect(computePrice(5000, groups, {})).toBe(5000);
  });
  it("uses the chosen variant's own price", () => {
    expect(computePrice(5000, groups, { Tissu : "Velours", Taille : "Petit" })).toBe(9600);
  });
  it("later group price wins", () => {
    expect(computePrice(5000, groups, { Tissu : "Velours", Taille : "Grand" })).toBe(11200);
  });
  it("currency is MAD", () => {
    expect(formatMAD(100)).toContain("MAD");
  });
  it("whatsapp message carries customer name, city, address and phone", () => {
    const m = buildWhatsAppMessage({ name: "Ahmed", city: "Casablanca", address: "Rue 1", phone: "0600", items: [], total: 0 });
    for (const s of ["Ahmed", "Casablanca", "Rue 1", "0600"]) expect(m).toContain(s);
  });
});
