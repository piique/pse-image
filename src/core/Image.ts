export class GrayscaleImage {
  width: number;
  height: number;
  data: Uint8Array;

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

  static blank(width: number, height: number): GrayscaleImage {
    return new GrayscaleImage(width, height, new Uint8Array(width * height));
  }

  getPixel(x: number, y: number): number {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      throw new Error(
        `Pixel (${x}, ${y}) out of bounds for image ${this.width}x${this.height}`
      );
    }
    return this.data[y * this.width + x];
  }

  setPixel(x: number, y: number, value: number): void {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      throw new Error(
        `Pixel (${x}, ${y}) out of bounds for image ${this.width}x${this.height}`
      );
    }
    this.data[y * this.width + x] = Math.max(0, Math.min(255, value));
  }

  clone(): GrayscaleImage {
    return new GrayscaleImage(this.width, this.height, this.data);
  }

  /** Serialize to a plain JSON-serializable object with Base64 pixel data */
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

  /** Deserialize from a JSON object created by toJSON() */
  static fromJSON(obj: { width: number; height: number; data: string }): GrayscaleImage {
    const binary = atob(obj.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new GrayscaleImage(obj.width, obj.height, bytes);
  }
}