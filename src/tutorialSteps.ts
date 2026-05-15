export type TutorialStep = {
  id: string;
  title: string;
  text: string;
  highlight?: string;
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "welcome",
    title: "Welcome to PSE-Image",
    text: "This is a visual Problem-Solving Environment for image processing. Click 'Start Demo' to see a live example, or 'Next' to read the guide.",
    highlight: ".toolbar-title",
  },
  {
    id: "blocks",
    title: "Blocks Panel",
    text: "Drag blocks from here onto the canvas. Each block performs an operation — load, process, display, or save images.",
    highlight: ".sidebar",
  },
  {
    id: "samples",
    title: "Sample Images",
    text: "Click any sample to instantly load it. The Load node will show a thumbnail so you know an image is ready.",
    highlight: ".sidebar-right .sidebar-section:first-child",
  },
  {
    id: "connect",
    title: "Connecting Blocks",
    text: "Drag from the right handle of one block to the left handle of another. Images flow automatically — no Apply button needed.",
    highlight: ".canvas-flow",
  },
  {
    id: "params",
    title: "Parameters",
    text: "Adjust sliders on processing blocks. The result updates in real time and propagates to all connected displays.",
    highlight: ".canvas-flow",
  },
  {
    id: "toolbar",
    title: "Toolbar",
    text: "Clear, organize, export/import, or restart this tutorial anytime from the toolbar.",
    highlight: ".toolbar-actions",
  },
  {
    id: "done",
    title: "You're Ready!",
    text: "Build your own pipeline. Try: Load → Brightness → Display → Threshold → Display. Have fun!",
    highlight: ".toolbar-title",
  },
];