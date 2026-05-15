import { GrayscaleImage } from "./Image";

export function computeHistogram(image: GrayscaleImage): number[] {
  const hist = new Array(256).fill(0);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      hist[image.getPixel(x, y)]++;
    }
  }
  return hist;
}