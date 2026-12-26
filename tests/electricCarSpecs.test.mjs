import assert from "node:assert/strict";
import test from "node:test";
import { decimalRawValue, decimalText } from "../public/assets/js/ui/primitives/numericInput.js";
import { batteryCapacityText, electricRangeText, engineCapacityText, isElectricCar } from "../public/assets/js/utils/electricCarSpecs.js";

test("kapasitas baterai diketik berkoma dan disimpan sebagai angka bertitik", () => {
  for (const [typed, shown, saved] of [
    ["50,8", "50,8", "50.8"],
    ["50.8", "50,8", "50.8"],
    ["77,45", "77,4", "77.4"],
    ["050,80", "50,8", "50.8"],
    [",5", "0,5", "0.5"],
    ["60,", "60,", "60"],
    ["99999", "9999", "9999"],
    ["abc", "", ""],
    ["", "", ""],
  ]) {
    assert.equal(decimalText(typed), shown, typed);
    assert.equal(decimalRawValue(shown), saved, typed);
  }
  assert.equal(decimalText(String(50.8)), "50,8", "A stored 50.8 shows as 50,8.");
});

test("mobil listrik ditulis dengan baterai dan jarak sekali isi daya, mobil lain dengan cc", () => {
  assert.equal(isElectricCar({ fuel_type: "listrik" }), true);
  assert.equal(isElectricCar({ fuel_type: "Listrik" }), true);
  for (const fuel of ["bensin", "solar", "hybrid", null, undefined]) {
    assert.equal(isElectricCar({ fuel_type: fuel }), false, String(fuel));
  }
  assert.equal(isElectricCar(null), false);

  assert.equal(batteryCapacityText({ battery_capacity_kwh: 50.8 }), "50,8 kWh");
  assert.equal(batteryCapacityText({ battery_capacity_kwh: "60" }), "60 kWh");
  assert.equal(batteryCapacityText({ battery_capacity_kwh: 1234.5 }), "1.234,5 kWh");
  assert.equal(batteryCapacityText({ battery_capacity_kwh: null }), "");
  assert.equal(electricRangeText({ electric_range_km: 1200 }), "1.200 km");
  assert.equal(electricRangeText({ electric_range_km: 0 }), "");
  assert.equal(engineCapacityText({ engine_capacity_cc: 1500 }), "1.500 cc");
  assert.equal(engineCapacityText({}), "");
});
