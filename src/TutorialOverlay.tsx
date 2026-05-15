import { useCallback, useEffect, useRef, useState } from "react";
import { TUTORIAL_STEPS } from "./tutorialSteps";

export default function TutorialOverlay({
  onClose,
  onStartDemo,
}: {
  onClose: () => void;
  onStartDemo?: () => void;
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

    // Place tooltip below or above the highlighted element
    const tooltipW = 360;
    const tooltipH = 140;
    const vw = window.innerWidth;
    let left = rect.left + rect.width / 2 - tooltipW / 2;
    let top = rect.bottom + 16;
    if (top + tooltipH > window.innerHeight - 16) {
      top = rect.top - tooltipH - 16;
    }
    left = Math.max(16, Math.min(left, vw - tooltipW - 16));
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
          {stepIndex === 0 && onStartDemo && (
            <button className="tutorial-btn accent" onClick={onStartDemo}>
              Start Demo
            </button>
          )}
          <button className="tutorial-btn primary" onClick={next}>
            {stepIndex === TUTORIAL_STEPS.length - 1 ? "Finish" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
