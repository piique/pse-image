export type TutorialStep = {
  id: string;
  title: string;
  text: string;
  target: string;
  position?: "top" | "bottom" | "left" | "right";
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "welcome",
    title: "Welcome to PSE-Image",
    text: "This is a visual Problem-Solving Environment for image processing. Let's take a quick tour.",
    target: ".toolbar-title",
    position: "bottom",
  },
  {
    id: "blocks",
    title: "Blocks Panel",
    text: "These are the building blocks. Drag any block onto the canvas to add it to your pipeline.",
    target: ".sidebar",
    position: "right",
  },
  {
    id: "samples",
    title: "Sample Images",
    text: "Click any sample image to instantly load it into a PGM Load node.",
    target: ".sidebar-right .sidebar-section:first-child",
    position: "left",
  },
  {
    id: "layouts",
    title: "Pre-built Layouts",
    text: "Or use a pre-defined layout to get started quickly with a common pipeline.",
    target: ".sidebar-right .sidebar-section:last-child",
    position: "left",
  },
  {
    id: "connect",
    title: "Connecting Blocks",
    text: "Drag from the output handle (right side) of one block to the input handle (left side) of another. The image will flow automatically.",
    target: ".canvas-flow",
    position: "top",
  },
  {
    id: "processing",
    title: "Auto Processing",
    text: "When you connect a processing block, it automatically computes the result and propagates it downstream. No Apply button needed.",
    target: ".canvas-flow",
    position: "top",
  },
  {
    id: "params",
    title: "Parameters",
    text: "Adjust sliders on processing blocks to change the operation. Results update automatically.",
    target: ".canvas-flow",
    position: "top",
  },
  {
    id: "toolbar",
    title: "Toolbar",
    text: "Clear the canvas, auto-organize nodes, or export/import your pipeline as JSON.",
    target: ".toolbar-actions",
    position: "bottom",
  },
  {
    id: "done",
    title: "You're Ready!",
    text: "Try loading a sample image and building your own pipeline. Have fun exploring!",
    target: ".toolbar-title",
    position: "bottom",
  },
];