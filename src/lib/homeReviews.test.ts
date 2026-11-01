import { describe, expect, it } from "vitest";
import type { Product, Review } from "./data";
import { approvedHomeReviews } from "./homeReviews";

const review = (id: string, approved: boolean, product_id = "sofa"): Review => ({
  id, approved, product_id, name: "Client", city: "Rabat", rating: 4,
  quality: null, value: null, title: "", body: "", recommend: true, created_at: "2026-11-01",
});

describe("homepage approved reviews", () => {
  it("includes every approved review and excludes pending reviews", () => {
    const rows = [review("accepted", true), review("pending", false), review("other", true, "armchair")];
    expect(approvedHomeReviews(rows, []).map(({ review }) => review.id)).toEqual(["accepted", "other"]);
  });
  it("matches each review to its own product without dropping unavailable products' reviews", () => {
    const product = { id: "sofa", slug: "sofa", title: "Sofa" } as Product;
    const result = approvedHomeReviews([review("one", true), review("two", true, "missing")], [product]);
    expect(result[0].product?.slug).toBe("sofa");
    expect(result[1].review.id).toBe("two");
    expect(result[1].product).toBeUndefined();
  });
});