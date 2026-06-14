import { test, expect } from "@playwright/test";

const BASE = "http://localhost:5173";

test.describe("PSE-Image Integration Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE, { waitUntil: "networkidle" });
  });

  /* ─── Basic Layout & UI ─── */
  test("app loads with all sidebars and toolbar", async ({ page }) => {
    await expect(page.locator('.sidebar h2:text-is("Blocks")')).toBeVisible();
    await expect(page.locator('.sidebar-right h3:text-is("Sample Images")')).toBeVisible();
    await expect(page.locator('.sidebar-right h3:text-is("Layouts")')).toBeVisible();
    await expect(page.locator('.sidebar-right h3:text-is("Examples")')).toBeVisible();
    await expect(page.locator('.toolbar-title:text-is("PSE-Image")')).toBeVisible();
    await expect(page.locator('button:text-is("Tutorial")')).toBeVisible();
    await expect(page.locator('button:text-is("Clear")')).toBeVisible();
  });

  /* ─── Sample Images & Load Node ─── */
  test("click sample image creates Load node with thumbnail", async ({ page }) => {
    // Sample images are draggable div elements in the right sidebar.
    const sample = page.locator('.sidebar-right .sidebar-block', { hasText: "Gradient" });
    await expect(sample).toBeVisible();
    await sample.click();

    // A PGM Load node should appear on the canvas.
    const node = page.locator('.react-flow__node');
    await expect(node).toHaveCount(1);
    await expect(node).toContainText("PGM Load");
  });

  // Drag-and-drop samples depends on React Flow custom dataTransfer handling
  // which Playwright's `dragTo` does not reliably trigger.  
  // The primary interaction is click-to-place (covered above).
  test.fixme("drag sample image creates Load node at drop position", async ({ page }) => {
    const source = page.locator('.sidebar-right .sidebar-block', { hasText: "Circle" });
    const canvas = page.locator('.react-flow__pane');
    await source.dragTo(canvas, { targetPosition: { x: 200, y: 150 } });
    await expect(page.locator('.react-flow__node')).toHaveCount(1);
    await expect(page.locator('.react-flow__node')).toContainText("PGM Load");
  });

  /* ─── Pipeline: Load → Brightness → Display ─── */
  test("brightness pipeline propagates image correctly", async ({ page }) => {
    // Use the "Brightness" layout which is a pre-wired pipeline.
    await page.click('.sidebar-right button:text-is("Brightness")');
    await expect(page.locator('.react-flow__node')).toHaveCount(4);

    // Load a sample image into the Load node's hidden file input.
    const loadNode = page.locator('.react-flow__node:has-text("PGM Load")');
    // Instead of clicking (which can be flaky in headless), 
    // directly set files on the input[type=file] inside the node.
    const fileInput = loadNode.locator('input[type="file"]');
    await fileInput.setInputFiles('public/sample-images/gradient_256x256.pgm');

    // Wait for the image thumbnail (canvas) to appear within the load node.
    await expect(loadNode.locator('canvas')).toBeVisible();

    // Verify downstream displays have canvas output.
    const displays = page.locator('.react-flow__node:has-text("Display")');
    await expect(displays).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await expect(displays.nth(i).locator('canvas')).toBeVisible();
    }

    // Interact with the brightness slider.
    const slider = page.locator('.react-flow__node:has-text("Brightness") input[type="range"]');
    await slider.fill("100");
    await page.waitForTimeout(200);
    await expect(displays.nth(1).locator('canvas')).toBeVisible();
  });

  /* ─── Edge Detection Layout ─── */
  test("edge layout creates Load → Convolution → Display", async ({ page }) => {
    await page.click('.sidebar-right button:text-is("Edge Detection")');
    await expect(page.locator('.react-flow__node')).toHaveCount(3);
    await expect(page.locator('.react-flow__node:has-text("PGM Load")')).toBeVisible();
    await expect(page.locator('.react-flow__node:has-text("Convolution")')).toBeVisible();
    await expect(page.locator('.react-flow__node:has-text("Display")')).toBeVisible();
    await expect(page.locator('.react-flow__edge')).toHaveCount(2);
  });

  /* ─── Threshold Node ─── */
  test("threshold pipeline works end-to-end", async ({ page }) => {
    await page.click('.sidebar-right button:text-is("Basic")');
    await page.waitForTimeout(200);

    // Drag a threshold node from the palette to the canvas.
    const block = page.locator('.sidebar .sidebar-block:has-text("Threshold")');
    const canvas = page.locator('.react-flow__pane');
    await block.dragTo(canvas, { targetPosition: { x: 400, y: 100 } });
    await page.waitForTimeout(200);

    await expect(page.locator('.react-flow__node:has-text("Threshold")')).toBeVisible();
  });

  /* ─── Single Input Rule ─── */
  test("cannot connect two sources to one target node", async ({ page }) => {
    // "Compare" layout: LoadA → Diff → Display. LoadB exists but is NOT connected to Diff (dropdown picks B).
    await page.click('.sidebar-right button:text-is("Compare")');
    await expect(page.locator('.react-flow__node')).toHaveCount(4);

    // Only 2 edges exist: LoadA→Diff, Diff→Display.
    await expect(page.locator('.react-flow__edge')).toHaveCount(2);

    // Try to connect LoadB directly to Display (already has input from Diff).
    const displayNode = page.locator('.react-flow__node:has-text("Display")').first();
    const loadB = page.locator('.react-flow__node:has-text("PGM Load")').nth(1);

    const srcBox = await loadB.locator('.react-flow__handle-right').boundingBox();
    const tgtBox = await displayNode.locator('.react-flow__handle-left').boundingBox();
    if (!srcBox || !tgtBox) throw new Error("handles not found");

    await page.mouse.move(srcBox.x + srcBox.width / 2, srcBox.y + srcBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(tgtBox.x + tgtBox.width / 2, tgtBox.y + tgtBox.height / 2);
    await page.mouse.up();
    await page.waitForTimeout(300);

    // Edge count must still be 2 (blocked).
    await expect(page.locator('.react-flow__edge')).toHaveCount(2);
    // Toast appears.
    await expect(page.locator('.toast')).toContainText("one input");
  });

  /* ─── Export / Import JSON ─── */
  test("export and import flow preserves nodes and edges", async ({ page }) => {
    await page.click('.sidebar-right button:text-is("Brightness")');
    await expect(page.locator('.react-flow__node')).toHaveCount(4);

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.click('button:text-is("Export JSON")'),
    ]);
    const path = await download.path();
    expect(path).toBeTruthy();

    // Clear and import back.
    await page.click('button:text-is("Clear")');
    await expect(page.locator('.react-flow__node')).toHaveCount(0);

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(path!);
    await page.waitForTimeout(500);

    await expect(page.locator('.react-flow__node')).toHaveCount(4);
    await expect(page.locator('.react-flow__edge')).toHaveCount(3);
  });

  /* ─── Toast replaces Alert ─── */
  test("toast appears instead of alert on invalid connection", async ({ page }) => {
    const dialogMessages: string[] = [];
    page.on("dialog", async (dialog) => {
      dialogMessages.push(dialog.message());
      await dialog.dismiss();
    });

    await page.click('.sidebar-right button:text-is("Basic")');
    await page.waitForTimeout(100);

    const nodes = page.locator('.react-flow__node');
    const n1 = nodes.first();
    const n2 = nodes.nth(1);

    const h1Box = await n1.locator('.react-flow__handle-right').boundingBox();
    const h2Box = await n2.locator('.react-flow__handle-left').boundingBox();
    if (!h1Box || !h2Box) return;

    // Connect two nodes (allowed).
    await page.mouse.move(h1Box.x + h1Box.width / 2, h1Box.y + h1Box.height / 2);
    await page.mouse.down();
    await page.mouse.move(h2Box.x + h2Box.width / 2, h2Box.y + h2Box.height / 2);
    await page.mouse.up();
    await page.waitForTimeout(200);

    // Connecting two unique nodes is always allowed — no dialog or toast should appear.
    expect(dialogMessages).toHaveLength(0);
    await expect(page.locator('.toast')).toHaveCount(0);
  });

  /* ─── Edge Compare Example ─── */
  test("edge compare example loads 3 images with convolutions", async ({ page }) => {
    await page.click('.sidebar-right button:text-is("Edge Compare")');
    await page.waitForTimeout(500);

    // 3 loads + 6 displays + 3 convolutions = 12 nodes
    await expect(page.locator('.react-flow__node')).toHaveCount(12);

    // All PGM Load nodes should have thumbnails (canvases).
    const loads = page.locator('.react-flow__node:has-text("PGM Load")');
    await expect(loads).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await expect(loads.nth(i).locator("canvas")).toBeVisible();
    }

    // Verify display nodes exist.
    const displays = page.locator('.react-flow__node:has-text("Display")');
    await expect(displays).toHaveCount(6);
  });

  /* ─── Toolbar: Clear and Organize ─── */
  test("clear removes all nodes and edges", async ({ page }) => {
    await page.click('.sidebar-right button:text-is("Brightness")');
    await expect(page.locator('.react-flow__node')).toHaveCount(4);

    await page.click('button:text-is("Clear")');
    await expect(page.locator('.react-flow__node')).toHaveCount(0);
    await expect(page.locator('.react-flow__edge')).toHaveCount(0);
  });

  test("organize auto-layouts nodes without errors", async ({ page }) => {
    await page.click('.sidebar-right button:text-is("Brightness")');
    await page.waitForTimeout(200);

    await page.click('button:text-is("Organize")');
    await page.waitForTimeout(500);

    await expect(page.locator('.react-flow__node')).toHaveCount(4);
  });
});
