import { useCallback } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { imageDiff } from "../core/imageDiff";
import type { GrayscaleImage } from "../core/Image";
import { useStore } from "../store";

export default function DiffNode({ data }: NodeProps) {
  const images = useStore((s) => s.images);
  const imageA = data.image as GrayscaleImage | null;
  const sourceBId = data.params?.diffSourceB as string | undefined;
  const imageB = sourceBId ? (images[sourceBId] ?? null) : null;

  const onProcess = useCallback(() => {
    if (!imageA || !imageB || !data.onProcess) return;
    try {
      const result = imageDiff(imageA, imageB!);
      data.onProcess(result);
    } catch (err) {
      alert((err as Error).message);
    }
  }, [imageA, imageB, data]);

  return (
    <div className="custom-node">
      <div className="node-header">Diff</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in-a" style={{ top: "30%" }} />
        <Handle type="target" position={Position.Left} id="in-b" style={{ top: "70%" }} />
        <div className="handle-labels">
          <span className="handle-label">A {imageA ? "✓" : "—"}</span>
          <span className="handle-label">B {imageB ? "✓" : "—"}</span>
        </div>
        <button onClick={onProcess} disabled={!imageA || !imageB}>
          Apply
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}