import { Handle, Position, type NodeProps } from "reactflow";
import { erode, dilate } from "../core/morphology";
import type { GrayscaleImage } from "../core/Image";

const STRUCTURING_ELEMENTS: Record<string, number[][]> = {
  Cross: [[0, 1, 0], [1, 1, 1], [0, 1, 0]],
  Square: [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
  Diamond: [[0, 1, 0], [1, 1, 1], [0, 1, 0]],
};

export default function MorphologyNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const operation = (data.params?.operation as string) ?? "erode";
  const seKey = (data.params?.se as string) ?? "Cross";

  return (
    <div className="custom-node">
      <div className="node-header">Morphology</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <select
          value={operation}
          onChange={(e) => {
            if (data.onParamChange) {
              data.onParamChange({ ...data.params, operation: e.target.value });
            }
          }}
        >
          <option value="erode">Erode</option>
          <option value="dilate">Dilate</option>
        </select>
        <select
          value={seKey}
          onChange={(e) => {
            if (data.onParamChange) {
              data.onParamChange({ ...data.params, se: e.target.value });
            }
          }}
        >
          {Object.keys(STRUCTURING_ELEMENTS).map((key) => (
            <option key={key} value={key}>{key}</option>
          ))}
        </select>
        <button onClick={() => {
          if (!image || !data.onProcess) return;
          const se = STRUCTURING_ELEMENTS[seKey] ?? STRUCTURING_ELEMENTS.Cross;
          const result = operation === "erode" ? erode(image, se) : dilate(image, se);
          data.onProcess(result);
        }} disabled={!image}>
          Apply
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}