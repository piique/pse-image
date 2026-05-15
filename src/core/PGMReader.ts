import { GrayscaleImage } from "./Image";

export function readPGM(input: string | Uint8Array): GrayscaleImage {
  const isBinary = input instanceof Uint8Array;
  const bytes = isBinary ? input : new TextEncoder().encode(input);

  let offset = 0;

  const skipWhitespaceAndComments = () => {
    while (offset < bytes.length) {
      if (bytes[offset] === 0x23) {
        while (offset < bytes.length && bytes[offset] !== 0x0a) offset++;
        offset++;
      } else if (
        bytes[offset] === 0x20 ||
        bytes[offset] === 0x09 ||
        bytes[offset] === 0x0a ||
        bytes[offset] === 0x0d
      ) {
        offset++;
      } else {
        break;
      }
    }
  };

  const readToken = (): string => {
    skipWhitespaceAndComments();
    let start = offset;
    while (
      offset < bytes.length &&
      bytes[offset] !== 0x20 &&
      bytes[offset] !== 0x09 &&
      bytes[offset] !== 0x0a &&
      bytes[offset] !== 0x0d
    ) {
      offset++;
    }
    return new TextDecoder().decode(bytes.slice(start, offset));
  };

  const magic = readToken();
  if (magic !== "P2" && magic !== "P5") {
    throw new Error(`Unsupported PGM format: ${magic}`);
  }

  const width = parseInt(readToken(), 10);
  const height = parseInt(readToken(), 10);
  const maxval = parseInt(readToken(), 10);

  if (isNaN(width) || isNaN(height)) {
    throw new Error("Invalid PGM header: missing width or height");
  }

  if (maxval !== 255) {
    throw new Error(`Unsupported maxval: ${maxval}, only 255 is supported`);
  }

  if (magic === "P2") {
    const data = new Uint8Array(width * height);
    for (let i = 0; i < width * height; i++) {
      const token = readToken();
      const val = parseInt(token, 10);
      if (isNaN(val)) {
        throw new Error(
          `Invalid pixel value at index ${i}: '${token}'`
        );
      }
      data[i] = Math.max(0, Math.min(255, val));
    }
    return new GrayscaleImage(width, height, data);
  }

  skipWhitespaceAndComments();

  const remaining = bytes.length - offset;
  if (remaining < width * height) {
    throw new Error(
      `Not enough pixel data: expected ${width * height}, got ${remaining}`
    );
  }

  const data = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    data[i] = bytes[offset + i];
  }

  return new GrayscaleImage(width, height, data);
}