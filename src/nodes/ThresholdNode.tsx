import { useCallback } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { threshold } from "../core/pointOps";
import type { GrayscaleImage } from "../core/Image";

export default function ThresholdNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const level = (data.params?.level as number) ?? 128;

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (data.onParamChange) {
        data.onParamChange({ ...data.params, level: parseInt(e.target.value, 10) });
      }
    },
    [data]
  );

  const onProcess = useCallback(() => {
    if (!image || !data.onProcess) return;
    const result = threshold(image, level);
    data.onProcess(result);
  }, [image, level, data]);

  return (
    <div className="custom-node">
      <div className="node-header">Threshold</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <label className="node-param">
          Level: {level}
          <input
            type="range"
            min={0}
            max={255}
            value={level}
            onChange={onChange}
          />
        </label>
        <button onClick={onProcess} disabled={!image}>
          Apply
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}