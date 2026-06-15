import { useEffect, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { imageDiff } from "../core/imageDiff";
import type { GrayscaleImage } from "../core/Image";
import { useStore } from "../store";
import { useToastStore } from "../toastStore";

export default function DiffNode({ data }: NodeProps) {
  const images = useStore((s) => s.images);
  const imageA = data.image as GrayscaleImage | null;
  const sourceBId = data.params?.diffSourceB as string | undefined;
  const imageB = sourceBId ? (images[sourceBId] ?? null) : null;

  const onProcessRef = useRef(data.onProcess);
  onProcessRef.current = data.onProcess;

  //Abacate

  useEffect(() => {
    if (!imageA || !imageB || !onProcessRef.current) return;
    try {
      const result = imageDiff(imageA, imageB!);
      onProcessRef.current(result);
    } catch (err) {
        useToastStore.getState().show((err as Error).message);
    }
  }, [imageA, imageB]);

  const imageEntries = Object.entries(images).filter(
    ([id, img]) => img && id !== data.nodeId
  );

  return (
    <div className="custom-node">
      <div className="node-header">Diff</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <div className="handle-labels">
          <span className="handle-label">A {imageA ? "✓" : "—"}</span>
          <span className="handle-label">B {imageB ? "✓" : "—"}</span>
        </div>
        <select
          value={sourceBId ?? ""}
          onChange={(e) => {
            if (data.onParamChange) {
              data.onParamChange({ ...data.params, diffSourceB: e.target.value || undefined });
            }
          }}
        >
          <option value="">Select image B…</option>
          {imageEntries.map(([id]) => (
            <option key={id} value={id}>
              {id}
            </option>
          ))}
        </select>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}
