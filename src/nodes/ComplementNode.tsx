import { memo, useCallback } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { complement } from "../core/pointOps";
import { GrayscaleImage } from "../core/Image";

export default memo(function ComplementNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;

  const onProcess = useCallback(() => {
    if (!image || !data.onParamChange) return;
    const result = complement(image);
    data.onProcess(result);
  }, [image, data]);

  return (
    <div className="custom-node">
      <div className="node-header">Complement</div>
      <div className="node-body">
        <Handle type="target" position={Position.Left} id="in" />
        <button onClick={onProcess} disabled={!image}>
          Apply
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
});