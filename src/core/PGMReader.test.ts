import { describe, expect, test } from "bun:test";
import { readPGM } from "./PGMReader";

describe("PGMReader", () => {
  test("parses P2 (ASCII) PGM", () => {
    const p2 = `P2
3 2
255
0 128 255 50 100 150`;
    const img = readPGM(p2);
    expect(img.width).toBe(3);
    expect(img.height).toBe(2);
    expect(img.getPixel(0, 0)).toBe(0);
    expect(img.getPixel(1, 0)).toBe(128);
    expect(img.getPixel(2, 0)).toBe(255);
    expect(img.getPixel(0, 1)).toBe(50);
    expect(img.getPixel(1, 1)).toBe(100);
    expect(img.getPixel(2, 1)).toBe(150);
  });

  test("parses P2 with comments", () => {
    const p2 = `P2
# this is a comment
3 2
# another comment
255
0 128 255 50 100 150`;
    const img = readPGM(p2);
    expect(img.width).toBe(3);
    expect(img.height).toBe(2);
    expect(img.getPixel(1, 0)).toBe(128);
  });

  test("parses P2 with extra whitespace", () => {
    const p2 = `P2
3   2
255
0  128  255  50  100  150`;
    const img = readPGM(p2);
    expect(img.getPixel(1, 1)).toBe(100);
  });

  test("throws on unsupported magic number", () => {
    expect(() => readPGM("P3\n1 1\n255\n0")).toThrow(/unsupported/i);
  });

  test("throws on invalid header format", () => {
    expect(() => readPGM("P2\n1\n255\n0")).toThrow();
  });

  test("throws on maxval other than 255", () => {
    expect(() => readPGM("P2\n1 1\n100\n0")).toThrow(/maxval/i);
  });

  test("throws on pixel count mismatch", () => {
    expect(() => readPGM("P2\n2 2\n255\n10 20")).toThrow();
  });

  test("parses P5 (binary) PGM", () => {
    const header = "P5\n3 2\n255\n";
    const headerBytes = new TextEncoder().encode(header);
    const pixelBytes = new Uint8Array([0, 128, 255, 50, 100, 150]);
    const combined = new Uint8Array(headerBytes.length + pixelBytes.length);
    combined.set(headerBytes);
    combined.set(pixelBytes, headerBytes.length);
    const img = readPGM(combined);
    expect(img.width).toBe(3);
    expect(img.height).toBe(2);
    expect(img.getPixel(0, 0)).toBe(0);
    expect(img.getPixel(2, 1)).toBe(150);
  });

  test("parses P5 with comments in header", () => {
    const header = "P5\n# comment\n3 2\n255\n";
    const headerBytes = new TextEncoder().encode(header);
    const pixelBytes = new Uint8Array([0, 128, 255, 50, 100, 150]);
    const combined = new Uint8Array(headerBytes.length + pixelBytes.length);
    combined.set(headerBytes);
    combined.set(pixelBytes, headerBytes.length);
    const img = readPGM(combined);
    expect(img.width).toBe(3);
    expect(img.getPixel(1, 0)).toBe(128);
  });
});