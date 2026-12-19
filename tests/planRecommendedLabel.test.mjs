import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { MAX_RECOMMENDED_LABEL_LENGTH, normalizeRecommendedLabel, recommendedLabel } from "../public/assets/js/utils/planRecommendedLabel.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("recommended label falls back to each page's own default when empty", () => {
  assert.equal(recommendedLabel({ recommended_label: "" }, "Rekomendasi"), "Rekomendasi");
  assert.equal(recommendedLabel({}, "Paling diminati"), "Paling diminati");
  assert.equal(recommendedLabel({ recommended_label: "   " }, "Paling diminati"), "Paling diminati");
  assert.equal(recommendedLabel({ recommended_label: "  Paling  laris " }, "Rekomendasi"), "Paling laris");
});

test("recommended label is capped by letters, not bytes", () => {
  const long = "Á".repeat(MAX_RECOMMENDED_LABEL_LENGTH + 5);
  assert.equal(Array.from(normalizeRecommendedLabel(long)).length, MAX_RECOMMENDED_LABEL_LENGTH);
  assert.equal(normalizeRecommendedLabel(null), "");
});

test("every recommended badge reads the Master Harga label", async () => {
  const places = [
    ["../public/assets/js/modules/admin/components/adminMasterPricingCard.js", /recommendedLabel\(plan, "Rekomendasi"\)/],
    ["../public/assets/js/modules/seller/pages/billingPage.js", /recommendedLabel\(plan, "Rekomendasi"\)/],
    ["../public/assets/js/modules/public/pages/carlynkLanding/pricingCard.js", /teks\(recommendedLabel\(plan, "Paling diminati"\)\)/],
  ];
  for (const [path, pattern] of places) {
    assert.match(await read(path), pattern, path);
  }
  const register = await read("../public/assets/js/modules/public/pages/showroomRegisterPage.js");
  assert.equal((register.match(/recommendedLabel\(plan, "Paling diminati"\)/g) ?? []).length, 3);
  assert.doesNotMatch(register, /textContent = "Paling diminati"/);

  const form = await read("../public/assets/js/modules/admin/components/adminMasterPricingForm.js");
  assert.match(form, /"recommended_label",\s*"Teks label rekomendasi",[\s\S]*?"rekomendasi",/);
  assert.match(form, /recommended_label: normalizeRecommendedLabel\(formData\.get\("recommended_label"\)\)/);
});
