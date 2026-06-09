/**
 * @module localOps
 *
 * Local (neighbourhood-based) image operations. Each output pixel is computed
 * from a window of surrounding input pixels.
 *
 * Key operations:
 * - **convolve** – applies an arbitrary convolution mask (kernel)
 * - **median**   – median filter for noise reduction
 *
 * Pre-defined masks are also exported for convenience.
 */

import { GrayscaleImage } from "./Image";

/** 3×3 uniform mean (box) filter — each of the 9 neighbours gets weight 1/9. */
export const MASK_MEAN_3x3: number[][] = [
  [1 / 9, 1 / 9, 1 / 9],
  [1 / 9, 1 / 9, 1 / 9],
  [1 / 9, 1 / 9, 1 / 9],
];

/** 5×5 uniform mean (box) filter — each of the 25 neighbours gets weight 1/25. */
export const MASK_MEAN_5x5: number[][] = [
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
];

/**
 * 3×3 Laplacian edge-detection kernel.
 * Highlights regions of rapid intensity change (edges).
 * The centre weight is −4, cardinal neighbours are +1.
 */
export const MASK_LAPLACIAN: number[][] = [
  [0, 1, 0],
  [1, -4, 1],
  [0, 1, 0],
];

/** Lookup table of predefined masks, keyed by human-readable name. */
export const PREDEFINED_MASKS: Record<string, number[][]> = {
  "Mean 3x3": MASK_MEAN_3x3,
  "Mean 5x5": MASK_MEAN_5x5,
  Laplacian: MASK_LAPLACIAN,
};

/**
 * Convolve a grayscale image with an arbitrary 2D mask (kernel).
 *
 * For each output pixel, the kernel is centred on that position. Pixels
 * outside the image bounds are treated as **0** (zero-padding). The result
 * is clamped to [0, 255] by {@link GrayscaleImage.setPixel}.
 *
 * @param image - Source grayscale image.
 * @param mask  - 2D kernel array. `mask[j][i]` is the weight at row offset `j`,
 *                column offset `i` relative to the kernel centre. Must be
 *                rectangular (all rows same length) and have odd dimensions
 *                for a well-defined centre.
 * @returns A new image with the convolution result.
 *
 * @example
 * ```ts
 * import { convolve, MASK_LAPLACIAN } from "./localOps";
 * const edges = convolve(img, MASK_LAPLACIAN);
 * ```
 */
export function convolve(image: GrayscaleImage, mask: number[][]): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  const mH = mask.length;
  const mW = mask[0].length;
  const cx = Math.floor(mW / 2);
  const cy = Math.floor(mH / 2);

  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      let sum = 0;
      for (let j = 0; j < mH; j++) {
        for (let i = 0; i < mW; i++) {
          const nx = x + i - cx;
          const ny = y + j - cy;
          if (nx >= 0 && nx < image.width && ny >= 0 && ny < image.height) {
            sum += image.getPixel(nx, ny) * mask[j][i];
          }
        }
      }
      result.setPixel(x, y, sum);
    }
  }
  return result;
}

/**
 * Apply a median filter of the given odd-sized window.
 *
 * For each pixel, collects all neighbours in a `size × size` window,
 * sorts them, and picks the median. Excellent for removing **salt-and-pepper**
 * noise while preserving edges better than a mean filter.
 *
 * Pixels outside the image bounds are simply **ignored** (no padding is applied;
 * the median is computed from the available neighbours only).
 *
 * @param image - Source grayscale image.
 * @param size  - Window side length. Must be an odd integer (3, 5, 7, …).
 * @returns A new image with the median-filtered result.
 *
 * @example
 * ```ts
 * const denoised = median(noisyImg, 3); // 3×3 median filter
 * ```
 */
export function median(image: GrayscaleImage, size: number): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  const half = Math.floor(size / 2);

  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const values: number[] = [];
      for (let j = -half; j <= half; j++) {
        for (let i = -half; i <= half; i++) {
          const nx = x + i;
          const ny = y + j;
          if (nx >= 0 && nx < image.width && ny >= 0 && ny < image.height) {
            values.push(image.getPixel(nx, ny));
          }
        }
      }
      values.sort((a, b) => a - b);
      result.setPixel(x, y, values[Math.floor(values.length / 2)]);
    }
  }
  return result;
}