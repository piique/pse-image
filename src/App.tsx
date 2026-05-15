import { useCallback, useRef, type DragEvent } from "react";
import ReactFlow, {
  type Node,
  type Connection,
  type ReactFlowInstance,
  type Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";
import { nextId, useStore } from "./store";
import type { GrayscaleImage } from "./core/Image";
import PGMLoadNode from "./nodes/PGMLoadNode";
import DisplayNode from "./nodes/DisplayNode";
import PGMSaveNode from "./nodes/PGMSaveNode";
import BrightnessNode from "./nodes/BrightnessNode";
import ThresholdNode from "./nodes/ThresholdNode";
import ComplementNode from "./nodes/ComplementNode";
import ConvolutionNode from "./nodes/ConvolutionNode";
import HistogramNode from "./nodes/HistogramNode";
import MorphologyNode from "./nodes/MorphologyNode";
import DiffNode from "./nodes/DiffNode";

const nodeTypes = {
  pgmLoad: PGMLoadNode,
  display: DisplayNode,
  pgmSave: PGMSaveNode,
  brightness: BrightnessNode,
  threshold: ThresholdNode,
  complement: ComplementNode,
  convolution: ConvolutionNode,
  histogram: HistogramNode,
  morphology: MorphologyNode,
  diff: DiffNode,
};

const blockPalette = [
  { type: "pgmLoad", label: "PGM Load", group: "Interface" },
  { type: "display", label: "Display", group: "Interface" },
  { type: "pgmSave", label: "PGM Save", group: "Interface" },
  { type: "brightness", label: "Brightness", group: "Point Ops" },
  { type: "threshold", label: "Threshold", group: "Point Ops" },
  { type: "complement", label: "Complement", group: "Point Ops" },
  { type: "convolution", label: "Convolution", group: "Local Ops" },
  { type: "morphology", label: "Morphology", group: "Local Ops" },
  { type: "histogram", label: "Histogram", group: "Analysis" },
  { type: "diff", label: "Diff", group: "Analysis" },
];

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const setImage = useStore((s) => s.setImage);
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);

  const handleNodeProcess = useCallback(
    (nodeId: string, image: GrayscaleImage) => {
      setImage(nodeId, image);
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, image } } : n
        )
      );
    },
    [setImage, setNodes]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => [
        ...eds,
        {
          id: `e-${connection.source}-${connection.sourceHandle ?? "out"}-${connection.target}-${connection.targetHandle ?? "in"}`,
          source: connection.source!,
          target: connection.target!,
          sourceHandle: connection.sourceHandle ?? undefined,
          targetHandle: connection.targetHandle ?? undefined,
        },
      ]);
    },
    [setEdges]
  );

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("application/reactflow");
      if (!type || !reactFlowRef.current) return;

      const position = reactFlowRef.current.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });

      const block = blockPalette.find((b) => b.type === type);
      const id = nextId(type);
      const newNode: Node = {
        id,
        type,
        position,
        data: {
          label: block?.label ?? type,
          image: null,
          params: {},
          onParamChange: (params: Record<string, number | string>) => {
            setNodes((nds) =>
              nds.map((n) =>
                n.id === id ? { ...n, data: { ...n.data, params } } : n
              )
            );
          },
          onProcess: (image: GrayscaleImage) => handleNodeProcess(id, image),
        },
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes, handleNodeProcess]
  );

  const groups = Array.from(new Set(blockPalette.map((b) => b.group)));

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>Blocks</h2>
        {groups.map((group) => (
          <div key={group} className="sidebar-group">
            <h3 className="sidebar-group-title">{group}</h3>
            {blockPalette
              .filter((b) => b.group === group)
              .map((block) => (
                <div
                  key={block.type}
                  className="sidebar-block"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/reactflow", block.type);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                >
                  {block.label}
                </div>
              ))}
          </div>
        ))}
      </aside>
      <main className="canvas-area">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onInit={(instance) => {
            reactFlowRef.current = instance;
          }}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDragOver={onDragOver}
          onDrop={onDrop}
          nodeTypes={nodeTypes}
          deleteKeyCode={["Backspace", "Delete"]}
          noDragClassName="nodrag"
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </main>
    </div>
  );
}