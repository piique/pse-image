import { GrayscaleImage } from "./Image";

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