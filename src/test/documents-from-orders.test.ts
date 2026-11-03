import { describe, it, expect } from "vitest";
import { ordersWithoutDoc, isDuplicate } from "@/lib/gestion";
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
});
