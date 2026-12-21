import assert from "node:assert/strict";
import test from "node:test";
import { clampPan, fitPhoto, stepIndex, zoomAround } from "../public/assets/js/modules/public/components/publicPhotoViewer.js";

test("a photo fits whole inside the screen", () => {
  assert.deepEqual(fitPhoto(1600, 1200, 390, 860), { width: 390, height: 292.5 });
  assert.deepEqual(fitPhoto(900, 1600, 520, 600), { width: 337.5, height: 600 });
  assert.deepEqual(fitPhoto(0, 0, 390, 860), { width: 390, height: 860 });
});

test("a zoomed photo can only be panned until its edge reaches the screen edge", () => {
  const photo = { width: 390, height: 200 };
  const frame = { width: 390, height: 860 };
  // 2x: 780 wide, so 195px each way; 400 tall still fits the height, so no vertical pan.
  assert.deepEqual(clampPan({ x: 500, y: 300 }, 2, photo, frame), { x: 195, y: 0 });
  assert.deepEqual(clampPan({ x: -500, y: -300 }, 2, photo, frame), { x: -195, y: 0 });
  assert.deepEqual(clampPan({ x: 40, y: 10 }, 1, photo, frame), { x: 0, y: 0 });
});

test("zooming keeps the point under the finger in place", () => {
  const point = { x: 80, y: -40 };
  const pan = zoomAround({ x: 0, y: 0 }, 1, 2.5, point);
  assert.deepEqual(pan, { x: -120, y: 60 });
  // The photo point under the finger: (point - pan) / scale is the same before and after.
  assert.deepEqual({ x: (point.x - pan.x) / 2.5, y: (point.y - pan.y) / 2.5 }, { x: 80, y: -40 });
});

test("next and previous wrap around", () => {
  assert.equal(stepIndex(3, 1, 4), 0);
  assert.equal(stepIndex(0, -1, 4), 3);
  assert.equal(stepIndex(1, 1, 4), 2);
  assert.equal(stepIndex(0, 1, 0), 0);
});
