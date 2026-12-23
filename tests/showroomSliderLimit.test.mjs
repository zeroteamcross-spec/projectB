import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { FREE_SLIDER_LIMIT, showroomSliderLimit, showroomSliderLimitText, sliderPlanLine } from "../public/assets/js/utils/showroomSliderLimit.js";
import { ADDON_TYPES, addonLabel, addonTypeLabel, limitDropSentence, normalizeAddonOptions, planAllowsAddon, planLimitFor } from "../public/assets/js/utils/planAddons.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("every showroom gets one slider, more through the slider add-on", () => {
  assert.equal(FREE_SLIDER_LIMIT, 1);
  assert.equal(showroomSliderLimit({}), 1);
  assert.equal(showroomSliderLimit({ subscription_addons: [{ addon_type: "slider", quantity: 2 }] }), 3);
  assert.equal(showroomSliderLimit({ subscription_addons: [{ addon_type: "listing", quantity: 5 }] }), 1, "Another add-on does not count.");
  assert.equal(showroomSliderLimitText({}), "Maks 1 slider");
  assert.equal(showroomSliderLimitText({ subscription_addons: [{ addon_type: "slider", quantity: 2 }] }), "Maks 3 slider (1 gratis + 2 add-on)");
  assert.equal(sliderPlanLine(), "Bisa pasang 1 slider sendiri");
});

test("the slider add-on is an add-on type every plan may buy", () => {
  assert.deepEqual(ADDON_TYPES, ["listing", "marketing", "slider"]);
  assert.equal(addonTypeLabel("slider"), "Add-on Slider");
  assert.equal(addonLabel("slider", 2), "+2 slider");
  assert.equal(addonLabel("marketing", 2), "+2 marketing");
  assert.equal(addonLabel("listing", 5), "+5 listing");
  assert.equal(planAllowsAddon({ name: "Basic" }, "slider"), true, "No plan tick needed.");
  assert.equal(planAllowsAddon({ name: "Basic" }, "listing"), false);
  assert.equal(planLimitFor({ listing_limit: null }, "slider"), 1);
  assert.equal(normalizeAddonOptions([{ id: "s2", type: "slider", quantity: 2, monthly_price: 15000 }])[0]?.type, "slider");
  assert.match(limitDropSentence("slider", 1, 3), /batas slider jadi 1, sedangkan sekarang ada 3: 2 slider diarsipkan otomatis/);
  assert.equal(limitDropSentence("slider", 3, 3), null);
});

test("the plan tick for Slider Showroom is gone and every plan card names the free slider", async () => {
  const form = await read("../public/assets/js/modules/admin/components/adminMasterPricingForm.js");
  assert.doesNotMatch(form, /allows_custom_slider|Termasuk Slider Showroom/);
  assert.doesNotMatch(await read("../public/assets/js/modules/admin/services/adminMasterService.js"), /allows_custom_slider/);
  assert.doesNotMatch(await read("../public/assets/js/modules/admin/components/adminMasterPricingCard.js"), /Slider Showroom/);
  assert.match(await read("../public/assets/js/modules/seller/pages/billingPage.js"), /limits\.append\(featureLine\("image", sliderPlanLine\(\)\)\);/);
  assert.match(await read("../public/assets/js/modules/public/pages/showroomRegisterPage.js"), /lines\.push\(\["image", sliderPlanLine\(\)\]\);/);
  assert.match(await read("../public/assets/js/modules/seller/components/billingActivePlanCard.js"), /"Batas slider", showroomSliderLimitText\(showroom\)/);
  assert.match(await read("../public/assets/js/modules/admin/components/adminMasterAddonSection.js"), /type === "slider"[\s\S]*semua paket/);
});

test("the Slider page opens the limit popup instead of the form when the limit is used up", async () => {
  const page = await read("../public/assets/js/modules/seller/pages/slidersPage.js");
  assert.match(page, /openCreate: \(\) => \(limitFull\(\) \? showLimitPopup\(\) : openEditor\(null, actions\)\)/);
  assert.match(page, /restore: \(slider\) => \(limitFull\(\)\s*\? showLimitPopup\(\)/);
  assert.match(page, /"Batas slider Anda sudah terpakai"/);
  assert.doesNotMatch(page, /feature\?\.allowed|openLockedPopup|lockedCard/);
});
