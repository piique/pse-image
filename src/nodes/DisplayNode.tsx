import { memo, useRef, useEffect } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { GrayscaleImage } from "../core/Image";

function ImageCanvas({ image }: { image: GrayscaleImage | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const imageData = ctx.createImageData(image.width, image.height);
    for (let y = 0; y < image.height; y++) {
      for (let x = 0; x < image.width; x++) {
        const val = image.getPixel(x, y);
        const idx = (y * image.width + x) * 4;
        imageData.data[idx] = val;
        imageData.data[idx + 1] = val;
        imageData.data[idx + 2] = val;
        imageData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }, [image]);

  if (!image) {
    return <div className="node-placeholder">No image</div>;
  }

  return (
    <canvas
      ref={canvasRef}
      style={{ maxWidth: "100%", maxHeight: 180, imageRendering: "pixelated" }}
    />
  );
}

export default memo(function DisplayNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  return (
    <div className="custom-node display-node">
      <div className="node-header">{data.label}</div>
      <div className="node-body">
        <Handle type="target" position={Position.Left} id="in" />
        <ImageCanvas image={image} />
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
});