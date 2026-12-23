import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const keysIn = (text) => [...text.matchAll(/["']([a-z_]+)["']/g)].map((match) => match[1]);

test("every shape design can be saved by the server", async () => {
  const banner = await read("../public/assets/js/ui/composites/sliderBanner.js");
  const shapes = keysIn(banner.match(/SLIDER_SHAPE_TEMPLATES = \[([^\]]+)\]/)[1]);
  assert.deepEqual(shapes, ["shape_triangle", "shape_circle", "shape_slant", "shape_arch", "shape_wave"]);

  const registry = await read("../app/Modules/Sliders/Services/SliderTemplateRegistry.php");
  const templates = keysIn(registry.match(/TEMPLATES = \[([\s\S]*?)\];/)[1]);
  for (const key of [...shapes, "full_image", "elegant_gradient", "glassmorphism", "minimal_product"]) {
    assert.ok(templates.includes(key), `${key} is accepted by the server`);
  }
  for (const key of shapes) {
    assert.match(banner, new RegExp(`\\.pb-${key.replace("_", "-")}\\{`), `${key} has its own styles`);
  }
});

test("the owner picker offers full image plus the shape designs, not the old ones", async () => {
  const page = await read("../public/assets/js/modules/seller/pages/slidersPage.js");
  const designs = [...page.match(/const DESIGNS = \[([\s\S]*?)\];/)[1].matchAll(/value: "([a-z_]+)"/g)].map((match) => match[1]);
  assert.deepEqual(designs, ["full_image", "shape_triangle", "shape_circle", "shape_slant", "shape_arch", "shape_wave"]);
  assert.match(page, /OLD_DESIGN_NAMES = \{[\s\S]*elegant_gradient: "Gradasi"/, "Old sliders still get a readable design name.");
  assert.match(page, /sliderDesignArt\(templateKey, SAMPLE_PHOTO\)/, "Design thumbnails use the same shapes as the slider.");
});
