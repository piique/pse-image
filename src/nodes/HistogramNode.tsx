import { useRef, useEffect } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { computeHistogram } from "../core/histogram";
import type { GrayscaleImage } from "../core/Image";

const CANVAS_W = 260;
const CANVAS_H = 160;
const MARGIN = { top: 10, right: 6, bottom: 24, left: 6 };

export default function HistogramNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const hist = computeHistogram(image);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = CANVAS_W;
    const h = CANVAS_H;
    const plotW = w - MARGIN.left - MARGIN.right;
    const plotH = h - MARGIN.top - MARGIN.bottom;

    // Background
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#181825";
    ctx.fillRect(0, 0, w, h);

    // Compute stats
    let total = 0;
    let sum = 0;
    let maxCount = 0;
    for (let i = 0; i < 256; i++) {
      total += hist[i];
      sum += i * hist[i];
      if (hist[i] > maxCount) maxCount = hist[i];
    }
    const mean = total > 0 ? Math.round(sum / total) : 0;

    // Grid lines
    ctx.strokeStyle = "#313244";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const y = MARGIN.top + (plotH / 4) * i;
      ctx.moveTo(MARGIN.left, y);
      ctx.lineTo(MARGIN.left + plotW, y);
    }
    ctx.stroke();

    // Bars with log scale
    const barW = plotW / 256;
    const logMax = maxCount > 0 ? Math.log10(maxCount) : 0;
    for (let i = 0; i < 256; i++) {
      const count = hist[i];
      if (count === 0) continue;
      const logVal = Math.log10(count);
      const barH = (logVal / (logMax || 1)) * plotH;
      const x = MARGIN.left + i * barW;
      const y = MARGIN.top + plotH - barH;

      // Color by intensity
      const gray = i;
      ctx.fillStyle = `rgb(${gray}, ${gray}, ${gray})`;
      ctx.fillRect(x, y, Math.max(barW, 1), barH);
    }

    // Mean line
    const meanX = MARGIN.left + (mean / 255) * plotW;
    ctx.strokeStyle = "#f38ba8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(meanX, MARGIN.top);
    ctx.lineTo(meanX, MARGIN.top + plotH);
    ctx.stroke();

    // Border
    ctx.strokeStyle = "#45475a";
    ctx.lineWidth = 1;
    ctx.strokeRect(MARGIN.left, MARGIN.top, plotW, plotH);

    // Axis labels
    ctx.fillStyle = "#a6adc8";
    ctx.font = "10px ui-monospace, monospace";
    ctx.textBaseline = "bottom";

    ctx.textAlign = "left";
    ctx.fillText("0", MARGIN.left, h - 4);

    ctx.textAlign = "right";
    ctx.fillText("255", MARGIN.left + plotW, h - 4);

    ctx.textAlign = "center";
    ctx.fillText(`μ=${mean}`, MARGIN.left + plotW / 2, h - 4);
  }, [image]);

  return (
    <div className="custom-node">
      <div className="node-header">Histogram</div>
      <div className="node-body">
        <Handle type="target" position={Position.Left} id="in" />
        {image ? (
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            style={{ width: CANVAS_W, height: CANVAS_H }}
          />
        ) : (
          <div className="node-placeholder">No image</div>
        )}
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}