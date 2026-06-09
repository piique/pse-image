/**
 * @module imageDiff
 *
 * Absolute pixel-wise difference between two grayscale images.
 * Useful for visualising the result of an image processing pipeline
 * or for asserting processing correctness in tests.
 */

import { GrayscaleImage } from "./Image";

/**
 * Compute the absolute difference between two same-sized grayscale images.
 *
 * Each output pixel is `|a(x,y) − b(x,y)|`, yielding values in [0, 255].
 * A completely black result means the images are identical.
 *
 * @param a - First image.
 * @param b - Second image. Must have the same dimensions as `a`.
 * @returns A new image where each pixel holds the absolute difference.
 * @throws {Error} If the two images have different dimensions.
 *
 * @example
 * ```ts
 * const diff = imageDiff(original, processed);
 * // diff pixels are 0 where both images match
 * ```
 */
export function imageDiff(a: GrayscaleImage, b: GrayscaleImage): GrayscaleImage {
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error(
      `Image dimensions must match: ${a.width}x${a.height} vs ${b.width}x${b.height}`
    );
  }
  const result = GrayscaleImage.blank(a.width, a.height);
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      result.setPixel(x, y, Math.abs(a.getPixel(x, y) - b.getPixel(x, y)));
    }
  }
  return result;
}