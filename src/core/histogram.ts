/**
 * @module histogram
 *
 * Histogram computation for grayscale images.
 */

import { GrayscaleImage } from "./Image";

/**
 * Compute the intensity histogram of a grayscale image.
 *
 * Returns an array of 256 bins where `hist[i]` is the number of pixels
 * with intensity `i` (0 = black, 255 = white).
 *
 * @param image - Source grayscale image.
 * @returns An array of 256 non-negative integers. Index maps to pixel intensity.
 *
 * @example
 * ```ts
 * const hist = computeHistogram(img);
 * console.log(hist[0]);   // count of pure-black pixels
 * console.log(hist[255]); // count of pure-white pixels
 * ```
 */
export function computeHistogram(image: GrayscaleImage): number[] {
  const hist = new Array(256).fill(0);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      hist[image.getPixel(x, y)]++;
    }
  }
  return hist;
}