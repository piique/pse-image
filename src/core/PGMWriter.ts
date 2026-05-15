import { GrayscaleImage } from "./Image";

export function writePGM(
  image: GrayscaleImage,
  format: "P2" | "P5" = "P5"
): string | Uint8Array {
  if (format === "P2") {
    return writeP2(image);
  }
  return writeP5(image);
}

function writeP2(image: GrayscaleImage): string {
  const lines: string[] = [];
  lines.push("P2");
  lines.push(`${image.width} ${image.height}`);
  lines.push("255");

  let currentLine = "";
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const val = image.getPixel(x, y).toString();
      if (currentLine.length + val.length + 1 > 70) {
        lines.push(currentLine.trim());
        currentLine = val;
      } else {
        currentLine += (currentLine.length > 0 ? " " : "") + val;
      }
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine.trim());
  }

  return lines.join("\n") + "\n";
}

function writeP5(image: GrayscaleImage): Uint8Array {
  const header = `P5\n${image.width} ${image.height}\n255\n`;
  const headerBytes = new TextEncoder().encode(header);
  const result = new Uint8Array(headerBytes.length + image.data.length);
  result.set(headerBytes);
  result.set(image.data, headerBytes.length);
  return result;
}