import { Handle, Position, type NodeProps } from "reactflow";
import { complement } from "../core/pointOps";
import type { GrayscaleImage } from "../core/Image";

export default function ComplementNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;

  return (
    <div className="custom-node">
      <div className="node-header">Complement</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <button onClick={() => {
          if (!image || !data.onProcess) return;
          data.onProcess(complement(image));
        }} disabled={!image}>
          Apply
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}