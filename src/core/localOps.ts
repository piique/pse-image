import { GrayscaleImage } from "./Image";

export const MASK_MEAN_3x3: number[][] = [
  [1 / 9, 1 / 9, 1 / 9],
  [1 / 9, 1 / 9, 1 / 9],
  [1 / 9, 1 / 9, 1 / 9],
];

export const MASK_MEAN_5x5: number[][] = [
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
  [1 / 25, 1 / 25, 1 / 25, 1 / 25, 1 / 25],
];

export const MASK_LAPLACIAN: number[][] = [
  [0, 1, 0],
  [1, -4, 1],
  [0, 1, 0],
];

export const PREDEFINED_MASKS: Record<string, number[][]> = {
  "Mean 3x3": MASK_MEAN_3x3,
  "Mean 5x5": MASK_MEAN_5x5,
  Laplacian: MASK_LAPLACIAN,
};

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