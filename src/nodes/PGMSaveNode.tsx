import { memo, useCallback } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { GrayscaleImage } from "../core/Image";
import { writePGM } from "../core/PGMWriter";
import { useToastStore } from "../toastStore";

export default memo(function PGMSaveNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;

  const onSave = useCallback(() => {
    if (!image) {
      useToastStore.getState().show("No image to save");
      return;
    }
    const output = writePGM(image, "P5");
    const blob = new Blob([output as BlobPart], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "image.pgm";
    a.click();
    URL.revokeObjectURL(url);
  }, [image]);

  return (
    <div className="custom-node save-node">
      <div className="node-header">{data.label}</div>
      <div className="node-body">
        <Handle type="target" position={Position.Left} id="in" />
        <button onClick={onSave} disabled={!image}>
          Save PGM
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
});