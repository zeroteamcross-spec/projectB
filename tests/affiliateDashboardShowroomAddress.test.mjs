import assert from "node:assert/strict";
import test from "node:test";

import { showroomAddress } from "../public/assets/js/modules/affiliate/components/affiliateDashboardSections.js";

test("kotak Alamat Showroom Anda menggabungkan alamat dan kota tanpa mengulang kota", () => {
  assert.equal(showroomAddress({ address: "Sidoarjo", city_name: "Kabupaten Sidoarjo" }), "Sidoarjo, Kabupaten Sidoarjo");
  assert.equal(showroomAddress({ address: "Jl. Raya 12, Kabupaten Sidoarjo", city_name: "kabupaten sidoarjo" }), "Jl. Raya 12, Kabupaten Sidoarjo");
  assert.equal(showroomAddress({ address: " Jl. Mawar 3 ", city_name: "" }), "Jl. Mawar 3");
  assert.equal(showroomAddress({ address: "", city_name: "Kota Surabaya" }), "Kota Surabaya");
  assert.equal(showroomAddress({}), "");
  assert.equal(showroomAddress(null), "");
});
