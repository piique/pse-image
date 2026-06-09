# PSE-Image

A **Problem-Solving Environment (PSE)** for image processing built with React, TypeScript, React Flow, and Bun.

All image processing algorithms are implemented from scratch — no external image processing libraries are used.

## Documentation

| Language | Format | Link |
|---|---|---|
| English | Markdown | [Technical Documentation](docs/TECHNICAL_DOCUMENTATION.md) |
| English | PDF | [Technical Documentation (PDF)](docs/TECHNICAL_DOCUMENTATION.pdf) |
| Português | Markdown | [Documentação Técnica](docs/DOCUMENTACAO_TECNICA_PTBR.md) |
| Português | PDF | [Documentação Técnica (PDF)](docs/DOCUMENTACAO_TECNICA_PTBR.pdf) |

The full documentation covers every core module in detail: the `GrayscaleImage` class, PGM I/O, point/local/morphological operations, histogram computation, image diff, the node-based pipeline architecture, state management, testing strategy, and a Q&A section.

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) installed on your system

### Installation

```bash
bun install
```

### Development

```bash
bun run dev
```

Open your browser at `http://localhost:5173`.

### Build for production

```bash
bun run build
```

### Run tests

```bash
bun test
```

## User Manual

### Building a Processing Pipeline

PSE-Image uses a visual node-based editor. Each node is a **block** that performs an operation. You connect nodes with edges to build a processing flow.

#### Interface blocks

| Block | Purpose |
|---|---|
| **PGM Load** | Opens a PGM file (grayscale, 8-bit). Supports P2 (ASCII) and P5 (binary) formats. |
| **Display** | Shows the current image. Can be placed anywhere in the flow. |
| **PGM Save** | Downloads the current image as a P5 binary PGM file. |

#### Point operation blocks

| Block | Parameters | Description |
|---|---|---|
| **Brightness** | Delta (-255 to 255) | Adds a constant to every pixel. Clamped to 0–255. |
| **Threshold** | Level (0 to 255) | Pixels above level → 255, below → 0. |
| **Complement** | (none) | Inverts every pixel: 255 − value. |

#### Local operation blocks

| Block | Parameters | Description |
|---|---|---|
| **Convolution** | Mask (Mean 3×3, Mean 5×5, Laplacian, Median 3×3, Custom) | Applies a convolution mask to the image. Custom masks allow user-defined size and weights. |
| **Morphology** | Operation (Erode / Dilate), Structuring element (Cross / Square / Diamond) | Morphological filtering with a 3×3 structuring element. |

#### Analysis blocks

| Block | Description |
|---|---|
| **Histogram** | Displays a grayscale distribution plot with logarithmic scaling and mean marker (μ). |
| **Diff** | Computes the absolute pixel-wise difference between two images. Needs two inputs (A and B). |

### How to use

1. **Drag blocks** from the left sidebar onto the canvas.
2. **Connect nodes** by dragging from a source handle (right side) to a target handle (left side).
3. **Load an image**: click the "Load PGM" button on a PGM Load node and select a `.pgm` file.
4. **The image flows automatically** through pass-through nodes (Display, Histogram, Save) and stops at processing nodes.
5. **Click "Apply"** on processing nodes to compute the result. The result then flows to all connected downstream nodes.
6. **Delete edges** by selecting them and pressing `Backspace` or `Delete`.
7. **Re-run with different parameters**: change a slider and click Apply again. The node always uses the original input image, not its previous output.

### Diff block (two inputs)

The **Diff** node has two input handles:
- **A** (top left): primary image input
- **B** (bottom left): secondary image input

Connect one source to `in-a` and another to `in-b`. When both are connected and have images, click **Apply** to see the absolute difference.

### Tips

- You can place **Display** or **Save** nodes at any point in the flow to inspect or save intermediate results.
- Processing nodes have sliders inside them. Drag the slider to set the parameter, then click **Apply**.
- The canvas supports zoom (scroll wheel) and pan (click and drag on empty space).
- Nodes can be dragged to rearrange the layout.

## Architecture

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Package manager / runtime | Bun |
| Node editor | React Flow |
| State management | Zustand |
| Linting | ESLint + typescript-eslint |
| E2E testing | Playwright |

### Project Structure

```
src/
├── core/               # Pure image processing algorithms (no libraries)
│   ├── Image.ts        # GrayscaleImage class
│   ├── PGMReader.ts    # P2 / P5 PGM parser
│   ├── PGMWriter.ts    # P2 / P5 PGM serializer
│   ├── pointOps.ts     # Brightness, threshold, complement
│   ├── localOps.ts     # Convolution, median, predefined masks
│   ├── morphology.ts   # Erosion, dilation
│   ├── histogram.ts    # Histogram computation
│   └── imageDiff.ts    # Absolute difference
├── nodes/              # React Flow node components
│   ├── PGMLoadNode.tsx
│   ├── DisplayNode.tsx
│   ├── PGMSaveNode.tsx
│   ├── BrightnessNode.tsx
│   ├── ThresholdNode.tsx
│   ├── ComplementNode.tsx
│   ├── ConvolutionNode.tsx
│   ├── MorphologyNode.tsx
│   ├── HistogramNode.tsx
│   └── DiffNode.tsx
├── App.tsx             # Main canvas + sidebar + execution engine
├── store.ts            # Zustand store for images
├── Toast.tsx           # Toast notification component
├── TutorialOverlay.tsx # Onboarding tutorial overlay
├── tutorialSteps.ts    # Tutorial step definitions
└── index.css           # Dark theme styling
```

### Testing Strategy

All core algorithms are implemented from scratch and tested with **Bun's built-in test runner** (`bun test`). The project follows a **layered TDD approach**:

- **Core layer**: full TDD — tests written first, then implementation
- **Integration layer**: pipeline execution tested end-to-end with Playwright
- **UI layer**: manual visual testing

## Sample Images

The `public/sample-images/` directory contains generated PGM images for testing:
- `gradient_256x256.pgm` — horizontal grayscale gradient
- `checkerboard_128x128.pgm` — black and white checkerboard
- `circle_256x256.pgm` — shaded sphere
- `pattern_256x256.pgm` — sine wave pattern
- `ramps_256x256.pgm` — 8 horizontal gray bands

## Deliverables

- **Source code**: this repository
- **Executable**: `bun run build` produces a `dist/` folder with static HTML/JS/CSS files
- **Sample images**: `public/sample-images/`
- **User manual**: this README
- **Technical documentation**: [`docs/`](docs/)

## License

Academic project for PUC Minas — Processamento e Análise de Imagens.