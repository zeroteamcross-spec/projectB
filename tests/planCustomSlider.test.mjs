import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { customSliderLine, customSliderText, planAllowsCustomSlider } from "../public/assets/js/utils/planCustomSlider.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("plans saved before Slider Showroom existed do not include it", () => {
  assert.equal(planAllowsCustomSlider({ name: "Basic" }), false);
  assert.equal(planAllowsCustomSlider({ allows_custom_slider: true }), true);
  assert.equal(planAllowsCustomSlider({ allows_custom_slider: false }), false);
  assert.equal(customSliderText(true), "Termasuk");
  assert.equal(customSliderText(undefined), "Tidak termasuk");
});

test("every plan card says whether the plan includes Slider Showroom", async () => {
  assert.equal(customSliderLine({ allows_custom_slider: true }), "Bisa pasang slider sendiri");
  assert.equal(customSliderLine({}), "Tidak termasuk slider sendiri");
  assert.match(await read("../public/assets/js/modules/seller/pages/billingPage.js"), /limits\.append\(featureLine\("image", customSliderLine\(plan\)\)\);/);
  assert.match(await read("../public/assets/js/modules/public/pages/showroomRegisterPage.js"), /lines\.push\(\["image", customSliderLine\(plan\)\]\);/);
});
