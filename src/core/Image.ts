/**
 * Represents an 8-bit grayscale image with pixel values in the range [0, 255].
 *
 * Pixel data is stored in a flat `Uint8Array` in row-major order,
 * i.e. pixel (x, y) is at index `y * width + x`.
 *
 * This class is the foundational data structure used across all image
 * processing operations in the `core/` module (point operations, local
 * filters, morphology, I/O, etc.).
 */
export class GrayscaleImage {
  /** Image width in pixels. */
  width: number;
  /** Image height in pixels. */
  height: number;
  /** Flat pixel buffer in row-major order. Length is always `width * height`. */
  data: Uint8Array;

  /**
   * Create a new grayscale image from raw pixel data.
   *
   * @param width  - Image width in pixels (must be > 0).
   * @param height - Image height in pixels (must be > 0).
   * @param data   - Pixel values in row-major order. Length must equal `width * height`.
   * @throws {Error} If `data.length !== width * height`.
   *
   * @example
   * ```ts
   * const img = new GrayscaleImage(3, 2, new Uint8Array([0, 128, 255, 64, 32, 16]));
   * // Creates a 3×2 image with the given pixel values.
   * ```
   */
  constructor(width: number, height: number, data: Uint8Array) {
    if (data.length !== width * height) {
      throw new Error(
        `Data length ${data.length} does not match dimensions ${width}x${height}`
      );
    }
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(data);
  }

  /**
   * Create a blank (all-black) image where every pixel is 0.
   *
   * @param width  - Image width in pixels.
   * @param height - Image height in pixels.
   * @returns A new `GrayscaleImage` filled with zeros.
   *
   * @example
   * ```ts
   * const blank = GrayscaleImage.blank(256, 256);
   * // 256×256 image, all pixels = 0
   * ```
   */
  static blank(width: number, height: number): GrayscaleImage {
    return new GrayscaleImage(width, height, new Uint8Array(width * height));
  }

  /**
   * Read the intensity value of a single pixel.
   *
   * @param x - Zero-based column index.
   * @param y - Zero-based row index.
   * @returns Pixel intensity in the range [0, 255].
   * @throws {Error} If `(x, y)` is outside the image bounds.
   */
  getPixel(x: number, y: number): number {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      throw new Error(
        `Pixel (${x}, ${y}) out of bounds for image ${this.width}x${this.height}`
      );
    }
    return this.data[y * this.width + x];
  }

  /**
   * Write a pixel intensity value. Values are clamped to [0, 255].
   *
   * @param x     - Zero-based column index.
   * @param y     - Zero-based row index.
   * @param value - Intensity value; clamped to [0, 255] before storing.
   * @throws {Error} If `(x, y)` is outside the image bounds.
   */
  setPixel(x: number, y: number, value: number): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      throw new Error(
        `Pixel (${x}, ${y}) out of bounds for image ${this.width}x${this.height}`
      );
    }
    this.data[y * this.width + x] = Math.max(0, Math.min(255, value));
  }

  /**
   * Create a deep copy of this image.
   * Modifications to the clone's pixel data will not affect the original.
   *
   * @returns A new `GrayscaleImage` with identical dimensions and pixel values.
   */
  clone(): GrayscaleImage {
    return new GrayscaleImage(this.width, this.height, this.data);
  }

  /**
   * Serialize to a JSON-compatible object. Pixel data is encoded as Base64
   * to keep the payload compact compared to a plain number array.
   *
   * Useful for storing images in Zustand state or `localStorage`.
   *
   * @returns A plain object with `width`, `height`, and Base64-encoded `data`.
   */
  toJSON(): { width: number; height: number; data: string } {
    let binary = "";
    for (let i = 0; i < this.data.length; i++) {
      binary += String.fromCharCode(this.data[i]);
    }
    return {
      width: this.width,
      height: this.height,
      data: btoa(binary),
    };
  }

  /**
   * Reconstruct a `GrayscaleImage` from the object produced by {@link GrayscaleImage.toJSON}.
   *
   * @param obj - Plain object with `width`, `height`, and Base64 `data` string.
   * @returns A new `GrayscaleImage` instance.
   *
   * @example
   * ```ts
   * const json = img.toJSON();
   * const restored = GrayscaleImage.fromJSON(json);
   * // restored is a deep copy of img
   * ```
   */
  static fromJSON(obj: { width: number; height: number; data: string }): GrayscaleImage {
    const binary = atob(obj.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new GrayscaleImage(obj.width, obj.height, bytes);
  }
}