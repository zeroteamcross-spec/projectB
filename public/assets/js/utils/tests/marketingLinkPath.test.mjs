import assert from "node:assert/strict";
import test from "node:test";
import { showroomPathWithoutMarketing } from "../marketingLinkPath.js";

test("tautan marketing jadi alamat showroom yang sama", () => {
  assert.equal(showroomPathWithoutMarketing("/hakim-mobilindo/uji-mkt-dua"), "/hakim-mobilindo");
  assert.equal(showroomPathWithoutMarketing("/hakim-mobilindo/uji-mkt-dua/"), "/hakim-mobilindo");
  assert.equal(showroomPathWithoutMarketing("/hakim-mobilindo/uji-mkt-dua/cars/29"), "/hakim-mobilindo/cars/29");
  assert.equal(showroomPathWithoutMarketing("/hakim-mobilindo/uji-mkt-dua/transactions/new", "?car_id=29"), "/hakim-mobilindo/transactions/new?car_id=29");
  assert.equal(showroomPathWithoutMarketing("/hakim-mobilindo/uji-mkt-dua", "car_id=29"), "/hakim-mobilindo?car_id=29");
});

test("showroom pemilik marketing menggantikan showroom di URL", () => {
  assert.equal(showroomPathWithoutMarketing("/sinar-jaya-mobilindo/uji-mkt-dua/cars/29", "", "hakim-mobilindo"), "/hakim-mobilindo/cars/29");
  assert.equal(showroomPathWithoutMarketing("/hakim-mobilindo/uji-mkt-dua", "", "  "), "/hakim-mobilindo");
});

test("bukan tautan marketing: tidak dialihkan", () => {
  assert.equal(showroomPathWithoutMarketing("/hakim-mobilindo"), "");
  assert.equal(showroomPathWithoutMarketing("/"), "");
  assert.equal(showroomPathWithoutMarketing("/af/uji-mkt-dua"), "");
  assert.equal(showroomPathWithoutMarketing("/a/uji-mkt-dua/cars/29"), "");
});
