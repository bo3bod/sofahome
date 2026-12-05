import { describe, it, expect } from "vitest";
import { ordersWithoutDoc, isDuplicate, totalWithShipping, orderToDocItems, docTotal, docPeople } from "@/lib/gestion";
const o = (id: string, status = "new") => ({ id, customer_name: "A", phone: "", city: "", address: "", items: [], total: 0, created_at: "2026-01-01", status });
describe("documents from orders", () => {
  it("lists only customers without a document of that kind", () => {
    const r = ordersWithoutDoc([o("1"), o("2"), o("3", "cancelled")], [{ kind: "facture", order_id: "1" }, { kind: "livraison", order_id: "2" }], "facture");
    expect(r.map((x) => x.id)).toEqual(["2"]);
  });
  it("first print is original, later prints are duplicata", () => {
    expect(isDuplicate({ print_count: 0 })).toBe(false);
    expect(isDuplicate({ print_count: 1 })).toBe(true);
  });
  it("adds the shipping fee to the order total and replaces a previous fee", () => {
    expect(totalWithShipping(3000, 0, 150)).toBe(3150);
    expect(totalWithShipping(3150, 150, 200)).toBe(3200);
    expect(totalWithShipping(3200, 200, 0)).toBe(3000);
    expect(totalWithShipping(3000, 0, -50)).toBe(3000);
  });
  it("lists shipping as its own named line counted in the document total", () => {
    const items = orderToDocItems([{ title: "Canapé", qty: 2, price: 1500 }], 150);
    expect(items.at(-1)).toEqual({ title: "Frais de livraison", qty: 1, price: 150 });
    expect(docTotal(items)).toBe(3150);
    expect(orderToDocItems([{ title: "Canapé", qty: 1, price: 1500 }])).toHaveLength(1);
  });
  it("prints only the chosen livreur and commercial with their phone", () => {
    expect(docPeople({ driver_name: "Ali", driver_phone: "0600000000", sales_name: "", sales_phone: "" })).toEqual([{ label: "Livreur", name: "Ali", phone: "0600000000" }]);
    expect(docPeople({})).toEqual([]);
  });
});
