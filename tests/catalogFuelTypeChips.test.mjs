import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { CAR_FUEL_TYPES, carFuelTypeLabel, normalizeCarFuelType } from "../public/assets/js/core/carFuelTypes.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("catalog quick chips are the four fuel types, labelled as the owner asked", () => {
  assert.deepEqual(CAR_FUEL_TYPES.map((type) => type.label), ["Bensin", "Diesel", "EV", "Hybrid"]);
  assert.equal(carFuelTypeLabel("solar"), "Diesel");
  assert.equal(carFuelTypeLabel("listrik"), "EV");
  assert.equal(normalizeCarFuelType(" Hybrid "), "hybrid");
  assert.equal(normalizeCarFuelType("lainnya"), "");
});

test("chip values are the values the car form saves and the API accepts", async () => {
  const payloadRules = await read("../app/Modules/Cars/Requests/CarPayloadRules.php");
  const listRules = await read("../app/Modules/Cars/Requests/ListCarsRequest.php");
  const saved = /'fuel_type' => \$required \. '\|string\|in:([a-z,]+)'/.exec(payloadRules)?.[1].split(",").sort();
  const listed = /'fuel_type' => 'nullable\|string\|in:([a-z,]+)'/.exec(listRules)?.[1].split(",").sort();
  const chips = CAR_FUEL_TYPES.map((type) => type.value).sort();
  assert.deepEqual(chips, saved);
  assert.deepEqual(chips, listed);
});

test("the mobile catalog shows fuel chips instead of body-type chips", async () => {
  const component = await read("../public/assets/js/modules/public/components/publicMobileCatalog.js");
  const page = await read("../public/assets/js/modules/public/pages/catalogPage.js");
  const manifest = await read("../public/assets/js/modules/public/manifest.js");
  const state = await read("../public/assets/js/modules/public/state/publicCatalogState.js");

  assert.doesNotMatch(component, /carBodyTypes\.js|pubm_body_type/);
  assert.match(component, /row\.id = "pubm_fuel_type_row"/);
  assert.match(component, /\.\.\.CAR_FUEL_TYPES,/);
  assert.doesNotMatch(page, /body_type|bodyTypes|CAR_BODY_TYPE_OTHER/);
  assert.match(page, /fuelType: \(value\) => publicCatalogState\.setFilters\(\{ \.\.\.filters, fuel_type:/);
  assert.match(page, /String\(car\.fuel_type \?\? ""\)\.trim\(\)\.toLowerCase\(\) !== fuelType/);
  assert.match(manifest, /fuel_type: "",/);
  assert.match(state, /fuel_type: "",/);
});

test("the Produk page describes the fuel chips", async () => {
  const content = await read("../public/assets/js/modules/public/pages/carlynkProduk/content.js");
  const previews = await read("../public/assets/js/modules/public/pages/carlynkProduk/previews.js");
  assert.match(content, /saring cepat\*\* per bahan bakar \(Bensin, Diesel, EV, Hybrid\)/);
  assert.match(previews, /<span class="pv-chip">Bensin<\/span><span class="pv-chip">Diesel<\/span><span class="pv-chip">EV<\/span><span class="pv-chip">Hybrid<\/span>/);
  assert.doesNotMatch(previews, /pv-chip">SUV/);
});
