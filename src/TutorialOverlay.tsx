import { useCallback, useEffect, useRef, useState } from "react";
import { TUTORIAL_STEPS } from "./tutorialSteps";

export default function TutorialOverlay({
  onClose,
}: {
  onClose: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [highlight, setHighlight] = useState({ left: 0, top: 0, width: 0, height: 0 });
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const rafRef = useRef(0);

  const step = TUTORIAL_STEPS[stepIndex];

  const updatePosition = useCallback(() => {
    if (!step.highlight) return;
    const el = document.querySelector(step.highlight);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pad = 6;
    setHighlight({
      left: rect.left - pad,
      top: rect.top - pad,
      width: rect.width + pad * 2,
      height: rect.height + pad * 2,
    });

    // Place tooltip below or above the element; if neither fits (tall elements),
    // fall back to centered in the viewport so it's never off-screen.
    const tooltipW = 360;
    const tooltipH = 140;
    const margin = 16;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = rect.left + rect.width / 2 - tooltipW / 2;
    let top = rect.bottom + margin;

    // No room below — try above
    if (top + tooltipH > vh - margin) {
      top = rect.top - tooltipH - margin;
    }

    // No room above either (element is tall) — center vertically
    if (top < margin) {
      top = Math.max(margin, (vh - tooltipH) / 2);
    }

    left = Math.max(margin, Math.min(left, vw - tooltipW - margin));
    setTooltipPos({ x: left, y: top });
  }, [step]);

  useEffect(() => {
    updatePosition();
    const onResize = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updatePosition);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [updatePosition]);

  const next = () => {
    if (stepIndex < TUTORIAL_STEPS.length - 1) setStepIndex(stepIndex + 1);
    else onClose();
  };

  const prev = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  return (
    <div className="tutorial-overlay">
      {step.highlight && (
        <div
          className="tutorial-highlight"
          style={{
            left: highlight.left,
            top: highlight.top,
            width: highlight.width,
            height: highlight.height,
          }}
        />
      )}

      <div
        className="tutorial-tooltip"
        style={{ left: tooltipPos.x, top: tooltipPos.y }}
      >
        <div className="tutorial-header">
          <span className="tutorial-step-count">
            {stepIndex + 1} / {TUTORIAL_STEPS.length}
          </span>
          <button className="tutorial-close" onClick={onClose}>
            ×
          </button>
        </div>
        <h3 className="tutorial-title">{step.title}</h3>
        <p className="tutorial-text">{step.text}</p>
        <div className="tutorial-actions">
          <button className="tutorial-btn" onClick={prev} disabled={stepIndex === 0}>
            Back
          </button>
          <button className="tutorial-btn primary" onClick={next}>
            {stepIndex === TUTORIAL_STEPS.length - 1 ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
