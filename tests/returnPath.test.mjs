import assert from "node:assert/strict";
import test from "node:test";
import { returnPathWithin } from "../public/assets/js/utils/returnPath.js";

test("a page inside the account's area is returned", () => {
  assert.equal(returnPathWithin("/seller/cars", ["/seller"]), "/seller/cars");
  assert.equal(returnPathWithin("/seller", ["/seller"]), "/seller");
  assert.equal(returnPathWithin("/seller/affiliates?mode=create", ["/seller"]), "/seller/affiliates?mode=create");
  assert.equal(returnPathWithin("/admin/showrooms", ["/super-admin", "/admin"]), "/admin/showrooms");
});

test("other sites and tricks are refused", () => {
  for (const bad of ["https://evil.example/seller", "//evil.example/seller", "/\\evil.example", "/\tevil", "javascript:alert(1)", "seller/cars", "", null, undefined, 42]) {
    assert.equal(returnPathWithin(bad, ["/seller"]), "", String(bad));
  }
});

test("pages outside the area are refused", () => {
  assert.equal(returnPathWithin("/admin", ["/seller"]), "");
  assert.equal(returnPathWithin("/sellerX", ["/seller"]), "");
  assert.equal(returnPathWithin("/seller/../admin", ["/seller"]), "");
  assert.equal(returnPathWithin("/login/seller", ["/seller"]), "");
  assert.equal(returnPathWithin("/anything", ["/"]), "");
});
