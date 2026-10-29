import { describe, it, expect } from "vitest";
import { computePrice, formatMAD, buildWhatsAppMessage } from "./pricing";

const groups = [
  { name: "الثوب", values: [{ label: "كتان", price: 8900 }, { label: "مخمل", price: 9600 }] },
  { name: "الحجم", values: [{ label: "صغير", price: null }, { label: "كبير", price: 11200 }] },
];

describe("pricing", () => {
  it("uses base price without selection", () => {
    expect(computePrice(5000, groups, {})).toBe(5000);
  });
  it("uses the chosen variant's own price", () => {
    expect(computePrice(5000, groups, { الثوب: "مخمل", الحجم: "صغير" })).toBe(9600);
  });
  it("later group price wins", () => {
    expect(computePrice(5000, groups, { الثوب: "مخمل", الحجم: "كبير" })).toBe(11200);
  });
  it("currency is MAD", () => {
    expect(formatMAD(100)).toContain("MAD");
  });
  it("whatsapp message carries customer name, city, address and phone", () => {
    const m = buildWhatsAppMessage({ name: "أحمد", city: "الدار البيضاء", address: "زنقة 1", phone: "0600", items: [], total: 0 });
    for (const s of ["أحمد", "الدار البيضاء", "زنقة 1", "0600"]) expect(m).toContain(s);
  });
});
