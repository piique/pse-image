/**
 * @module morphology
 *
 * Grayscale mathematical morphology operations.
 *
 * These operations use a **structuring element** (SE) — a 2D binary mask
 * where `1` means the position is part of the SE and `0` means it is ignored.
 *
 * Core operations:
 * - **erode**  – computes the **minimum** of pixel values under the SE
 * - **dilate** – computes the **maximum** of pixel values under the SE
 *
 * Typical morphological pipelines built from these primitives:
 * - Opening  = dilate(erode(image))   → removes small bright spots
 * - Closing  = erode(dilate(image))  → fills small dark holes
 * - Gradient = dilate − erode          → edge emphasiser
 */

import { GrayscaleImage } from "./Image";

/**
 * Erode a grayscale image with a structuring element.
 *
 * For each output pixel, the SE is centred on that position and the **minimum**
 * value among all image pixels covered by SE positions with value `1` is taken.
 * This shrinks bright regions and expands dark regions.
 *
 * Pixels outside the image bounds are **ignored** (they do not contribute to
 * the minimum).
 *
 * @param image - Source grayscale image.
 * @param se    - Structuring element: a 2D array of 0s and 1s. Must be
 *                rectangular and have odd dimensions for a well-defined centre.
 * @returns A new eroded image (same dimensions).
 *
 * @example
 * ```ts
 * const se = [[1, 1, 1], [1, 1, 1], [1, 1, 1]]; // 3×3 square SE
 * const result = erode(img, se);
 * ```
 */
export function erode(image: GrayscaleImage, se: number[][]): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  const seH = se.length;
  const seW = se[0].length;
  const cy = Math.floor(seH / 2);
  const cx = Math.floor(seW / 2);

  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      let minVal = 255;
      for (let j = 0; j < seH; j++) {
        for (let i = 0; i < seW; i++) {
          if (se[j][i] === 0) continue;
          const nx = x + i - cx;
          const ny = y + j - cy;
          if (nx >= 0 && nx < image.width && ny >= 0 && ny < image.height) {
            minVal = Math.min(minVal, image.getPixel(nx, ny));
          }
        }
      }
      result.setPixel(x, y, minVal);
    }
  }
  return result;
}

/**
 * Dilate a grayscale image with a structuring element.
 *
 * For each output pixel, the SE is centred on that position and the **maximum**
 * value among all image pixels covered by SE positions with value `1` is taken.
 * This expands bright regions and shrinks dark regions.
 *
 * Pixels outside the image bounds are **ignored** (they do not contribute to
 * the maximum).
 *
 * @param image - Source grayscale image.
 * @param se    - Structuring element: a 2D array of 0s and 1s. Must be
 *                rectangular and have odd dimensions for a well-defined centre.
 * @returns A new dilated image (same dimensions).
 *
 * @example
 * ```ts
 * const se = [[1, 1, 1], [1, 1, 1], [1, 1, 1]]; // 3×3 square SE
 * const result = dilate(img, se);
 * ```
 */
export function dilate(image: GrayscaleImage, se: number[][]): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  const seH = se.length;
  const seW = se[0].length;
  const cy = Math.floor(seH / 2);
  const cx = Math.floor(seW / 2);

  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      let maxVal = 0;
      for (let j = 0; j < seH; j++) {
        for (let i = 0; i < seW; i++) {
          if (se[j][i] === 0) continue;
          const nx = x + i - cx;
          const ny = y + j - cy;
          if (nx >= 0 && nx < image.width && ny >= 0 && ny < image.height) {
            maxVal = Math.max(maxVal, image.getPixel(nx, ny));
          }
        }
      }
      result.setPixel(x, y, maxVal);
    }
  }
  return result;
}