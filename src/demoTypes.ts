export type DemoStep = {
  time: number;
  x: number;
  y: number;
  label: string;
  action?: () => void;
};
