import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const { sliderPreviewShowroom, SLIDER_LIVE_PREVIEW_PATH } = await import("../public/assets/js/modules/seller/services/sliderLivePreviewFrame.js");
const { previewFrameSrc } = await import("../public/assets/js/modules/public/services/carPreviewFrame.js");

test("the phone frame header and Info Showroom card use the owner's showroom like the buyer home", () => {
  assert.deepEqual(
    sliderPreviewShowroom({ id: "5", slug: "toko-jaya", name: " Toko Jaya ", header_logo_url: " /storage/logo.webp ", header_color: "#0f766e", phone_number: "0812", icon_url: "/storage/icon.webp", address: " Jl. Mawar 3 ", city_name: "Kota Surabaya" }),
    { id: 5, slug: "toko-jaya", name: "Toko Jaya", logoUrl: "/storage/logo.webp", headerColor: "#0f766e", iconUrl: "/storage/icon.webp", phone: "0812", address: "Jl. Mawar 3", cityName: "Kota Surabaya" },
  );
  assert.deepEqual(sliderPreviewShowroom({ id: 7 }), { id: 7, slug: "", name: "", logoUrl: "", headerColor: "", iconUrl: "", phone: "", address: "", cityName: "" });
  assert.equal(sliderPreviewShowroom(null), null);
});

test("frame address is the slider live preview page with frame=1", () => {
  assert.equal(previewFrameSrc(SLIDER_LIVE_PREVIEW_PATH), "/seller/sliders/preview/live?frame=1");
});

test("the live preview route is owner-only and draws the real buyer home", async () => {
  const routes = await read("../public/assets/js/modules/seller/routes.js");
  const start = routes.indexOf('name: "seller.slider-live-preview"');
  assert.ok(start > 0, "The live preview route is registered.");
  assert.ok(start < routes.indexOf('name: "seller.sliders"'), "It is registered before the Slider page.");
  const block = routes.slice(start, routes.indexOf("},", routes.indexOf("preload:", start)));
  assert.match(block, /path: SLIDER_LIVE_PREVIEW_PATH/);
  assert.match(block, /role: "seller"/);
  assert.match(block, /ownerOnly: true/);

  const page = await read("../public/assets/js/modules/seller/pages/sliderLivePreviewPage.js");
  assert.match(page, /BuyerMobileHome\(\{/, "The frame shows the same component as /buyer on a phone.");
  assert.match(page, /BuyerMobileFooterNav\(/);
  assert.match(page, /event\.source !== window\.parent/, "Only the form that opened the frame can send data.");

  const editor = await read("../public/assets/js/modules/seller/pages/slidersPage.js");
  assert.match(editor, /rootClassName: SLIDER_PREVIEW_ROOT_CLASS/);
  assert.match(editor, /phonePreview\.mount\(document\.querySelector\("#modal-root"\)\)/);
  assert.match(editor, /closeModal\(\{ notify: false \}\);\s*releaseLivePreview\(\);/, "Saving closes the form and the frame.");
});
