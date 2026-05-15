import { describe, expect, test } from "bun:test";
import { GrayscaleImage } from "./Image";
import { convolve, median, MASK_MEAN_3x3, MASK_MEAN_5x5, MASK_LAPLACIAN } from "./localOps";

describe("convolve", () => {
  test("identity mask returns identical image", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      10, 20, 30,
      40, 50, 60,
      70, 80, 90,
    ]));
    const identity = [[0, 0, 0], [0, 1, 0], [0, 0, 0]];
    const result = convolve(img, identity);
    expect(result.getPixel(0, 0)).toBe(10);
    expect(result.getPixel(1, 1)).toBe(50);
    expect(result.getPixel(2, 2)).toBe(90);
  });

  test("3x3 mean mask averages neighboring pixels", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      0, 0, 0,
      0, 9, 0,
      0, 0, 0,
    ]));
    const result = convolve(img, MASK_MEAN_3x3);
    expect(result.getPixel(1, 1)).toBe(1);
  });

  test("5x5 mean mask averages over 5x5 window", () => {
    const img = new GrayscaleImage(5, 5, new Uint8Array([
      0, 0, 0, 0, 0,
      0, 0, 0, 0, 0,
      0, 0, 25, 0, 0,
      0, 0, 0, 0, 0,
      0, 0, 0, 0, 0,
    ]));
    const result = convolve(img, MASK_MEAN_5x5);
    expect(result.getPixel(2, 2)).toBe(1);
  });

  test("Laplacian mask computes correct convolution", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      10, 20, 30,
      40, 50, 60,
      70, 80, 90,
    ]));
    const result = convolve(img, MASK_LAPLACIAN);
    expect(result.getPixel(1, 1)).toBe(0);
  });

  test("clamps negative results to 0", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      100, 100, 100,
      100, 100, 100,
      100, 100, 100,
    ]));
    const result = convolve(img, MASK_LAPLACIAN);
    expect(result.getPixel(1, 1)).toBe(0);
  });

  test("zero-pads border pixels", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      255, 255, 255,
      255, 255, 255,
      255, 255, 255,
    ]));
    const result = convolve(img, MASK_MEAN_3x3);
    expect(result.getPixel(0, 0)).toBeLessThan(255);
  });

  test("does not modify original image", () => {
    const img = new GrayscaleImage(1, 1, new Uint8Array([128]));
    convolve(img, [[1]]);
    expect(img.getPixel(0, 0)).toBe(128);
  });
});

describe("median", () => {
  test("3x3 median on constant image returns same values", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      50, 50, 50,
      50, 50, 50,
      50, 50, 50,
    ]));
    const result = median(img, 3);
    expect(result.getPixel(1, 1)).toBe(50);
  });

  test("3x3 median removes salt noise", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      100, 100, 100,
      100, 255, 100,
      100, 100, 100,
    ]));
    const result = median(img, 3);
    expect(result.getPixel(1, 1)).toBe(100);
  });

  test("3x3 median removes pepper noise", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      100, 100, 100,
      100, 0, 100,
      100, 100, 100,
    ]));
    const result = median(img, 3);
    expect(result.getPixel(1, 1)).toBe(100);
  });

  test("5x5 median on larger image", () => {
    const data = new Uint8Array(25).map((_, i) => i * 10);
    const img = new GrayscaleImage(5, 5, data);
    const result = median(img, 5);
    expect(result.getPixel(2, 2)).toBeGreaterThanOrEqual(0);
    expect(result.getPixel(2, 2)).toBeLessThanOrEqual(255);
  });
});

describe("predefined masks", () => {
  test("MASK_MEAN_3x3 sums to 1", () => {
    const sum = MASK_MEAN_3x3.flat().reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 1)).toBeLessThan(0.001);
  });

  test("MASK_MEAN_5x5 sums to 1", () => {
    const sum = MASK_MEAN_5x5.flat().reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 1)).toBeLessThan(0.001);
  });

  test("MASK_LAPLACIAN sums to 0", () => {
    const sum = MASK_LAPLACIAN.flat().reduce((a, b) => a + b, 0);
    expect(sum).toBe(0);
  });
});