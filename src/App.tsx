import { useCallback, useRef, useState, type DragEvent } from "react";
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
import { readPGM } from "./core/PGMReader";
import TutorialOverlay from "./TutorialOverlay";
import DemoCursor from "./DemoCursor";
import type { DemoStep } from "./demoTypes";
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

const SAMPLE_IMAGES = [
  { name: "gradient", label: "Gradient", file: "gradient_256x256.pgm" },
  { name: "checkerboard", label: "Checkerboard", file: "checkerboard_128x128.pgm" },
  { name: "circle", label: "Circle", file: "circle_256x256.pgm" },
  { name: "pattern", label: "Pattern", file: "pattern_256x256.pgm" },
  { name: "ramps", label: "Ramps", file: "ramps_256x256.pgm" },
];

const PASSTHROUGH_TYPES = new Set(["display", "histogram", "pgmSave"]);

function makeEdge(
  source: string,
  target: string,
  sourceHandle?: string,
  targetHandle?: string
) {
  return {
    id: `e-${source}-${sourceHandle ?? "out"}-${target}-${targetHandle ?? "in"}`,
    source,
    target,
    sourceHandle: sourceHandle ?? undefined,
    targetHandle: targetHandle ?? undefined,
  };
}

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
      setNodes((nds) =>
        nds.map((n) =>
          n.id === sourceId ? { ...n, data: { ...n.data, image } } : n
        )
      );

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

  const createNode = useCallback(
    (type: string, position: { x: number; y: number }) => {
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
      return id;
    },
    [setNodes, handleNodeProcess]
  );

  const addEdge = useCallback(
    (source: string, target: string, sourceHandle?: string, targetHandle?: string) => {
      const e = makeEdge(source, target, sourceHandle, targetHandle);
      setEdges((eds) => {
        const next = [...eds, e];
        edgesRef.current = next;
        return next;
      });
      const srcImg = useStore.getState().images[source];
      if (srcImg) {
        propagateImage(source, srcImg, new Set());
      }
    },
    [setEdges, propagateImage]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      addEdge(
        connection.source!,
        connection.target!,
        connection.sourceHandle ?? undefined,
        connection.targetHandle ?? undefined
      );
    },
    [addEdge]
  );

  const loadSampleImage = useCallback(
    async (filename: string) => {
      try {
        const res = await fetch(`/sample-images/${filename}`);
        const buffer = await res.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const image = readPGM(bytes);
        const origin = reactFlowRef.current?.getViewport() ?? { x: 0, y: 0, zoom: 1 };
        const id = createNode("pgmLoad", {
          x: -origin.x / origin.zoom + 20,
          y: -origin.y / origin.zoom + 20,
        });
        // Give React a tick to create the node, then set the image
        setTimeout(() => handleNodeProcess(id, image), 50);
      } catch (err) {
        alert("Failed to load sample: " + (err as Error).message);
      }
    },
    [createNode, handleNodeProcess]
  );

  const applyLayout = useCallback(
    (layout: string) => {
      // Clear first
      setNodes([]);
      setEdges([]);
      useStore.getState().clearAll();
      edgesRef.current = [];

      const ids: Record<string, string> = {};
      const add = (type: string, x: number, y: number) => {
        const id = nextId(type);
        const block = blockPalette.find((b) => b.type === type);
        const newNode: Node = {
          id,
          type,
          position: { x, y },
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
        ids[type + id] = id;
        return id;
      };

      const connect = (src: string, tgt: string, sh?: string, th?: string) => {
        const e = makeEdge(src, tgt, sh, th);
        setEdges((eds) => {
          const next = [...eds, e];
          edgesRef.current = next;
          return next;
        });
      };

      switch (layout) {
        case "basic": {
          const n1 = add("pgmLoad", 20, 20);
          const n2 = add("display", 320, 20);
          const n3 = add("pgmSave", 620, 20);
          connect(n1, n2);
          connect(n2, n3);
          break;
        }
        case "brightness": {
          const n1 = add("pgmLoad", 20, 20);
          const n2 = add("display", 320, 20);
          const n3 = add("brightness", 320, 280);
          const n4 = add("display", 620, 280);
          connect(n1, n2);
          connect(n2, n3);
          connect(n3, n4);
          break;
        }
        case "edge": {
          const n1 = add("pgmLoad", 20, 20);
          const n2 = add("convolution", 320, 20);
          const n3 = add("display", 620, 20);
          connect(n1, n2);
          connect(n2, n3);
          setTimeout(() => {
            setNodes((nds) =>
              nds.map((n) =>
                n.id === n2
                  ? { ...n, data: { ...n.data, params: { ...n.data.params, mask: "Laplacian" } } }
                  : n
              )
            );
          }, 0);
          break;
        }
        case "morphology": {
          const n1 = add("pgmLoad", 20, 20);
          const n2 = add("morphology", 320, 20);
          const n3 = add("morphology", 620, 20);
          const n4 = add("display", 920, 20);
          connect(n1, n2);
          connect(n2, n3);
          connect(n3, n4);
          break;
        }
        case "compare": {
          const n1 = add("pgmLoad", 20, 20);
          const n2 = add("pgmLoad", 20, 280);
          const n3 = add("diff", 320, 150);
          const n4 = add("display", 620, 150);
          connect(n1, n3, "out", "in-a");
          connect(n2, n3, "out", "in-b");
          connect(n3, n4);
          break;
        }
      }

      setTimeout(() => {
        reactFlowRef.current?.fitView({ padding: 0.2, duration: 500 });
      }, 100);
    },
    [setNodes, setEdges, handleNodeProcess]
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

  // Toolbar actions
  const clearAll = useCallback(() => {
    setNodes([]);
    setEdges([]);
    useStore.getState().clearAll();
    edgesRef.current = [];
  }, [setNodes, setEdges]);

  const exportFlow = useCallback(() => {
    const data = {
      nodes: nodes.map((n: any) => ({
        id: n.id,
        type: n.type,
        position: n.position,
        data: { label: n.data?.label, params: n.data?.params },
      })),
      edges: edges.map((e: any) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
      })),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pse-image-flow.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges]);

  const importInputRef = useRef<HTMLInputElement>(null);

  const importFlow = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (!data.nodes || !data.edges) {
            alert("Invalid flow file");
            return;
          }
          const restoredNodes = data.nodes.map((n: any) => ({
            ...n,
            data: {
              label: n.data?.label ?? n.type,
              image: null,
              params: n.data?.params ?? {},
              onParamChange: (params: Record<string, number | string>) => {
                setNodes((nds: any) =>
                  nds.map((node: any) =>
                    node.id === n.id
                      ? { ...node, data: { ...node.data, params } }
                      : node
                  )
                );
              },
              onProcess: (image: GrayscaleImage) => handleNodeProcess(n.id, image),
            },
          }));
          setNodes(restoredNodes);
          setEdges(data.edges);
          edgesRef.current = data.edges;
          useStore.getState().clearAll();
          setTimeout(() => {
            reactFlowRef.current?.fitView({ padding: 0.2, duration: 500 });
          }, 50);
        } catch {
          alert("Failed to parse flow file");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    },
    [setNodes, setEdges, handleNodeProcess]
  );

  const autoLayout = useCallback(() => {
    const currentNodes = nodesRef.current;
    const currentEdges = edgesRef.current;
    if (currentNodes.length === 0) return;

    const levels: Record<string, number> = {};
    const inDegree: Record<string, number> = {};

    currentNodes.forEach((n: any) => {
      inDegree[n.id] = 0;
      levels[n.id] = 0;
    });

    currentEdges.forEach((e: any) => {
      inDegree[e.target] = (inDegree[e.target] || 0) + 1;
    });

    const queue: string[] = [];
    currentNodes.forEach((n: any) => {
      if (inDegree[n.id] === 0) queue.push(n.id);
    });

    while (queue.length > 0) {
      const id = queue.shift()!;
      const outgoing = currentEdges.filter((e: any) => e.source === id);
      outgoing.forEach((e: any) => {
        const targetId = e.target;
        levels[targetId] = Math.max(levels[targetId], levels[id] + 1);
        inDegree[targetId]--;
        if (inDegree[targetId] === 0) queue.push(targetId);
      });
    }

    const levelGroups: Record<number, string[]> = {};
    Object.entries(levels).forEach(([id, lvl]) => {
      if (!levelGroups[lvl]) levelGroups[lvl] = [];
      levelGroups[lvl].push(id);
    });

    const COL_W = 280;
    const ROW_H = 240;
    const newPositions = new Map<string, { x: number; y: number }>();

    Object.entries(levelGroups).forEach(([lvl, ids]) => {
      const level = parseInt(lvl, 10);
      ids.forEach((id, idx) => {
        newPositions.set(id, { x: level * COL_W + 20, y: idx * ROW_H + 20 });
      });
    });

    setNodes((nds: any) =>
      nds.map((n: any) => {
        const pos = newPositions.get(n.id);
        if (!pos) return n;
        return { ...n, position: pos };
      })
    );

    setTimeout(() => {
      reactFlowRef.current?.fitView({ padding: 0.2, duration: 500 });
    }, 50);
  }, [setNodes]);

  const groups = Array.from(new Set(blockPalette.map((b) => b.group)));
  const [showTutorial, setShowTutorial] = useState(false);
  const [demoSteps, setDemoSteps] = useState<DemoStep[]>([]);
  const [isDemoRunning, setIsDemoRunning] = useState(false);

  const onDemoFinished = useCallback(() => setIsDemoRunning(false), []);

  const startDemo = () => {
    setShowTutorial(false);
    setIsDemoRunning(true);

    // Clear first
    setNodes([]);
    setEdges([]);
    useStore.getState().clearAll();
    edgesRef.current = [];

    const n1 = nextId("pgmLoad");
    const n2 = nextId("display");
    const n3 = nextId("brightness");
    const n4 = nextId("display");

    const makeNode = (id: string, type: string, position: { x: number; y: number }) => {
      const block = blockPalette.find((b) => b.type === type);
      return {
        id,
        type,
        position,
        data: {
          label: block?.label ?? type,
          image: null,
          params: type === "brightness" ? { delta: 50 } : {},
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
    };

    const steps: DemoStep[] = [
      {
        time: 500,
        x: 80,
        y: 140,
        label: "Drag Load",
        action: () =>
          setNodes((nds) => {
            const next = [...nds, makeNode(n1, "pgmLoad", { x: 120, y: 180 })];
            nodesRef.current = next;
            return next;
          }),
      },
      {
        time: 1500,
        x: 80,
        y: 200,
        label: "Drag Display",
        action: () =>
          setNodes((nds) => {
            const next = [...nds, makeNode(n2, "display", { x: 420, y: 120 })];
            nodesRef.current = next;
            return next;
          }),
      },
      {
        time: 2500,
        x: 80,
        y: 340,
        label: "Drag Brightness",
        action: () =>
          setNodes((nds) => {
            const next = [...nds, makeNode(n3, "brightness", { x: 420, y: 380 })];
            nodesRef.current = next;
            return next;
          }),
      },
      {
        time: 3500,
        x: 80,
        y: 200,
        label: "Drag Display",
        action: () =>
          setNodes((nds) => {
            const next = [...nds, makeNode(n4, "display", { x: 720, y: 380 })];
            nodesRef.current = next;
            return next;
          }),
      },
      {
        time: 4500,
        x: 280,
        y: 220,
        label: "Connect",
        action: () => {
          const e = makeEdge(n1, n2);
          setEdges((eds) => {
            const next = [...eds, e];
            edgesRef.current = next;
            return next;
          });
        },
      },
      {
        time: 5500,
        x: 580,
        y: 200,
        label: "Connect",
        action: () => {
          const e = makeEdge(n2, n3);
          setEdges((eds) => {
            const next = [...eds, e];
            edgesRef.current = next;
            return next;
          });
        },
      },
      {
        time: 6500,
        x: 620,
        y: 440,
        label: "Connect",
        action: () => {
          const e = makeEdge(n3, n4);
          setEdges((eds) => {
            const next = [...eds, e];
            edgesRef.current = next;
            return next;
          });
        },
      },
      {
        time: 7500,
        x: 220,
        y: 240,
        label: "Load image",
        action: () => {
          fetch("/sample-images/gradient_256x256.pgm")
            .then((res) => res.arrayBuffer())
            .then((buffer) => {
              const bytes = new Uint8Array(buffer);
              const image = readPGM(bytes);
              handleNodeProcess(n1, image);
            })
            .catch(() => alert("Demo failed to load sample"));
        },
      },
      {
        time: 9500,
        x: 520,
        y: 420,
        label: "Adjust brightness",
      },
      {
        time: 10500,
        x: 500,
        y: 500,
        label: "Done",
      },
    ];

    setDemoSteps(steps);

    setTimeout(() => {
      reactFlowRef.current?.fitView({ padding: 0.2, duration: 500 });
    }, 200);
  };

  return (
    <div className="app-layout">
      {showTutorial && (
        <TutorialOverlay onClose={() => setShowTutorial(false)} onStartDemo={startDemo} />
      )}
      {isDemoRunning && (
        <DemoCursor
          steps={demoSteps}
          onFinished={onDemoFinished}
        />
      )}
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
        <div className="toolbar">
          <div className="toolbar-title">PSE-Image</div>
          <div className="toolbar-actions">
            <button className="toolbar-btn" onClick={() => setShowTutorial(true)}>
              Tutorial
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json"
              onChange={importFlow}
              style={{ display: "none" }}
            />
            <button className="toolbar-btn" onClick={clearAll}>
              Clear
            </button>
            <button className="toolbar-btn" onClick={autoLayout}>
              Organize
            </button>
            <button
              className="toolbar-btn"
              onClick={() => importInputRef.current?.click()}
            >
              Import JSON
            </button>
            <button className="toolbar-btn" onClick={exportFlow}>
              Export JSON
            </button>
          </div>
        </div>
        <div className="canvas-flow">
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
        </div>
      </main>

      <aside className="sidebar-right">
        <div className="sidebar-section">
          <h3>Sample Images</h3>
          {SAMPLE_IMAGES.map((img) => (
            <button
              key={img.name}
              className="sidebar-block"
              onClick={() => loadSampleImage(img.file)}
            >
              {img.label}
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <h3>Layouts</h3>
          <button className="sidebar-block" onClick={() => applyLayout("basic")}>
            Basic
          </button>
          <button className="sidebar-block" onClick={() => applyLayout("brightness")}>
            Brightness
          </button>
          <button className="sidebar-block" onClick={() => applyLayout("edge")}>
            Edge Detection
          </button>
          <button className="sidebar-block" onClick={() => applyLayout("morphology")}>
            Morphology
          </button>
          <button className="sidebar-block" onClick={() => applyLayout("compare")}>
            Compare
          </button>
        </div>
      </aside>
    </div>
  );
}
