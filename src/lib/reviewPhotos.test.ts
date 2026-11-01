import { describe, expect, it } from "vitest";
import { reviewPhotoUploadSchema } from "./reviewPhotos";

describe("customer review photos", () => {
  const photo = { type: "image/jpeg", data: "/9j/AA==" };
  const product_id = "11111111-1111-4111-8111-111111111111";
  it("accepts more than one photo for a review", () => {
    expect(reviewPhotoUploadSchema.parse({ product_id, photos: [photo, photo] }).photos).toHaveLength(2);
  });
  it("bounds uploads to four photos to match the existing review flow", () => {
    expect(reviewPhotoUploadSchema.safeParse({ product_id, photos: Array(5).fill(photo) }).success).toBe(false);
  });
  it("rejects non-image payload types", () => {
    expect(reviewPhotoUploadSchema.safeParse({ product_id, photos: [{ ...photo, type: "text/html" }] }).success).toBe(false);
  });
});