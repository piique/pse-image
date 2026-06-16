import { useEffect, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { threshold } from "../core/pointOps";
import type { GrayscaleImage } from "../core/Image";

export default function ThresholdNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const level = (data.params?.level as number) ?? 128;
  const minLevel = 0;
  const maxLevel = 255;
  const safeLevel = Number.isNaN(level) ? 128 : Math.max(minLevel, Math.min(maxLevel, level));

  const onProcessRef = useRef(data.onProcess);
  onProcessRef.current = data.onProcess;

  useEffect(() => {
    if (!image || !onProcessRef.current) return;
    const result = threshold(image, safeLevel);
    onProcessRef.current(result);
  }, [image, safeLevel]);

  return (
    <div className="custom-node">
      <div className="node-header">Threshold</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <label className="node-param">
          Level: {safeLevel}
          <input
            type="range"
            min={minLevel}
            max={maxLevel}
            value={safeLevel}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (!Number.isNaN(value) && data.onParamChange) {
                data.onParamChange({ ...data.params, level: value });
              }
            }}
          />
        </label>
        <label className="node-param">
          Manual value:
          <input
            type="number"
            min={minLevel}
            max={maxLevel}
            value={safeLevel}
            onChange={(e) => {
              const value = parseInt(e.target.value, 10);
              if (!Number.isNaN(value) && data.onParamChange) {
                const clamped = Math.max(minLevel, Math.min(maxLevel, value));
                data.onParamChange({ ...data.params, level: clamped });
              }
            }}
          />
        </label>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}