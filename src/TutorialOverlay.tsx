import { useCallback, useEffect, useRef, useState } from "react";
import { TUTORIAL_STEPS } from "./tutorialSteps";

export default function TutorialOverlay({
  onClose,
}: {
  onClose: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [style, setStyle] = useState({ left: "0px", top: "0px" });
  const [highlightStyle, setHighlightStyle] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  });
  const rafRef = useRef(0);

  const step = TUTORIAL_STEPS[stepIndex];

  const updatePosition = useCallback(() => {
    const el = document.querySelector(step.target);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const tooltipW = 340;
    const tooltipH = 180;
    const pad = 16;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = 0;
    let top = 0;

    switch (step.position) {
      case "top":
        left = rect.left + rect.width / 2 - tooltipW / 2;
        top = rect.top - tooltipH - pad;
        break;
      case "bottom":
        left = rect.left + rect.width / 2 - tooltipW / 2;
        top = rect.bottom + pad;
        break;
      case "left":
        left = rect.left - tooltipW - pad;
        top = rect.top + rect.height / 2 - tooltipH / 2;
        break;
      case "right":
        left = rect.right + pad;
        top = rect.top + rect.height / 2 - tooltipH / 2;
        break;
      default:
        left = rect.left + rect.width / 2 - tooltipW / 2;
        top = rect.bottom + pad;
    }

    // Clamp to viewport
    left = Math.max(pad, Math.min(left, vw - tooltipW - pad));
    top = Math.max(pad, Math.min(top, vh - tooltipH - pad));

    setStyle({ left: `${left}px`, top: `${top}px` });
    setHighlightStyle({
      left: rect.left - 4,
      top: rect.top - 4,
      width: rect.width + 8,
      height: rect.height + 8,
    });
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
      <div
        className="tutorial-highlight"
        style={{
          left: highlightStyle.left,
          top: highlightStyle.top,
          width: highlightStyle.width,
          height: highlightStyle.height,
        }}
      />
      <div
        className="tutorial-tooltip"
        style={style}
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
          <button
            className="tutorial-btn"
            onClick={prev}
            disabled={stepIndex === 0}
          >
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
