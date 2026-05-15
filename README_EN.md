# PSE-Image — Problem-Solving Environment for Image Processing

## Overview

PSE-Image is a Problem-Solving Environment (PSE) for image processing that allows users to build processing pipelines graphically using interconnected blocks, without textual programming. Users can parameterize blocks, process images, and evaluate the quality of results.

## Functional Requirements

### 1. Interface Blocks

- **PGM Reader**: Reads PGM files (achromatic/grayscale image, 8 bits/pixel)
- **Image Display**: Shows achromatic (grayscale) images
- **PGM Writer**: Saves images to PGM format

> Multiple images can be opened in the workspace simultaneously. Display and save blocks can be inserted at any point in the processing flow.

### 2. Image Processing Blocks

Each block receives an image as input and produces another image as output. Minimum required blocks:

- **Point Operation Block**: e.g., brightness adjustment, thresholding
- **Local Operation Block (Convolution Mask)**: User-configurable mask (size and weights defined by the user)
  - Include well-known masks for selection: Mean, Median, Laplacian

### 3. Additional Blocks (choose three)

- **Histogram Plotting**: Displays the histogram of an image
- **Image Difference**: Computes the difference between two images
- **Morphological Operation**: Erosion, dilation, etc.
- **Image Complement**: Produces the complement (inversion) of an image

## Platform & Language

PSE-Image can be a mobile app, desktop program, or web application. Implementation language is of free choice. **No ready-made image processing methods are allowed** — all algorithms must be implemented from scratch.

## Deliverables

- Source code
- Executable/build
- Image databases used for testing
- Demonstration video (4–5 minutes)
- Short user manual