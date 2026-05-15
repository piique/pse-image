import { describe, expect, test } from "bun:test";
import { GrayscaleImage } from "./Image";
import { erode, dilate } from "./morphology";

const CROSS_3x3 = [
  [0, 1, 0],
  [1, 1, 1],
  [0, 1, 0],
];

const SQUARE_3x3 = [
  [1, 1, 1],
  [1, 1, 1],
  [1, 1, 1],
];

describe("erode", () => {
  test("erode with cross on single bright pixel removes it", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      0, 0, 0,
      0, 255, 0,
      0, 0, 0,
    ]));
    const result = erode(img, CROSS_3x3);
    expect(result.getPixel(1, 1)).toBe(0);
  });

  test("erode with cross preserves center of bright region", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      200, 200, 200,
      200, 255, 200,
      200, 200, 200,
    ]));
    const result = erode(img, CROSS_3x3);
    expect(result.getPixel(1, 1)).toBe(200);
    expect(result.getPixel(0, 0)).toBe(200);
  });

  test("erode with square on bright pixel removes it", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      0, 0, 0,
      0, 255, 0,
      0, 0, 0,
    ]));
    const result = erode(img, SQUARE_3x3);
    expect(result.getPixel(1, 1)).toBe(0);
  });

  test("erode on constant image returns same values", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([100, 100, 100, 100]));
    const result = erode(img, CROSS_3x3);
    expect(result.getPixel(0, 0)).toBe(100);
    expect(result.getPixel(1, 1)).toBe(100);
  });

  test("erode takes minimum under structuring element", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      10, 20, 30,
      40, 50, 60,
      70, 80, 90,
    ]));
    const result = erode(img, SQUARE_3x3);
    expect(result.getPixel(1, 1)).toBe(10);
  });

  test("erode does not modify original image", () => {
    const img = new GrayscaleImage(1, 1, new Uint8Array([128]));
    erode(img, [[1]]);
    expect(img.getPixel(0, 0)).toBe(128);
  });
});

describe("dilate", () => {
  test("dilate with cross on single bright pixel expands it", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      0, 0, 0,
      0, 255, 0,
      0, 0, 0,
    ]));
    const result = dilate(img, CROSS_3x3);
    expect(result.getPixel(1, 1)).toBe(255);
    expect(result.getPixel(0, 1)).toBe(255);
    expect(result.getPixel(1, 0)).toBe(255);
    expect(result.getPixel(2, 1)).toBe(255);
    expect(result.getPixel(1, 2)).toBe(255);
    expect(result.getPixel(0, 0)).toBe(0);
  });

  test("dilate on constant image returns same values", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([100, 100, 100, 100]));
    const result = dilate(img, CROSS_3x3);
    expect(result.getPixel(0, 0)).toBe(100);
    expect(result.getPixel(1, 1)).toBe(100);
  });

  test("dilate takes maximum under structuring element", () => {
    const img = new GrayscaleImage(3, 3, new Uint8Array([
      10, 20, 30,
      40, 50, 60,
      70, 80, 90,
    ]));
    const result = dilate(img, SQUARE_3x3);
    expect(result.getPixel(1, 1)).toBe(90);
  });

  test("dilate does not modify original image", () => {
    const img = new GrayscaleImage(1, 1, new Uint8Array([128]));
    dilate(img, [[1]]);
    expect(img.getPixel(0, 0)).toBe(128);
  });
});