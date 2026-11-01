import { describe, expect, it } from "vitest";
import { storefrontImage } from "./storefrontImages";
import imageIndex from "./storefrontImageIndex.json";

describe("optimized storefront images", () => {
  it("uses a lightweight CDN copy for a known original without depending on its signature", () => {
    const path = Object.keys(imageIndex)[0];
    expect(path).toBeDefined();
    const source = `https://images.example${path}?token=original`;
    expect(storefrontImage(source)).toMatch(/^\/__l5e\/assets-v1\//);
    expect(storefrontImage(source)).toBe(storefrontImage(source.replace("original", "renewed")));
  });
  it("preserves unknown, local and newly uploaded images", () => {
    for (const source of ["/photo.webp", "blob:local-photo", "https://images.example/new.png", "https://images.example/storage/v1/object/sign/media/new.png?token=keep"]) {
      expect(storefrontImage(source)).toBe(source);
    }
  });
  it("selects smaller thumbnail copies separately from display copies", () => {
    const entry = Object.entries(imageIndex).find(([, variants]) => "display" in variants && "thumb" in variants);
    expect(entry).toBeDefined();
    if (!entry) throw new Error("Missing display and thumbnail variants");
    const source = `https://images.example${entry[0]}`;
    expect(storefrontImage(source, true)).not.toBe(storefrontImage(source));
    expect(storefrontImage(source, true)).toMatch(/^\/__l5e\/assets-v1\//);
  });
});