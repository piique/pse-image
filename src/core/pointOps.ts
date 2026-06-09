/**
 * @module pointOps
 *
 * Point (pixel-wise) image operations. Each output pixel depends **only** on
 * the corresponding input pixel — no neighbourhood is consulted.
 *
 * Operations in this module:
 * - **brightness** – additive brightness adjustment
 * - **threshold**  – binary thresholding
 * - **complement** – photographic negative (255 − pixel)
 */

import { GrayscaleImage } from "./Image";

/**
 * Adjust image brightness by adding a constant delta to every pixel.
 *
 * Values are clamped to [0, 255] internally by {@link GrayscaleImage.setPixel},
 * so overflow/underflow wraps gracefully.
 *
 * @param image - Source grayscale image.
 * @param delta - Brightness offset. Positive brightens, negative darkens.
 * @returns A new image where each pixel = `original + delta` (clamped).
 *
 * @example
 * ```ts
 * const brighter = brightness(img, 50);  // every pixel +50
 * const darker   = brightness(img, -30); // every pixel −30
 * ```
 */
export function brightness(image: GrayscaleImage, delta: number): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      result.setPixel(x, y, image.getPixel(x, y) + delta);
    }
  }
  return result;
}

/**
 * Apply binary thresholding: pixels above `level` become white (255),
 * all others become black (0).
 *
 * @param image - Source grayscale image.
 * @param level - Threshold value in [0, 255].
 * @returns A new binary (black & white) image.
 *
 * @example
 * ```ts
 * const binary = threshold(img, 128);
 * // pixels > 128 → 255, pixels ≤ 128 → 0
 * ```
 */
export function threshold(image: GrayscaleImage, level: number): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      result.setPixel(x, y, image.getPixel(x, y) > level ? 255 : 0);
    }
  }
  return result;
}

/**
 * Compute the photographic negative (complement) of the image.
 * Each pixel is mapped through `255 − value`, inverting the intensity range.
 *
 * @param image - Source grayscale image.
 * @returns A new image where dark regions become bright and vice-versa.
 *
 * @example
 * ```ts
 * const neg = complement(img); // 255 − pixel for every pixel
 * ```
 */
export function complement(image: GrayscaleImage): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      result.setPixel(x, y, 255 - image.getPixel(x, y));
    }
  }
  return result;
}