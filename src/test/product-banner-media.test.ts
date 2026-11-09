import { describe, expect, it } from "vitest";
import { productBannerMedia } from "@/lib/productBannerMedia";

describe("color banner media", () => {
  it("does not put ordinary color photos or swatches in the video block", () => {
    expect(productBannerMedia([], { label: "Rouge", swatch: "swatch.jpg", images: ["one.jpg", "two.jpg"] })).toEqual([]);
  });
  it("shows only the explicitly assigned image of the selected color", () => {
    const colors = [{ label: "Rouge", images: ["one.jpg"], banner_image_url: "rouge.jpg" }, { label: "Vert", images: [], banner_image_url: "vert.jpg" }];
    expect(productBannerMedia([], colors[0])).toEqual([{ url: "rouge.jpg", type: "image" }]);
    expect(productBannerMedia([], colors[1])).toEqual([{ url: "vert.jpg", type: "image" }]);
    expect(productBannerMedia([])).toEqual([]);
  });
  it("retains existing product and selected-color videos without duplicates", () => {
    expect(productBannerMedia([{ url: "demo.mp4", type: "video" }], { label: "Rouge", images: ["demo.mp4", "color.webm?token=x", "photo.jpg"] })).toEqual([{ url: "demo.mp4", type: "video" }, { url: "color.webm?token=x", type: "video" }]);
  });
});