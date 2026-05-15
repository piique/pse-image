import { GrayscaleImage } from "./Image";

export function brightness(image: GrayscaleImage, delta: number): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      result.setPixel(x, y, image.getPixel(x, y) + delta);
    }
  }
  return result;
}

export function threshold(image: GrayscaleImage, level: number): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      result.setPixel(x, y, image.getPixel(x, y) > level ? 255 : 0);
    }
  }
  return result;
}

export function complement(image: GrayscaleImage): GrayscaleImage {
  const result = GrayscaleImage.blank(image.width, image.height);
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      result.setPixel(x, y, 255 - image.getPixel(x, y));
    }
  }
  return result;
}