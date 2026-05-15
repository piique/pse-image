# PSE-Image — Implementation Plan

## Technology Stack

| Layer | Choice | Rationale |
|---|---|---|
| Frontend / GUI | React + TypeScript | Component-based, rich ecosystem, easy canvas/image handling |
| Node-based editor | React Flow | Mature, open-source node editor library for React |
| Image processing core | TypeScript (custom) | Must implement all algorithms from scratch — no OpenCV or sharp |
| Build | Vite | Fast dev server, simple config |
| Runtime & pkg mgr | Bun | Fast installs, built-in test runner, drop-in npm replacement |

---

## Project Structure

```
pse-image/
├── public/
│   └── sample-images/         # Test PGM images
├── src/
│   ├── core/
│   │   ├── Image.ts           # Grayscale 8-bit image class
│   │   ├── PGMReader.ts       # PGM file parser (P2 & P5)
│   │   ├── PGMWriter.ts       # PGM file serializer
│   │   ├── pointOps.ts        # Brightness, threshold, complement
│   │   ├── localOps.ts        # Convolution, known masks
│   │   ├── morphology.ts      # Erosion, dilation
│   │   ├── histogram.ts       # Histogram computation & plot data
│   │   └── imageDiff.ts       # Difference between two images
│   ├── nodes/
│   │   ├── PGMLoadNode.tsx    # Node: read PGM file
│   │   ├── PGMSaveNode.tsx    # Node: write PGM file
│   │   ├── DisplayNode.tsx    # Node: show image on canvas
│   │   ├── BrightnessNode.tsx # Node: brightness adjustment
│   │   ├── ThresholdNode.tsx  # Node: thresholding
│   │   ├── ConvolutionNode.tsx# Node: configurable mask
│   │   ├── HistogramNode.tsx  # Node: plot histogram
│   │   ├── MorphologyNode.tsx # Node: erosion/dilation
│   │   ├── ComplementNode.tsx # Node: image complement
│   │   └── DiffNode.tsx       # Node: image difference
│   ├── components/
│   │   ├── Canvas/            # Image display component
│   │   ├── Sidebar/           # Block palette / properties panel
│   │   ├── Toolbar/           # Run, clear, export controls
│   │   └── HistogramChart/    # Bar-chart for histogram display
│   ├── hooks/
│   │   └── useProcessing.ts   # Executes the node graph
│   ├── App.tsx
│   └── main.tsx
├── README_EN.md
├── README_PT.md
├── PLAN.md
└── package.json
```

---

## Implementation Phases

### Phase 1 — Foundation (Week 1)

1. **Scaffold the project**
   - `bun create vite pse-image --template react-ts`
   - Install dependencies: `bun add reactflow zustand`

2. **Implement `Image` class** (`src/core/Image.ts`)
   - Stores width, height, and a `Uint8Array` of pixel values (0–255)
   - Methods: `getPixel(x, y)`, `setPixel(x, y, v)`, `clone()`

3. **Implement PGM I/O** (`src/core/PGMReader.ts`, `PGMWriter.ts`)
   - Support both P2 (ASCII) and P5 (binary) PGM formats
   - Parse header: magic number, width, height, maxval
   - Validate: 8-bit maxval, correct dimensions

4. **Add sample PGM images** to `public/sample-images/`

### Phase 2 — Node Editor (Week 2)

1. **Set up React Flow canvas** in `App.tsx`
   - Drag-and-drop nodes from a sidebar palette
   - Connect nodes with edges (data flows from output port → input port)
   - Each node has typed ports: `ImageOutput`, `ImageInput`, `ParameterInput`

2. **Define base node wrapper**
   - Every processing node shares: title, input image port, output image port, parameter controls
   - Use a factory function `makeProcessingNode(id, label, component, params)`

3. **Interface nodes**
   - `PGMLoadNode`: file input → triggers PGMReader → emits `Image` object
   - `DisplayNode`: receives `Image` → renders on `<canvas>`
   - `PGMSaveNode`: receives `Image` → triggers download via PGMWriter

### Phase 3 — Processing Blocks (Week 3)

1. **Point operations** (`src/core/pointOps.ts`)
   - `brightness(image, delta)` — adds `delta` to every pixel, clamps to [0,255]
   - `threshold(image, level)` — pixel > level → 255, else 0
   - `complement(image)` — 255 − pixel

2. **Local operations / Convolution** (`src/core/localOps.ts`)
   - `convolve(image, mask)` — general convolution with arbitrary 2D kernel
   - Border handling: zero-padding (extend with 0s)
   - Predefined masks:
     - Mean (3×3, 5×5, 7×7) — uniform weights
     - Laplacian — `[[0,1,0],[1,-4,1],[0,1,0]]`
   - Median filter — sliding window, sort, pick middle value
   - `ConvolutionNode` UI: dropdown for predefined masks OR custom grid editor (user sets size and enters weights)

3. **Histogram** (`src/core/histogram.ts`)
   - `computeHistogram(image)` → array of 256 frequency counts
   - `HistogramNode`: renders a bar chart (CSS or canvas)

### Phase 4 — Additional Blocks (Week 4)

Choose three from the list (recommended selection):

1. **Image Complement** — already implemented under point ops
2. **Histogram Plotting** — already implemented in Phase 3
3. **Morphological Operation** (`src/core/morphology.ts`)
   - Structuring element: configurable 3×3 binary mask
   - `erode(image, se)` — min under structuring element
   - `dilate(image, se)` — max under structuring element
   - `MorphologyNode`: dropdown for erode/dilate, toggle grid for structuring element

> If a third block beyond complement/histogram is desired, implement **Image Difference**:
> - `imageDiff(a, b)` — absolute difference per pixel
> - `DiffNode`: two image input ports, one output

### Phase 5 — Graph Execution Engine (Week 4–5)

1. **Topological sort of the node graph**
   - Traverse from load nodes forward through connections
   - Detect cycles → show error

2. **`useProcessing` hook / Zustand store**
   - Maintains a map: `nodeId → Image | null`
   - On "Run" button: execute nodes in topological order
   - Each node reads its input images from the store, runs its processing function, writes its output back

3. **Reactive updates**
   - When a parameter changes on a node, re-run the downstream subgraph

### Phase 6 — Polish & Deliverables (Week 5–6)

1. **UX improvements**
   - Zoom/pan on the canvas
   - Node deletion
   - Error handling & validation messages
   - Drag-and-drop image files onto canvas

2. **Sample image database** — 5–10 PGM images of varying sizes and subjects

3. **Video** (4–5 min)
   - Load image → apply brightness → display
   - Load image → apply convolution with Laplacian → display
   - Load two images → compute difference → display
   - Load image → histogram → complement → display
   - Load image → morphological erosion → save

4. **User manual** — short markdown document covering:
   - How to add nodes to the canvas
   - How to connect nodes
   - How to set parameters
   - How to run the pipeline
   - Supported PGM formats

---

## Algorithm Details (No External Libraries)

### Convolution

```
For each pixel (x, y):
  sum = 0
  For each mask offset (i, j):
    nx = x + i - center
    ny = y + j - center
    if (nx, ny) in bounds:
      sum += image[nx][ny] * mask[i][j]
  output[x][y] = clamp(sum, 0, 255)
```

### Median Filter

```
For each pixel (x, y):
  collect all pixel values in the window
  sort the collection
  output[x][y] = collection[ middle_index ]
```

### Morphological Erosion

```
For each pixel (x, y):
  minVal = 255
  For each structuring element offset (i, j) where se[i][j] == 1:
    nx = x + i - center
    ny = y + j - center
    if (nx, ny) in bounds:
      minVal = min(minVal, image[nx][ny])
  output[x][y] = minVal
```

### Image Difference

```
For each pixel (x, y):
  output[x][y] = | imageA[x][y] - imageB[x][y] |
```

---

## Testing Strategy

Layered approach: full TDD for pure algorithms, integration tests for pipeline glue, manual/snapshot for UI.

### Layer 1 — `core/` (TDD)

Write tests **before** implementing. Every function is pure (image in → image out).

| File | Test file | Strategy |
|---|---|---|
| `Image.ts` | `Image.test.ts` | Construction, getPixel, setPixel, clone, boundary checks |
| `PGMReader.ts` | `PGMReader.test.ts` | Parse P2 (ASCII), P5 (binary), malformed headers, wrong maxval |
| `PGMWriter.ts` | `PGMWriter.test.ts` | Write then re-read roundtrip (P2 ↔ P5) |
| `pointOps.ts` | `pointOps.test.ts` | Brightness (positive, negative, clamping), threshold (above/below edge), complement |
| `localOps.ts` | `localOps.test.ts` | Convolve with known kernels (identity, mean), median, Laplacian; edge pixels |
| `morphology.ts` | `morphology.test.ts` | Erode/dilate with 3×3 cross structuring element; known inputs |
| `histogram.ts` | `histogram.test.ts` | Uniform image, single-pixel image, full-range image |
| `imageDiff.ts` | `imageDiff.test.ts` | Same image → zeros, complementary images → all 255 |

Workflow for each function:
1. Write failing test with expected behavior
2. Implement the function
3. Watch test pass
4. Add edge-case tests

### Layer 2 — `hooks/` (Integration Tests)

Test the pipeline execution engine, not individual UI components.

| Scenario | What it verifies |
|---|---|
| Load → Display | Single-node pipeline produces correct output |
| Load → Brightness → Display | Data flows through one processing node |
| Load → Convolve → Save → Re-load | End-to-end read-process-write roundtrip |
| Load → Brightness → Threshold → Display | Chain of multiple nodes |
| Two Load nodes → Diff → Display | Multiple inputs merging at one node |
| Cycle detection | Graph with cycle → error reported |

### Layer 3 — `nodes/` + `components/` (Manual + Snapshot)

- Manual testing: drag nodes, connect, change parameters, verify canvas output visually
- Canvas snapshot: render `DisplayNode` to `<canvas>`, export as PNG, compare to reference image (optional, for regression)
- No automated UI test framework — visual correctness is best verified by eye during development

---

## Timeline Summary

| Week | Milestone |
|---|---|
| 1 | Project scaffold, Image class, PGM I/O, sample images |
| 2 | React Flow canvas, base node wrapper, interface nodes (load/display/save) |
| 3 | Point ops, convolution, histogram, corresponding nodes |
| 4 | Morphology, complement, diff; execution engine |
| 5 | Reactive updates, UX polish, testing |
| 6 | Video, manual, final presentation prep |

