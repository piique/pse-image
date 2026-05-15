import { useCallback, useRef, type DragEvent } from "react";
import ReactFlow, {
  type Node,
  type Connection,
  type ReactFlowInstance,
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

const PASSTHROUGH_TYPES = new Set(["display", "histogram", "pgmSave"]);

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([] as any);
  const [edges, setEdges, onEdgesChange] = useEdgesState([] as any);
  const setImage = useStore((s) => s.setImage);
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);
  const edgesRef = useRef(edges);
  edgesRef.current = edges;
  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  const propagateImage = useCallback(
    (sourceId: string, image: GrayscaleImage, visited: Set<string>) => {
      if (visited.has(sourceId)) return;
      visited.add(sourceId);

      setImage(sourceId, image);

      const currentEdges = edgesRef.current;
      const downstream = currentEdges.filter((e) => e.source === sourceId);

      for (const edge of downstream) {
        const targetHandle = edge.targetHandle ?? "in";
        const targetId = edge.target;

        if (targetHandle === "in-b") {
          setNodes((nds) =>
            nds.map((n) => {
              if (n.id !== targetId) return n;
              const d = { ...n.data } as Record<string, unknown>;
              const p = { ...((d.params as Record<string, unknown>) ?? {}) };
              p.diffSourceB = edge.source;
              d.params = p;
              return { ...n, data: d };
            })
          );
        } else {
          setNodes((nds) =>
            nds.map((n) => {
              if (n.id !== targetId) return n;
              return { ...n, data: { ...n.data, image } };
            })
          );
        }

        const currentNodes = nodesRef.current;
        const targetNode = currentNodes.find((n) => n.id === targetId);
        if (targetNode && PASSTHROUGH_TYPES.has(targetNode.type ?? "")) {
          propagateImage(targetId, image, visited);
        }
      }
    },
    [setImage, setNodes]
  );

  const handleNodeProcess = useCallback(
    (nodeId: string, image: GrayscaleImage) => {
      propagateImage(nodeId, image, new Set());
    },
    [propagateImage]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const newEdge = {
        id: `e-${connection.source}-${connection.sourceHandle ?? "out"}-${connection.target}-${connection.targetHandle ?? "in"}`,
        source: connection.source!,
        target: connection.target!,
        sourceHandle: connection.sourceHandle ?? undefined,
        targetHandle: connection.targetHandle ?? undefined,
      };
      setEdges((eds) => {
        const next = [...eds, newEdge];
        edgesRef.current = next;
        return next;
      });

      const srcImg = useStore.getState().images[connection.source!];
      if (srcImg) {
        propagateImage(connection.source!, srcImg, new Set());
      }
    },
    [setEdges, propagateImage]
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
        >
          <Controls />
          <Background />
        </ReactFlow>
      </main>
    </div>
  );
}