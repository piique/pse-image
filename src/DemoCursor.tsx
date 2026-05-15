import { useEffect, useState } from "react";
import type { DemoStep } from "./demoTypes";

export default function DemoCursor({
  steps,
  onFinished,
}: {
  steps: DemoStep[];
  onFinished: () => void;
}) {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (steps.length === 0) return;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    steps.forEach((step, i) => {
      const t1 = setTimeout(() => {
        setPos({ x: step.x, y: step.y });
        setLabel(
          step.label ?? (step.action ? "Click" : i === 0 ? "Drag" : i === steps.length - 1 ? "Done" : "")
        );
        if (step.action) step.action();
      }, step.time);
      timeouts.push(t1);
    });

    const lastTime = steps.at(-1)?.time ?? 0;
    const finishT = setTimeout(() => {
      setPos({ x: -100, y: -100 });
      onFinished();
    }, lastTime + 800);
    timeouts.push(finishT);

    return () => timeouts.forEach(clearTimeout);
  }, [steps, onFinished]);

  return (
    <div
      className="demo-cursor"
      style={{ left: pos.x, top: pos.y }}
    >
      <div className="demo-cursor-pointer">🖱️</div>
      {label && (
        <div className="demo-cursor-label">{label}</div>
      )}
    </div>
  );
}
