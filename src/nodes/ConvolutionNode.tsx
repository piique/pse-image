import { useCallback, useState } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { convolve, median, PREDEFINED_MASKS } from "../core/localOps";
import type { GrayscaleImage } from "../core/Image";

const MASK_OPTIONS = [...Object.keys(PREDEFINED_MASKS), "Median 3x3", "Custom"];

export default function ConvolutionNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const selected = (data.params?.mask as string) ?? "Mean 3x3";
  const customSize = (data.params?.customSize as number) ?? 3;
  const customWeights = (data.params?.customWeights as string) ?? "";

  const [localSelected, setLocalSelected] = useState(selected);
  const [localCustomSize, setLocalCustomSize] = useState(customSize);
  const [localCustomWeights, setLocalCustomWeights] = useState(customWeights);

  const onSelectChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      setLocalSelected(val);
      if (data.onParamChange) {
        data.onParamChange({ ...data.params, mask: val });
      }
    },
    [data]
  );

  const onProcess = useCallback(() => {
    if (!image || !data.onProcess) return;
    let result: GrayscaleImage;
    if (localSelected === "Median 3x3") {
      result = median(image, 3);
    } else if (localSelected === "Custom") {
      const mask: number[][] = [];
      const size = localCustomSize;
      const weights = localCustomWeights
        .split(/[\s,]+/)
        .map(Number)
        .filter((n: number) => !isNaN(n));
      if (weights.length !== size * size) {
        alert(`Expected ${size * size} weights, got ${weights.length}`);
        return;
      }
      for (let i = 0; i < size; i++) {
        mask.push(weights.slice(i * size, (i + 1) * size));
      }
      result = convolve(image, mask);
    } else {
      const mask = PREDEFINED_MASKS[localSelected];
      result = convolve(image, mask);
    }
    data.onProcess(result);
  }, [image, localSelected, localCustomSize, localCustomWeights, data]);

  return (
    <div className="custom-node">
      <div className="node-header">Convolution</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <select value={localSelected} onChange={onSelectChange}>
          {MASK_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {localSelected === "Custom" && (
          <>
            <label className="node-param">
              Size:
              <select
                value={localCustomSize}
                onChange={(e) => setLocalCustomSize(parseInt(e.target.value, 10))}
              >
                <option value={3}>3x3</option>
                <option value={5}>5x5</option>
                <option value={7}>7x7</option>
              </select>
            </label>
            <textarea
              className="node-textarea"
              rows={localCustomSize}
              placeholder={`Enter ${localCustomSize * localCustomSize} weights (comma or space separated)`}
              value={localCustomWeights}
              onChange={(e) => setLocalCustomWeights(e.target.value)}
            />
          </>
        )}
        <button onClick={onProcess} disabled={!image}>
          Apply
        </button>
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}