import { expect, it } from "vitest";
import { coverCrop, productOpacity } from "./cameraCapture";

it("captures the same centered object-cover camera region as the screen", () => {
  const crop = coverCrop(1920, 1080, 390, 844);
  expect(crop.x).toBeCloseTo(710.4739336492892);
  expect(crop.width).toBeCloseTo(499.0521327014218);
  expect(crop.y).toBe(0);
  expect(crop.height).toBe(1080);
});
it("shows the product fully at maximum visibility", () => {
  expect(productOpacity(100)).toBe(1);
});
it("reduces visibility using transparency only", () => {
  expect(productOpacity(50)).toBe(0.5);
  expect(productOpacity(0)).toBe(0);
});