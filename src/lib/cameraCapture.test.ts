import { expect, it } from "vitest";
import { coverCrop, productFilter } from "./cameraCapture";

it("captures the same centered object-cover camera region as the screen", () => {
  expect(coverCrop(1920, 1080, 390, 844)).toEqual({ x: 710.4739336492892, y: 0, width: 499.0521327014218, height: 1080 });
});
it("keeps the default product appearance unchanged", () => {
  expect(productFilter(100)).toBe("brightness(1) contrast(1)");
});