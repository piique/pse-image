import { describe, expect, test } from "bun:test";
import { readPGM } from "./PGMReader";
import { writePGM } from "./PGMWriter";
import { GrayscaleImage } from "./Image";

describe("PGMWriter", () => {
  test("writes P2 (ASCII) PGM string", () => {
    const img = new GrayscaleImage(2, 2, new Uint8Array([0, 128, 255, 50]));
    const output = writePGM(img, "P2");
    expect(output).toContain("P2");
    expect(output).toContain("2 2");
    expect(output).toContain("255");
    expect(output).toContain("0");
    expect(output).toContain("128");
    expect(output).toContain("255");
    expect(output).toContain("50");
  });

  test("P2 roundtrip: write then read produces identical image", () => {
    const original = new GrayscaleImage(
      3,
      2,
      new Uint8Array([0, 128, 255, 50, 100, 150])
    );
    const written = writePGM(original, "P2");
    const restored = readPGM(written);
    expect(restored.width).toBe(original.width);
    expect(restored.height).toBe(original.height);
    for (let y = 0; y < original.height; y++) {
      for (let x = 0; x < original.width; x++) {
        expect(restored.getPixel(x, y)).toBe(original.getPixel(x, y));
      }
    }
  });

  test("P5 roundtrip: write then read produces identical image", () => {
    const original = new GrayscaleImage(
      3,
      2,
      new Uint8Array([0, 128, 255, 50, 100, 150])
    );
    const written = writePGM(original, "P5");
    const restored = readPGM(written);
    expect(restored.width).toBe(original.width);
    expect(restored.height).toBe(original.height);
    for (let y = 0; y < original.height; y++) {
      for (let x = 0; x < original.width; x++) {
        expect(restored.getPixel(x, y)).toBe(original.getPixel(x, y));
      }
    }
  });

  test("defaults to P5 format", () => {
    const img = new GrayscaleImage(1, 1, new Uint8Array([42]));
    const output = writePGM(img);
    expect(output).toBeInstanceOf(Uint8Array);
    const restored = readPGM(output);
    expect(restored.getPixel(0, 0)).toBe(42);
  });

  test("writes P2 with correct line wrapping at 70 characters", () => {
    const data = new Uint8Array(20).map((_, i) => i * 13);
    const img = new GrayscaleImage(20, 1, data);
    const output = writePGM(img, "P2") as string;
    const lines = output.split("\n");
    for (let i = 2; i < lines.length; i++) {
      expect(lines[i].length).toBeLessThanOrEqual(70);
    }
  });
});