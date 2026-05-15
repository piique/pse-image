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
import { nextId } from "./store";
import PGMLoadNode from "./nodes/PGMLoadNode";
import DisplayNode from "./nodes/DisplayNode";
import PGMSaveNode from "./nodes/PGMSaveNode";

const nodeTypes = {
  pgmLoad: PGMLoadNode,
  display: DisplayNode,
  pgmSave: PGMSaveNode,
};

const blockPalette = [
  { type: "pgmLoad", label: "PGM Load" },
  { type: "display", label: "Display" },
  { type: "pgmSave", label: "PGM Save" },
];

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => [
        ...eds,
        {
          id: `e-${connection.source}-${connection.target}`,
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
      const newNode: Node = {
        id: nextId(type),
        type,
        position,
        data: { label: block?.label ?? type, image: null, params: {} },
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes]
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>Blocks</h2>
        {blockPalette.map((block) => (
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
          onEdgesDelete={() => true}
          onConnect={onConnect}
          deleteKeyCode={["Backspace", "Delete"]}
          onDragOver={onDragOver}
          onDrop={onDrop}
          nodeTypes={nodeTypes}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>
      </main>
    </div>
  );
}