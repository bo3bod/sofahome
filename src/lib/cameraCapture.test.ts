import { expect, it } from "vitest";
import { coverCrop, productFilter } from "./cameraCapture";

it("captures the same centered object-cover camera region as the screen", () => {
  const crop = coverCrop(1920, 1080, 390, 844);
  expect(crop.x).toBeCloseTo(710.4739336492892);
  expect(crop.width).toBeCloseTo(499.0521327014218);
  expect(crop.y).toBe(0);
  expect(crop.height).toBe(1080);
});
it("keeps the default product appearance unchanged", () => {
  expect(productFilter(100)).toBe("brightness(1) contrast(1)");
});