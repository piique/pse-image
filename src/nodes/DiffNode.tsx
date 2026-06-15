import { useEffect, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { imageDiff } from "../core/imageDiff";
import { GrayscaleImage } from "../core/Image";
import { useToastStore } from "../toastStore";

export default function DiffNode({ data }: NodeProps) {
  
  const imageA = data.image as GrayscaleImage | null ;
  const imageB = data.image2 as GrayscaleImage | null ;

  const onProcessRef = useRef(data.onProcess);
  onProcessRef.current = data.onProcess;

  useEffect(() => {
    if (!imageA || !imageB || !onProcessRef.current) return;
    try {
      const result = imageDiff(imageA, imageB!);
      onProcessRef.current(result);
    } catch (err) {
        useToastStore.getState().show((err as Error).message);
    }
  }, [imageA, imageB]);

  return (
    <div className="custom-node">
      <div className="node-header">Diff</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in_A" style={{top: '50%'}}/>
        <Handle type="target" position={Position.Left} id="in_B" style={{top: '80%'}}/>
        <div className="handle-labels">
          <span className="handle-label">A {imageA ? "✓" : "—"}</span>
          <span className="handle-label">B {imageB ? "✓" : "—"}</span>
        </div>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}
