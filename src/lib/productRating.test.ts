import { describe, expect, it } from "vitest";
import { productRating } from "./productRating";

describe("real product rating", () => {
  it("averages only this product's approved reviews", () => {
    expect(productRating([
      { product_id: "sofa", approved: true, rating: 5 },
      { product_id: "sofa", approved: true, rating: 4 },
      { product_id: "sofa", approved: false, rating: 1 },
      { product_id: "chair", approved: true, rating: 2 },
    ], "sofa")).toEqual({ count: 2, avg: 4.5 });
  });
  it("does not invent a rating or count for an unreviewed product", () => {
    expect(productRating([], "sofa")).toEqual({ count: 0, avg: 0 });
  });
});