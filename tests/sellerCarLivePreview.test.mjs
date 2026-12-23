import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

// Modul ini membuat elemen halaman hanya saat dipanggil, jadi fungsi
// hitungnya bisa diuji tanpa browser.
const { bodyTypeFor, sellerCarPreviewCar } = await import("../public/assets/js/modules/seller/components/sellerCarLivePreview.js");
const { previewFrameSrc, LIVE_PREVIEW_PATH } = await import("../public/assets/js/modules/public/services/carPreviewFrame.js");

const brands = [
  { name: "TOYOTA", models: [{ name: "Avanza", body_type: "mpv" }, { name: "Fortuner", body_type: "SUV " }, { name: "Agya", body_type: "" }] },
  { name: "Honda", models: [{ name: "Brio", body_type: "citycar" }, { name: "Jazz", body_type: "bukan-jenis" }] },
];

test("body type follows Master Merek like the server: case and spaces ignored, unknown is lainnya", () => {
  assert.equal(bodyTypeFor(brands, "toyota", " avanza "), "mpv");
  assert.equal(bodyTypeFor(brands, "TOYOTA", "Fortuner"), "suv");
  assert.equal(bodyTypeFor(brands, "HONDA", "brio"), "citycar");
  assert.equal(bodyTypeFor(brands, "TOYOTA", "Agya"), "lainnya", "A model without a type counts as lainnya.");
  assert.equal(bodyTypeFor(brands, "Honda", "Jazz"), "lainnya", "An unknown type counts as lainnya.");
  assert.equal(bodyTypeFor(brands, "Suzuki", "Ertiga"), "lainnya");
  assert.equal(bodyTypeFor([], "TOYOTA", "Avanza"), "lainnya");
  assert.equal(bodyTypeFor(null, "", ""), "lainnya");
});

test("with duplicate names the last Master Merek entry wins, as on the server", () => {
  const duplicated = [...brands, { name: "toyota", models: [{ name: "AVANZA", body_type: "hatchback" }] }];
  assert.equal(bodyTypeFor(duplicated, "Toyota", "Avanza"), "hatchback");
});

test("preview car is the saved car overlaid with what is typed in the form", () => {
  const base = { id: 7, showroom_id: 5, brand_name: "TOYOTA", model_name: "Avanza", price_cash: 185000000, mileage_km: 65000, listing_status: "published" };
  const draft = { brand_name: "TOYOTA", model_name: "Fortuner", price_cash: 455000000, mileage_km: null };
  const car = sellerCarPreviewCar({ base, draft, brandOptions: brands });
  assert.equal(car.id, 7);
  assert.equal(car.showroom_id, 5);
  assert.equal(car.model_name, "Fortuner");
  assert.equal(car.price_cash, 455000000);
  assert.equal(car.mileage_km, null, "A field emptied in the form is empty in the preview too.");
  assert.equal(car.body_type, "suv", "The type follows the model chosen in the form.");
  assert.equal(base.model_name, "Avanza", "The saved car itself is not changed.");
  assert.equal(sellerCarPreviewCar({ base, brandOptions: brands }).body_type, "mpv");
});

test("frame address keeps the page query and adds frame=1", () => {
  assert.equal(previewFrameSrc("/seller/cars/7/preview", { status: "archived" }), "/seller/cars/7/preview?status=archived&frame=1");
  assert.equal(previewFrameSrc("/seller/cars/7/preview", { frame: "1", empty: "" }), "/seller/cars/7/preview?frame=1");
  assert.equal(previewFrameSrc(LIVE_PREVIEW_PATH), "/seller/cars/preview/live?frame=1");
});

test("seller preview uses the buyer phone component, and the form gets the live preview", async () => {
  const routes = await read("../public/assets/js/modules/seller/routes.js");
  assert.match(routes, /PublicCarDetailPage\(\{ preview: true, mobileBuyerLayout: true \}\)/);
  assert.ok(routes.indexOf('name: "seller.car-live-preview"') < routes.indexOf('name: "seller.car-preview"'), "The live preview route is registered first.");

  const detail = await read("../public/assets/js/modules/public/pages/carDetailPage.js");
  assert.match(detail, /if \(preview && mobileBuyerLayout\) \{[\s\S]*?PublicMobileCarDetail\(\{[\s\S]*?onBook: previewOnlyNotice,[\s\S]*?onInfo: previewOnlyNotice,/);
  assert.match(detail, /renderPhoneFramePreview\(root, context, \{ car, images \}, backgroundVideoLayer, previewBasePath, previewPanel\)/);

  const live = await read("../public/assets/js/modules/seller/pages/carLivePreviewPage.js");
  assert.match(live, /event\.origin !== window\.location\.origin \|\| event\.source !== window\.parent/, "Only the seller page itself may send preview data.");
  assert.match(live, /onBook: previewOnlyNotice,\s*onInfo: previewOnlyNotice,/, "Booking and Informasi only show the preview note.");

  const cars = await read("../public/assets/js/modules/seller/pages/carsPage.js");
  assert.match(cars, /function setFormState\(form\) \{\s*livePreview\?\.update\(form\);/, "Every change in the form reaches the preview.");
  assert.match(cars, /function closeCarFormModal\(\) \{\s*livePreview\?\.destroy\(\);/, "Closing the form removes the preview.");
});

test("admin preview uses the same buyer phone frame, with its own panel and showroom color", async () => {
  const routes = await read("../public/assets/js/modules/admin/routes.js");
  assert.match(routes, /previewBasePath: "\/admin\/cars",\s*mobileBuyerLayout: true,\s*previewPanel: AdminCarPreviewPanel,\s*previewColor: \(car\) => loadShowroomColorBySlug\(car\?\.showroom_slug\),/);

  const detail = await read("../public/assets/js/modules/public/pages/carDetailPage.js");
  assert.match(detail, /if \(previewPanel\) \{\s*info\.append\(previewPanel\(\{ car, images, context \}\)\);\s*\} else \{\s*info\.append\(backButton\(context, true, previewBasePath\), card\);/, "Seller keeps its own note; admin gets its panel.");

  const frame = await read("../public/assets/js/modules/public/services/carPreviewFrame.js");
  assert.match(frame, /export async function loadShowroomColorBySlug\(slug[\s\S]*?validateSlug\(slug\)\)\?\.header_color \?\? null/);
});
