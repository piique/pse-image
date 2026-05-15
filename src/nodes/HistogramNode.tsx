import { memo, useRef, useEffect } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { computeHistogram } from "../core/histogram";
import { GrayscaleImage } from "../core/Image";

export default memo(function HistogramNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const hist = computeHistogram(image);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#1e1e2e";
    ctx.fillRect(0, 0, w, h);

    const maxVal = Math.max(...hist, 1);
    ctx.fillStyle = "#89b4fa";
    for (let i = 0; i < 256; i++) {
      const barH = (hist[i] / maxVal) * (h - 4);
      const x = (i / 256) * w;
      const barW = Math.max(w / 256, 1);
      ctx.fillRect(x, h - barH - 2, barW, barH);
    }
  }, [image]);

  return (
    <div className="custom-node">
      <div className="node-header">Histogram</div>
      <div className="node-body">
        <Handle type="target" position={Position.Left} id="in" />
        {image ? (
          <canvas
            ref={canvasRef}
            width={200}
            height={100}
            style={{ width: 200, height: 100 }}
          />
        ) : (
          <div className="node-placeholder">No image</div>
        )}
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
});