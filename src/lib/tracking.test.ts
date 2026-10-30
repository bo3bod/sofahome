import { describe, it, expect } from "vitest";
import { reviewOpensAt, stepIndex } from "./tracking";

describe("tracking", () => {
  it("opens the review form 1 hour (60 min) after delivery by default", () => {
    expect(reviewOpensAt("2026-01-01T10:00:00Z", 60)).toBe(new Date("2026-01-01T11:00:00Z").getTime());
  });
  it("no review before delivery", () => {
    expect(reviewOpensAt(null, 60)).toBeNull();
  });
  it("packed comes between preparation and shipping", () => {
    expect(stepIndex("packed")).toBeGreaterThan(stepIndex("confirmed"));
    expect(stepIndex("packed")).toBeLessThan(stepIndex("shipped"));
  });
});
