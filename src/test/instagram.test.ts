import { describe, it, expect } from "vitest";
import { normalizeInstagramProfile, instagramPostUrl } from "@/lib/instagram";
describe("instagram links", () => {
  it("accepts any profile form", () => {
    for (const v of ["https://instagram.com/sofahome.ma", "instagram.com/sofahome.ma?igsh=abc", "@sofahome.ma", "sofahome.ma", "https://www.instagram.com/sofahome.ma/"])
      expect(normalizeInstagramProfile(v)).toBe("https://www.instagram.com/sofahome.ma/");
  });
  it("parses post and reel links", () => {
    expect(instagramPostUrl("https://www.instagram.com/p/ABC123/?igsh=x")).toBe("https://www.instagram.com/p/ABC123/");
    expect(instagramPostUrl("https://instagram.com/reels/XyZ_9/")).toBe("https://www.instagram.com/reel/XyZ_9/");
    expect(instagramPostUrl("https://www.instagram.com/sofahome.ma/reel/Q1/")).toBe("https://www.instagram.com/reel/Q1/");
    expect(instagramPostUrl("https://www.instagram.com/sofahome.ma/")).toBeNull();
  });
});
