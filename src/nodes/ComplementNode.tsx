import { useEffect, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { complement } from "../core/pointOps";
import type { GrayscaleImage } from "../core/Image";

export default function ComplementNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;

  const onProcessRef = useRef(data.onProcess);
  onProcessRef.current = data.onProcess;

  useEffect(() => {
    if (!image || !onProcessRef.current) return;
    const result = complement(image);
    onProcessRef.current(result);
  }, [image]);

  return (
    <div className="custom-node">
      <div className="node-header">Complement</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}