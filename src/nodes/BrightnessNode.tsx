import { useEffect, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { brightness } from "../core/pointOps";
import type { GrayscaleImage } from "../core/Image";

export default function BrightnessNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const delta = (data.params?.delta as number) ?? 0;

  const onProcessRef = useRef(data.onProcess);
  onProcessRef.current = data.onProcess;

  useEffect(() => {
    if (!image || !onProcessRef.current) return;
    const result = brightness(image, delta);
    onProcessRef.current(result);
  }, [image, delta]);

  return (
    <div className="custom-node">
      <div className="node-header">Brightness</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <label className="node-param">
          Delta: {delta}
          <input
            type="range"
            min={-255}
            max={255}
            value={delta}
            onChange={(e) => {
              if (data.onParamChange) {
                data.onParamChange({ ...data.params, delta: parseInt(e.target.value, 10) });
              }
            }}
          />
        </label>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}