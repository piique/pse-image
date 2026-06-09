/**
 * @module PGMWriter
 *
 * Serialiser for the PGM (Portable GrayMap) image format.
 *
 * Supports both:
 * - **P2** (ASCII / plain) — human-readable, lines kept under 70 characters.
 * - **P5** (binary / raw)  — compact, suitable for file I/O.
 */

import { GrayscaleImage } from "./Image";

/**
 * Write a grayscale image to the PGM format.
 *
 * @param image  - The image to serialise.
 * @param format - PGM variant: `"P2"` for ASCII or `"P5"` for binary.
 *                 Defaults to `"P5"` (binary) which is the most compact.
 * @returns A `string` for P2 format, or a `Uint8Array` for P5 format.
 *
 * @example
 * ```ts
 * const p5 = writePGM(img);            // binary, Uint8Array
 * const p2 = writePGM(img, "P2");       // ASCII,  string
 * ```
 */
export function writePGM(
  image: GrayscaleImage,
  format: "P2" | "P5" = "P5"
): string | Uint8Array {
  if (format === "P2") {
    return writeP2(image);
  }
  return writeP5(image);
}

/**
 * Serialise an image as a P2 (ASCII) PGM string.
 *
 * Pixel values are written as decimal numbers separated by spaces,
 * with line breaks to keep each line under 70 characters (PGM convention).
 *
 * @param image - The image to serialise.
 * @returns The P2 PGM content as a string.
 */
function writeP2(image: GrayscaleImage): string {
  const lines: string[] = [];
  lines.push("P2");
  lines.push(`${image.width} ${image.height}`);
  lines.push("255");

  let currentLine = "";
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const val = image.getPixel(x, y).toString();
      if (currentLine.length + val.length + 1 > 70) {
        lines.push(currentLine.trim());
        currentLine = val;
      } else {
        currentLine += (currentLine.length > 0 ? " " : "") + val;
      }
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine.trim());
  }

  return lines.join("\n") + "\n";
}

/**
 * Serialise an image as a P5 (binary) PGM byte array.
 *
 * The header is ASCII text (magic, dimensions, maxval) followed by a single
 * newline, then the raw pixel bytes in row-major order.
 *
 * @param image - The image to serialise.
 * @returns The P5 PGM content as a `Uint8Array`.
 */
function writeP5(image: GrayscaleImage): Uint8Array {
  const header = `P5\n${image.width} ${image.height}\n255\n`;
  const headerBytes = new TextEncoder().encode(header);
  const result = new Uint8Array(headerBytes.length + image.data.length);
  result.set(headerBytes);
  result.set(image.data, headerBytes.length);
  return result;
}