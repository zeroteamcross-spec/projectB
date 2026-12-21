import assert from "node:assert/strict";
import test from "node:test";
import {
  CROP_RATIOS,
  cropOutputSize,
  fitCropBox,
  moveCropBox,
  ratioOf,
  resizeCropBox,
} from "../public/assets/js/modules/seller/components/sellerImageCropper.js";

const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-6, `${label}: ${actual} != ${expected}`);

test("ratio choices start with the catalog frame and include free crop", () => {
  assert.deepEqual(CROP_RATIOS.map((option) => option.label), ["Sesuai katalog", "4:3", "1:1", "Bebas"]);
  assert.equal(ratioOf("catalog"), 15 / 8);
  assert.equal(ratioOf("free"), null);
});

test("the starting box is the largest centred box of the chosen ratio", () => {
  // Foto 4:3 dengan rasio katalog 15:8: lebar penuh, tinggi menyesuaikan.
  const wide = fitCropBox(1600, 1200, 15 / 8);
  near(wide.w, 1600, "w");
  near(wide.h, 1600 / (15 / 8), "h");
  near(wide.y, (1200 - wide.h) / 2, "y");
  assert.equal(wide.x, 0);

  // Foto tegak dengan rasio 1:1: tinggi dibatasi lebar.
  const square = fitCropBox(900, 1600, 1);
  assert.deepEqual(square, { x: 0, y: 350, w: 900, h: 900 });

  assert.deepEqual(fitCropBox(800, 600, null), { x: 0, y: 0, w: 800, h: 600 });
});

test("moving the box keeps it inside the photo", () => {
  const bounds = { w: 1000, h: 600 };
  const box = { x: 100, y: 100, w: 400, h: 300 };
  assert.deepEqual(moveCropBox(box, 50, -20, bounds), { x: 150, y: 80, w: 400, h: 300 });
  assert.deepEqual(moveCropBox(box, -500, -500, bounds), { x: 0, y: 0, w: 400, h: 300 });
  assert.deepEqual(moveCropBox(box, 5000, 5000, bounds), { x: 600, y: 300, w: 400, h: 300 });
});

test("dragging a corner keeps the opposite corner still and the ratio exact", () => {
  const bounds = { w: 1600, h: 1200 };
  const box = { x: 400, y: 300, w: 750, h: 400 };
  const ratio = 15 / 8;

  const grown = resizeCropBox(box, "se", 150, 10, bounds, ratio);
  near(grown.x, 400, "x");
  near(grown.y, 300, "y");
  near(grown.w, 900, "w");
  near(grown.w / grown.h, ratio, "ratio");

  const fromTopLeft = resizeCropBox(box, "nw", 100, 100, bounds, ratio);
  near(fromTopLeft.x + fromTopLeft.w, 1150, "right edge");
  near(fromTopLeft.y + fromTopLeft.h, 700, "bottom edge");
  near(fromTopLeft.w / fromTopLeft.h, ratio, "ratio");
});

test("a corner cannot be dragged past the photo edge or below the minimum size", () => {
  const bounds = { w: 1600, h: 1200 };
  const box = { x: 400, y: 300, w: 750, h: 400 };

  const huge = resizeCropBox(box, "se", 5000, 5000, bounds, 15 / 8);
  assert.ok(huge.x + huge.w <= 1600 + 1e-6 && huge.y + huge.h <= 1200 + 1e-6, "stays inside");
  near(huge.w / huge.h, 15 / 8, "ratio");

  const tiny = resizeCropBox(box, "se", -5000, -5000, bounds, 15 / 8, 48);
  assert.ok(tiny.h >= 48 - 1e-6 && tiny.w >= 48 - 1e-6, "minimum size");
  near(tiny.w / tiny.h, 15 / 8, "ratio");

  const free = resizeCropBox(box, "ne", 900, -900, bounds, null);
  assert.deepEqual(free, { x: 400, y: 0, w: 1200, h: 700 });
});

test("output keeps the source pixels and caps the longest side", () => {
  assert.deepEqual(cropOutputSize({ x: 0, y: 0, w: 1500, h: 800 }), { width: 1500, height: 800 });
  assert.deepEqual(cropOutputSize({ x: 0, y: 0, w: 4800, h: 2560 }), { width: 2400, height: 1280 });
  assert.deepEqual(cropOutputSize({ x: 0, y: 0, w: 0.4, h: 0.2 }), { width: 1, height: 1 });
});
