import { memo, useCallback, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { readPGM } from "../core/PGMReader";
import { useStore } from "../store";

export default memo(function PGMLoadNode({ id, data }: NodeProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const setImage = useStore((s) => s.setImage);

  const onFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      try {
        const text = new TextDecoder().decode(bytes);
        const image = readPGM(text);
        setImage(id, image);
      } catch {
        try {
          const image = readPGM(bytes);
          setImage(id, image);
        } catch (err) {
          alert("Failed to read PGM: " + (err as Error).message);
        }
      }
    },
    [id, setImage]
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