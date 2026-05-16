import { memo, useCallback, useRef, useEffect } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { readPGM } from "../core/PGMReader";
import type { GrayscaleImage } from "../core/Image";
import { useToastStore } from "../toastStore";

function MiniCanvas({ image }: { image: GrayscaleImage | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const imgData = ctx.createImageData(image.width, image.height);
    for (let y = 0; y < image.height; y++) {
      for (let x = 0; x < image.width; x++) {
        const val = image.getPixel(x, y);
        const idx = (y * image.width + x) * 4;
        imgData.data[idx] = val;
        imgData.data[idx + 1] = val;
        imgData.data[idx + 2] = val;
        imgData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }, [image]);

  if (!image) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        maxWidth: 120,
        maxHeight: 80,
        imageRendering: "pixelated",
        borderRadius: 4,
        marginTop: 4,
      }}
    />
  );
}

export default memo(function PGMLoadNode({ data }: NodeProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const image = data.image as GrayscaleImage | null;

  const onFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".pgm")) {
        useToastStore.getState().show("Only PGM files are supported (.pgm extension required).");
        return;
      }
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      try {
        const image = readPGM(bytes);
        if (data.onProcess) {
          data.onProcess(image);
        }
      } catch (err) {
        useToastStore.getState().show("Failed to read PGM: " + (err as Error).message);
      }
    },
    [data]
  );

  return (
    <div className="custom-node load-node">
      <div className="node-header">{data.label}</div>
      <div className="node-body">
        <input
          ref={inputRef}
          type="file"
          accept=".pgm"
          onChange={onFileChange}
          style={{ display: "none" }}
        />
        <button onClick={() => inputRef.current?.click()}>
          {image ? "Loaded" : "Load PGM"}
        </button>
        <MiniCanvas image={image} />
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
});
