import { describe, expect, test } from "bun:test";
import { GrayscaleImage } from "./Image";

describe("GrayscaleImage", () => {
  test("creates image with correct dimensions and pixel data", () => {
    const data = new Uint8Array([0, 128, 255, 50]);
    const img = new GrayscaleImage(2, 2, data);
    expect(img.width).toBe(2);
    expect(img.height).toBe(2);
  });

  test("getPixel returns correct value", () => {
    const data = new Uint8Array([10, 20, 30, 40]);
    const img = new GrayscaleImage(2, 2, data);
    expect(img.getPixel(0, 0)).toBe(10);
    expect(img.getPixel(1, 0)).toBe(20);
    expect(img.getPixel(0, 1)).toBe(30);
    expect(img.getPixel(1, 1)).toBe(40);
  });

  test("setPixel updates value", () => {
    const data = new Uint8Array([10, 20, 30, 40]);
    const img = new GrayscaleImage(2, 2, data);
    img.setPixel(0, 0, 99);
    expect(img.getPixel(0, 0)).toBe(99);
  });

  test("setPixel clamps to 0–255", () => {
    const data = new Uint8Array([100]);
    const img = new GrayscaleImage(1, 1, data);
    img.setPixel(0, 0, 300);
    expect(img.getPixel(0, 0)).toBe(255);
    img.setPixel(0, 0, -10);
    expect(img.getPixel(0, 0)).toBe(0);
  });

  test("clone produces independent copy", () => {
    const data = new Uint8Array([10, 20, 30, 40]);
    const img = new GrayscaleImage(2, 2, data);
    const copy = img.clone();
    expect(copy.width).toBe(img.width);
    expect(copy.height).toBe(img.height);
    expect(copy.getPixel(0, 0)).toBe(10);
    copy.setPixel(0, 0, 99);
    expect(img.getPixel(0, 0)).toBe(10);
  });

  test("getPixel throws for out-of-bounds coordinates", () => {
    const data = new Uint8Array([10]);
    const img = new GrayscaleImage(1, 1, data);
    expect(() => img.getPixel(1, 0)).toThrow();
    expect(() => img.getPixel(0, 1)).toThrow();
    expect(() => img.getPixel(-1, 0)).toThrow();
  });

  test("setPixel throws for out-of-bounds coordinates", () => {
    const data = new Uint8Array([10]);
    const img = new GrayscaleImage(1, 1, data);
    expect(() => img.setPixel(1, 0, 5)).toThrow();
    expect(() => img.setPixel(-1, 0, 5)).toThrow();
  });

  test("data length must match width * height", () => {
    const data = new Uint8Array([10, 20]);
    expect(() => new GrayscaleImage(2, 2, data)).toThrow();
  });

  test("creates blank image with all zeros", () => {
    const img = GrayscaleImage.blank(3, 2);
    expect(img.width).toBe(3);
    expect(img.height).toBe(2);
    expect(img.getPixel(0, 0)).toBe(0);
    expect(img.getPixel(2, 1)).toBe(0);
  });
});