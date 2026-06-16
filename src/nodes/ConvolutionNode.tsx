import { useEffect, useRef } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { convolve, median, PREDEFINED_MASKS } from "../core/localOps";
import type { GrayscaleImage } from "../core/Image";
import { useToastStore } from "../toastStore";

const MASK_OPTIONS = [...Object.keys(PREDEFINED_MASKS), "Median 3x3", "Custom"];

export default function ConvolutionNode({ data }: NodeProps) {
  const image = data.image as GrayscaleImage | null;
  const selected = (data.params?.mask as string) ?? "Mean 3x3";
  const customSize = (data.params?.customSize as number) ?? 3;
  const customWeights = (data.params?.customWeights as string) ?? "";
  const minCustomSize = 1;
  const maxCustomSize = image ? Math.min(image.width, image.height) : 999;
  const maxOddSize = maxCustomSize % 2 === 0 ? maxCustomSize - 1 : maxCustomSize;
  const safeSize = Math.max(minCustomSize, Math.min(maxOddSize, customSize));

  const onProcessRef = useRef(data.onProcess);
  onProcessRef.current = data.onProcess;

  useEffect(() => {
    if (!image || !onProcessRef.current) return;
    let result: GrayscaleImage;
    if (selected === "Median 3x3") {
      result = median(image, 3);
    } else if (selected === "Custom") {
      const size = safeSize;
      if (size < minCustomSize || size > maxOddSize || size % 2 === 0) {
        useToastStore.getState().show(`Custom size must be an odd number between ${minCustomSize} and ${maxOddSize}`);
        return;
      }
      const mask: number[][] = [];
      const weights = customWeights
        .split(/[\s,]+/)
        .map(Number)
        .filter((n) => !isNaN(n));
      if (weights.length !== size * size) {
        useToastStore.getState().show(`Expected ${size * size} weights, got ${weights.length}`);
        return;
      }
      for (let i = 0; i < size; i++) {
        mask.push(weights.slice(i * size, (i + 1) * size));
      }
      result = convolve(image, mask);
    } else {
      result = convolve(image, PREDEFINED_MASKS[selected]);
    }
    onProcessRef.current(result);
  }, [image, selected, safeSize, customWeights]);

  return (
    <div className="custom-node">
      <div className="node-header">Convolution</div>
      <div className="node-body nodrag">
        <Handle type="target" position={Position.Left} id="in" />
        <select
          value={selected}
          onChange={(e) => {
            if (data.onParamChange) {
              data.onParamChange({ ...data.params, mask: e.target.value });
            }
          }}
        >
          {MASK_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {selected === "Custom" && (
          <>
            <label className="node-param">
              Size:
              <input
                type="number"
                value={customSize}
                min={minCustomSize}
                max={maxOddSize}
                step={2}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "") return;

                  const num = parseInt(value, 10);
                  if (Number.isNaN(num)) return;

                  let nextSize = Math.max(minCustomSize, Math.min(num, maxOddSize));
                  if (nextSize % 2 === 0) {
                    nextSize += nextSize === maxOddSize ? -1 : 1;
                  }

                  if (data.onParamChange) {
                    data.onParamChange({ ...data.params, customSize: nextSize });
                  }
                }}
              />
            </label>
            <textarea
              className="node-textarea"
              rows={Math.min(safeSize, 12)}
              placeholder={`Enter ${safeSize * safeSize} weights`}
              value={customWeights}
              onChange={(e) => {
                if (data.onParamChange) {
                  data.onParamChange({ ...data.params, customWeights: e.target.value });
                }
              }}
            />
          </>
        )}
        <Handle type="source" position={Position.Right} id="out" />
      </div>
    </div>
  );
}