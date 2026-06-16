import { useEffect, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { brightness } from "../core/pointOps";
import type { GrayscaleImage } from "../core/Image";

export default function BrightnessNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const delta = (data.params?.delta as number) ?? 0;
  const minDelta = -255;
  const maxDelta = 255;
  const safeDelta = Number.isNaN(delta) ? 0 : Math.max(minDelta, Math.min(maxDelta, delta));

  const onProcessRef = useRef(data.onProcess);
  onProcessRef.current = data.onProcess;

  useEffect(() => {
    if (!image || !onProcessRef.current) return;
    const result = brightness(image, safeDelta);
    onProcessRef.current(result);
  }, [image, safeDelta]);

  return (
    <div className="custom-node">
      <div className="node-header">Brightness</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <label className="node-param">
          Delta: {safeDelta}
          <input
            type="range"
            min={minDelta}
            max={maxDelta}
            value={safeDelta}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (!Number.isNaN(value) && data.onParamChange) {
                data.onParamChange({ ...data.params, delta: value });
              }
            }}
          />
        </label>
        <label className="node-param">
          Manual value:
          <input
            type="number"
            min={minDelta}
            max={maxDelta}
            value={safeDelta}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (!Number.isNaN(value) && data.onParamChange) {
                const clamped = Math.max(minDelta, Math.min(maxDelta, value));
                data.onParamChange({ ...data.params, delta: clamped });
              }
            }}
          />
        </label>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}