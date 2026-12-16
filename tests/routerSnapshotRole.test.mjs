import test from "node:test";
import assert from "node:assert/strict";
import { snapshotRoleForRoute } from "../public/assets/js/core/router.js";

const storeWith = (role) => ({ get: (key, fallback) => (key === "auth.role" ? role : fallback) });

test("a route shared by owner and staff loads the snapshot of the signed-in role", () => {
  assert.equal(snapshotRoleForRoute(["seller", "seller_staff"], storeWith("seller")), "seller");
  assert.equal(snapshotRoleForRoute(["seller", "seller_staff"], storeWith("seller_staff")), "seller_staff");
});

test("a shared route falls back to its first role when the signed-in role is not listed", () => {
  assert.equal(snapshotRoleForRoute(["seller", "seller_staff"], storeWith("buyer")), "seller");
  assert.equal(snapshotRoleForRoute(["seller", "seller_staff"], null), "seller");
});

test("single-role and role-less routes behave as before", () => {
  assert.equal(snapshotRoleForRoute("admin", storeWith("seller")), "admin");
  assert.equal(snapshotRoleForRoute(undefined, storeWith("seller")), "public");
});
