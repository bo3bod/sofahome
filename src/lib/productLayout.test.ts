import { describe, it, expect } from "vitest";
import { normalizeLayout, layoutRows } from "./productLayout";

describe("product layout", () => {
  it("keeps saved order and appends missing sections", () => {
    const l = normalizeLayout({ sections: [{ key: "reviews" }, { key: "gallery" }] });
    expect(l.sections.map((s) => s.key).slice(0, 3)).toEqual(["reviews", "gallery", "info"]);
    expect(l.sections).toHaveLength(7);
  });
  it("puts description under photos when ordered that way", () => {
    const l = normalizeLayout({ side_by_side: false, sections: [{ key: "gallery" }, { key: "desc" }, { key: "reviews" }, { key: "info" }] });
    expect(layoutRows(l).slice(0, 3)).toEqual([["gallery"], ["desc"], ["reviews"]]);
  });
  it("hidden sections are not rendered", () => {
    const l = normalizeLayout({ sections: [{ key: "trust", hidden: true }] });
    expect(layoutRows(l).flat()).not.toContain("trust");
  });
  it("adjacent photos and info share a row", () => {
    expect(layoutRows(normalizeLayout({ gallery_right: true }))[0]).toEqual(["info", "gallery"]);
  });
});
