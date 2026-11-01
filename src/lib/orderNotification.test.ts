import { describe, expect, it } from "vitest";
import { notificationOrderId, orderNotificationTarget } from "./orderNotification";

const id = "7d0b46d6-6705-410a-a000-5601378f20e0";
describe("order notification destination", () => {
  it("opens the exact order in the existing Orders route", () => {
    expect(orderNotificationTarget({ order_id: id })).toEqual({ to: "/admin/orders", search: { order_id: id } });
  });
  it("falls back to Orders when the ID is missing", () => {
    expect(orderNotificationTarget({})).toEqual({ to: "/admin/orders", search: {} });
  });
  it("falls back to Orders for an invalid ID and ignores arbitrary paths", () => {
    expect(orderNotificationTarget({ order_id: "../../admin", path: "https://example.com" })).toEqual({ to: "/admin/orders", search: {} });
    expect(notificationOrderId(12)).toBeUndefined();
  });
});