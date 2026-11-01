import { describe, it, expect } from "vitest";
import { normalizeLayout, layoutRows } from "./productLayout";

describe("product layout", () => {
  it("keeps saved order and appends missing sections", () => {
    const l = normalizeLayout({ sections: [{ key: "reviews" }, { key: "gallery" }, { key: "video", hidden: true }] });
    expect(l.sections.map((s) => s.key).slice(0, 4)).toEqual(["reviews", "gallery", "video", "info"]);
    expect(l.sections).toHaveLength(8);
  });
  it("puts description under photos when ordered that way", () => {
    const l = normalizeLayout({ side_by_side: false, sections: [{ key: "gallery" }, { key: "desc" }, { key: "reviews" }, { key: "info" }, { key: "video" }] });
    expect(layoutRows(l).slice(0, 3)).toEqual([["gallery"], ["desc"], ["reviews"]]);
  });
  it("hidden sections are not rendered", () => {
    const l = normalizeLayout({ sections: [{ key: "trust", hidden: true }] });
    expect(layoutRows(l).flat()).not.toContain("trust");
  });
  it("adjacent photos and info share a row", () => {
    expect(layoutRows(normalizeLayout({ gallery_right: true }))[0]).toEqual(["info", "gallery"]);
  });
  it("upgrades legacy sections to specs, video, description, reviews with recommendations last", () => {
    const layout = normalizeLayout({ sections: ["gallery", "info", "trust", "related", "desc", "specs", "reviews"].map((key) => ({ key })) });
    expect(layout.sections.map((item) => item.key)).toEqual(["gallery", "info", "trust", "specs", "video", "desc", "reviews", "related"]);
  });
});
