import { GrayscaleImage } from "./Image";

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