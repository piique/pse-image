import { describe, expect, test } from "bun:test";
import { GrayscaleImage } from "./Image";
import { brightness, threshold, complement } from "./pointOps";

describe("brightness", () => {
  test("adds positive delta to every pixel", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([10, 20, 30, 40]));
    const result = brightness(img, 50);
    expect(result.getPixel(0, 0)).toBe(60);
    expect(result.getPixel(1, 0)).toBe(70);
    expect(result.getPixel(0, 1)).toBe(80);
    expect(result.getPixel(1, 1)).toBe(90);
  });

  test("adds negative delta to every pixel", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([100, 90, 80, 70]));
    const result = brightness(img, -30);
    expect(result.getPixel(0, 0)).toBe(70);
    expect(result.getPixel(1, 0)).toBe(60);
  });

  test("clamps to 255 when exceeding max", () => {
    const img = new GrayscaleImage(2, 1, new Uint8Array([200, 250]));
    const result = brightness(img, 100);
    expect(result.getPixel(0, 0)).toBe(255);
    expect(result.getPixel(1, 0)).toBe(255);
  });

  test("clamps to 0 when going below min", () => {
    const img = new GrayscaleImage(2, 1, new Uint8Array([10, 5]));
    const result = brightness(img, -20);
    expect(result.getPixel(0, 0)).toBe(0);
    expect(result.getPixel(1, 0)).toBe(0);
  });

  test("does not modify original image", () => {
    const img = new GrayscaleImage(1, 1, new Uint8Array([100]));
    brightness(img, 50);
    expect(img.getPixel(0, 0)).toBe(100);
  });

  test("zero delta returns identical image", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([10, 20, 30, 40]));
    const result = brightness(img, 0);
    expect(result.getPixel(0, 0)).toBe(10);
    expect(result.getPixel(1, 1)).toBe(40);
  });
});

describe("threshold", () => {
  test("pixels above level become 255, below become 0", () => {
    const img = new GrayscaleImage(4, 1, new Uint8Array([50, 100, 150, 200]));
    const result = threshold(img, 125);
    expect(result.getPixel(0, 0)).toBe(0);
    expect(result.getPixel(1, 0)).toBe(0);
    expect(result.getPixel(2, 0)).toBe(255);
    expect(result.getPixel(3, 0)).toBe(255);
  });

  test("pixel equal to level becomes 0", () => {
    const img = new GrayscaleImage(1, 1, new Uint8Array([128]));
    const result = threshold(img, 128);
    expect(result.getPixel(0, 0)).toBe(0);
  });

  test("level 0 makes all non-zero pixels white", () => {
    const img = new GrayscaleImage(3, 1, new Uint8Array([0, 1, 128]));
    const result = threshold(img, 0);
    expect(result.getPixel(0, 0)).toBe(0);
    expect(result.getPixel(1, 0)).toBe(255);
    expect(result.getPixel(2, 0)).toBe(255);
  });

  test("level 255 makes all pixels black", () => {
    const img = new GrayscaleImage(2, 1, new Uint8Array([0, 254]));
    const result = threshold(img, 255);
    expect(result.getPixel(0, 0)).toBe(0);
    expect(result.getPixel(1, 0)).toBe(0);
  });
});

describe("complement", () => {
  test("inverts pixel values", () => {
    const img = new GrayscaleImage(3, 1, new Uint8Array([0, 128, 255]));
    const result = complement(img);
    expect(result.getPixel(0, 0)).toBe(255);
    expect(result.getPixel(1, 0)).toBe(127);
    expect(result.getPixel(2, 0)).toBe(0);
  });

  test("double complement returns original", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([10, 50, 200, 240]));
    const result = complement(complement(img));
    expect(result.getPixel(0, 0)).toBe(10);
    expect(result.getPixel(1, 0)).toBe(50);
    expect(result.getPixel(0, 1)).toBe(200);
    expect(result.getPixel(1, 1)).toBe(240);
  });
});