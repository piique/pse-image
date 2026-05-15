import { GrayscaleImage } from "../src/core/Image";
import { writePGM } from "../src/core/PGMWriter";
import { writeFileSync, mkdirSync } from "fs";

function generateGradient(size: number): GrayscaleImage {
  const img = GrayscaleImage.blank(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      img.setPixel(x, y, Math.round((x / (size - 1)) * 255));
    }
  }
  return img;
}

function generateCheckerboard(size: number, cellSize: number): GrayscaleImage {
  const img = GrayscaleImage.blank(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = Math.floor(x / cellSize);
      const cy = Math.floor(y / cellSize);
      img.setPixel(x, y, (cx + cy) % 2 === 0 ? 240 : 16);
    }
  }
  return img;
}

function generateCircle(size: number): GrayscaleImage {
  const img = GrayscaleImage.blank(size, size);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.35;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist < radius) {
        img.setPixel(x, y, Math.round((1 - dist / radius) * 200 + 55));
      } else {
        img.setPixel(x, y, 30);
      }
    }
  }
  return img;
}

function generateLenaPattern(size: number): GrayscaleImage {
  const img = GrayscaleImage.blank(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const diag = (x + y) / (2 * size);
      const wave = Math.sin(x / 8) * 0.3 + 0.5;
      const val = Math.round(diag * 100 + wave * 155);
      img.setPixel(x, y, Math.min(255, Math.max(0, val)));
    }
  }
  return img;
}

function generateRamps(size: number): GrayscaleImage {
  const img = GrayscaleImage.blank(size, size);
  const bands = 8;
  const bandHeight = Math.floor(size / bands);
  for (let y = 0; y < size; y++) {
    const band = Math.floor(y / bandHeight);
    const level = Math.round((band / (bands - 1)) * 255);
    for (let x = 0; x < size; x++) {
      img.setPixel(x, y, level);
    }
  }
  return img;
}

const dir = "public/sample-images";
mkdirSync(dir, { recursive: true });

const images: [string, GrayscaleImage][] = [
  ["gradient_256x256.pgm", generateGradient(256)],
  ["checkerboard_128x128.pgm", generateCheckerboard(128, 16)],
  ["circle_256x256.pgm", generateCircle(256)],
  ["pattern_256x256.pgm", generateLenaPattern(256)],
  ["ramps_256x256.pgm", generateRamps(256)],
  ["gradient_128x128.pgm", generateGradient(128)],
];

for (const [name, img] of images) {
  const data = writePGM(img, "P5");
  writeFileSync(`${dir}/${name}`, data as Uint8Array);
  console.log(`Generated ${name} (${img.width}x${img.height})`);
}