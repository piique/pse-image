import { memo, useCallback, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { readPGM } from "../core/PGMReader";

export default memo(function PGMLoadNode({ data }: NodeProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const onFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let image;
      try {
        const text = new TextDecoder().decode(bytes);
        image = readPGM(text);
      } catch {
        try {
          image = readPGM(bytes);
        } catch (err) {
          alert("Failed to read PGM: " + (err as Error).message);
          return;
        }
      }
      if (data.onProcess) {
        data.onProcess(image);
      }
    },
    [data]
  );

  return (
    <div className="custom-node load-node">
      <div className="node-header">{data.label}</div>
      <div className="node-body">
        <input
          ref={inputRef}
          type="file"
          accept=".pgm"
          onChange={onFileChange}
          style={{ display: "none" }}
        />
        <button onClick={() => inputRef.current?.click()}>
          Load PGM
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
});