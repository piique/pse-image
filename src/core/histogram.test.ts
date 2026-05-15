import { describe, expect, test } from "bun:test";
import { GrayscaleImage } from "./Image";
import { computeHistogram } from "./histogram";

describe("computeHistogram", () => {
  test("returns 256-length array", () => {
    const img = GrayscaleImage.blank(2, 2);
    const hist = computeHistogram(img);
    expect(hist.length).toBe(256);
  });

  test("uniform single-value image has count at that bin", () => {
    const img = new GrayscaleImage(3, 2, new Uint8Array([50, 50, 50, 50, 50, 50]));
    const hist = computeHistogram(img);
    expect(hist[50]).toBe(6);
    expect(hist[0]).toBe(0);
    expect(hist[255]).toBe(0);
  });

  test("black image has all pixels at bin 0", () => {
    const img = GrayscaleImage.blank(4, 4);
    const hist = computeHistogram(img);
    expect(hist[0]).toBe(16);
  });

  test("white image has all pixels at bin 255", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([255, 255, 255, 255]));
    const hist = computeHistogram(img);
    expect(hist[255]).toBe(4);
  });

  test("histogram sums to total pixel count", () => {
    const data = new Uint8Array(20).map((_, i) => i * 12);
    const img = new GrayscaleImage(5, 4, data);
    const hist = computeHistogram(img);
    const sum = hist.reduce((a, b) => a + b, 0);
    expect(sum).toBe(20);
  });

  test("single pixel image", () => {
    const img = new GrayscaleImage(1, 1, new Uint8Array([128]));
    const hist = computeHistogram(img);
    expect(hist[128]).toBe(1);
    expect(hist[0]).toBe(0);
  });
});