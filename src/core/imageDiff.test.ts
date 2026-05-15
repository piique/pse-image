import { describe, expect, test } from "bun:test";
import { GrayscaleImage } from "./Image";
import { imageDiff } from "./imageDiff";

describe("imageDiff", () => {
  test("identical images produce all zeros", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([10, 20, 30, 40]));
    const result = imageDiff(img, img);
    expect(result.getPixel(0, 0)).toBe(0);
    expect(result.getPixel(1, 0)).toBe(0);
    expect(result.getPixel(0, 1)).toBe(0);
    expect(result.getPixel(1, 1)).toBe(0);
  });

  test("complementary images produce all 255", () => {
    const a = new GrayscaleImage(2, 1, new Uint8Array([0, 128]));
    const b = new GrayscaleImage(2, 1, new Uint8Array([255, 128]));
    const result = imageDiff(a, b);
    expect(result.getPixel(0, 0)).toBe(255);
    expect(result.getPixel(1, 0)).toBe(0);
  });

  test("computes absolute difference", () => {
    const a = new GrayscaleImage(3, 1, new Uint8Array([100, 50, 200]));
    const b = new GrayscaleImage(3, 1, new Uint8Array([80, 150, 200]));
    const result = imageDiff(a, b);
    expect(result.getPixel(0, 0)).toBe(20);
    expect(result.getPixel(1, 0)).toBe(100);
    expect(result.getPixel(2, 0)).toBe(0);
  });

  test("throws on dimension mismatch", () => {
    const a = new GrayscaleImage(2, 2, new Uint8Array([0, 0, 0, 0]));
    const b = new GrayscaleImage(3, 1, new Uint8Array([0, 0, 0]));
    expect(() => imageDiff(a, b)).toThrow();
  });

  test("does not modify original images", () => {
    const a = new GrayscaleImage(1, 1, new Uint8Array([100]));
    const b = new GrayscaleImage(1, 1, new Uint8Array([80]));
    imageDiff(a, b);
    expect(a.getPixel(0, 0)).toBe(100);
    expect(b.getPixel(0, 0)).toBe(80);
  });
});