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
import { GrayscaleImage } from "./core/Image";
import { readPGM } from "./core/PGMReader";
import { useToastStore } from "./toastStore";
import TutorialOverlay from "./TutorialOverlay";
import Toast from "./Toast";
import PGMLoadNode from "./nodes/PGMLoadNode";
import DisplayNode from "./nodes/DisplayNode";
import PGMSaveNode from "./nodes/PGMSaveNode";
import BrightnessNode from "./nodes/BrightnessNode";
import ThresholdNode from "./nodes/ThresholdNode";
import ComplementNode from "./nodes/ComplementNode";
import ConvolutionNode from "./nodes/ConvolutionNode";
import HistogramNode from "./nodes/HistogramNode";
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
const DATA_IMAGE_TYPES = new Set([...PASSTHROUGH_TYPES, "pgmLoad"]);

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

 const diffLoad: Record<string, { in_A: GrayscaleImage | null; in_B: GrayscaleImage | null }> = {}

  const propagateImage = useCallback(
    (sourceId: string, image: GrayscaleImage, visited: Set<string>) => {
      if (visited.has(sourceId)) return;
      visited.add(sourceId);

      setImage(sourceId, image);

      const sourceNode = nodesRef.current.find((n) => n.id === sourceId);
      if (sourceNode && DATA_IMAGE_TYPES.has(sourceNode.type ?? "")) {
        setNodes((nds) =>
          nds.map((n) =>
            n.id === sourceId ? { ...n, data: { ...n.data, image } } : n
          )
        );
      }

      const currentEdges = edgesRef.current;
      const downstream = currentEdges.filter((e) => e.source === sourceId);

      for (const edge of downstream) {
        const targetId = edge.target;
        setNodes((nds) =>
          nds.map((n) => {
            if (n.id !== targetId) return n;

            if(edge.targetHandle === "in_A" || edge.targetHandle === "in_B"){
              if(diffLoad[edge.target]){
                diffLoad[edge.target][edge.targetHandle] = image;
              } else {
                diffLoad[edge.target] = {
                  "in_A":null,
                  "in_B":null
                };
                diffLoad[edge.target][edge.targetHandle] = image;
              }
              return { ...n, data: { ...n.data, "image":diffLoad[edge.target]["in_A"], "image2":diffLoad[edge.target]["in_B"]}};
            }
            return { ...n, data: { ...n.data, image, "image2":image} };
          })
        );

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
          image2: null,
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
      const existing = edgesRef.current.filter((e) => e.targetHandle === connection.targetHandle && e.target === connection.target);
      if (existing.length > 0) {
        useToastStore.getState().show("Each node can only have one input. Disconnect the existing edge first.");
        return;
      }
      addEdge(
        connection.source!,
        connection.target!,
        connection.sourceHandle ?? undefined,
        connection.targetHandle ?? undefined
      );
    },
    [addEdge]
  );

  const loadSampleAt = useCallback(
    async (filename: string, position: { x: number; y: number }) => {
      try {
        const res = await fetch(`/sample-images/${filename}`);
        const buffer = await res.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const image = readPGM(bytes);
        const id = createNode("pgmLoad", position);
        setTimeout(() => handleNodeProcess(id, image), 50);
      } catch (err) {
        useToastStore.getState().show("Failed to load sample: " + (err as Error).message);
      }
    },
    [createNode, handleNodeProcess]
  );

  const loadSampleImage = useCallback(
    async (filename: string) => {
      const origin = reactFlowRef.current?.getViewport() ?? { x: 0, y: 0, zoom: 1 };
      await loadSampleAt(filename, {
        x: -origin.x / origin.zoom + 20,
        y: -origin.y / origin.zoom + 20,
      });
    },
    [loadSampleAt]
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
            image2: null,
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
        case "edge-compare": {
          // Row 1: gradient
          const l1 = add("pgmLoad", 20, 20);
          const d1a = add("display", 320, 20);
          const c1 = add("convolution", 620, 20);
          const d1b = add("display", 920, 20);

          // Row 2: circle
          const l2 = add("pgmLoad", 20, 280);
          const d2a = add("display", 320, 280);
          const c2 = add("convolution", 620, 280);
          const d2b = add("display", 920, 280);

          // Row 3: checkerboard
          const l3 = add("pgmLoad", 20, 540);
          const d3a = add("display", 320, 540);
          const c3 = add("convolution", 620, 540);
          const d3b = add("display", 920, 540);

          connect(l1, d1a);
          connect(d1a, c1);
          connect(c1, d1b);

          connect(l2, d2a);
          connect(d2a, c2);
          connect(c2, d2b);

          connect(l3, d3a);
          connect(d3a, c3);
          connect(c3, d3b);

          const convIds = [c1, c2, c3];
          setTimeout(() => {
            setNodes((nds) =>
              nds.map((n) =>
                convIds.includes(n.id)
                  ? { ...n, data: { ...n.data, params: { ...n.data.params, mask: "Laplacian" } } }
                  : n
              )
            );
          }, 0);

          setTimeout(() => {
            Promise.all([
              fetch("/sample-images/gradient_256x256.pgm").then((r) => r.arrayBuffer()),
              fetch("/sample-images/circle_256x256.pgm").then((r) => r.arrayBuffer()),
              fetch("/sample-images/checkerboard_128x128.pgm").then((r) => r.arrayBuffer()),
            ]).then(([b1, b2, b3]) => {
              handleNodeProcess(l1, readPGM(new Uint8Array(b1)));
              handleNodeProcess(l2, readPGM(new Uint8Array(b2)));
              handleNodeProcess(l3, readPGM(new Uint8Array(b3)));
            });
          }, 100);
          break;
        }
        case "compare": {
          const n1 = add("pgmLoad", 20, 20);
          const n2 = add("pgmLoad", 20, 280);
          const n3 = add("diff", 320, 150);
          const n4 = add("display", 620, 150);
          connect(n1, n3);
          setTimeout(() => {
            setNodes((nds) =>
              nds.map((n) =>
                n.id === n3
                  ? { ...n, data: { ...n.data, params: { ...n.data.params, diffSourceB: n2 } } }
                  : n
              )
            );
          }, 0);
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
      if (!reactFlowRef.current) return;

      const position = reactFlowRef.current.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });

      // Sample image drop
      const sampleFile = e.dataTransfer.getData("pse-image/sample");
      if (sampleFile) {
        loadSampleAt(sampleFile, position);
        return;
      }

      // Block type drop
      const type = e.dataTransfer.getData("application/reactflow");
      if (!type) return;

      const block = blockPalette.find((b) => b.type === type);
      const id = nextId(type);
      const newNode: Node = {
        id,
        type,
        position,
        data: {
          label: block?.label ?? type,
          image: null,
          image2: null,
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
    [setNodes, handleNodeProcess, loadSampleAt]
  );

  // Toolbar actions
  const clearAll = useCallback(() => {
    setNodes([]);
    setEdges([]);
    useStore.getState().clearAll();
    edgesRef.current = [];
  }, [setNodes, setEdges]);

  const exportFlow = useCallback(() => {
    const imageEntries = useStore.getState().images;
    const images: Record<string, { width: number; height: number; data: string }> = {};
    for (const [nodeId, image] of Object.entries(imageEntries)) {
      if (image) images[nodeId] = image.toJSON();
    }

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
      images,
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
            useToastStore.getState().show("Invalid flow file");
            return;
          }
          if (data.images) {
            const store = useStore.getState();
            for (const [nodeId, imgJSON] of Object.entries(data.images)) {
              try {
                const image = GrayscaleImage.fromJSON(imgJSON as any);
                store.setImage(nodeId, image);
              } catch {
                // Skip corrupted images
              }
            }
          }

          const restoredNodes = data.nodes.map((n: any) => {
            const image = useStore.getState().images[n.id] ?? null;
            return {
              ...n,
              data: {
                label: n.data?.label ?? n.type,
                image,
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
            };
          });
          setNodes(restoredNodes);
          setEdges(data.edges);
          edgesRef.current = data.edges;
          useStore.getState().clearAll();
          setTimeout(() => {
            reactFlowRef.current?.fitView({ padding: 0.2, duration: 500 });
          }, 50);
        } catch {
          useToastStore.getState().show("Failed to parse flow file");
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

  return (
    <div className="app-layout">
      {showTutorial && (
        <TutorialOverlay onClose={() => setShowTutorial(false)} />
      )}
      <Toast />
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
            <div
              key={img.name}
              className="sidebar-block"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("pse-image/sample", img.file);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => loadSampleImage(img.file)}
            >
              {img.label}
            </div>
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
          <button className="sidebar-block" onClick={() => applyLayout("compare")}>
            Compare
          </button>
        </div>

        <div className="sidebar-section">
          <h3>Examples</h3>
          <button className="sidebar-block" onClick={() => applyLayout("edge-compare")}>
            Edge Compare
          </button>
        </div>
      </aside>
    </div>
  );
}
