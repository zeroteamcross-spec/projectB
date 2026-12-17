import test from "node:test";
import assert from "node:assert/strict";
import { isIncompleteSellerSession, sellerRegistrationComplete } from "../public/assets/js/utils/sellerRegistration.js";
import { createRoleGuard } from "../public/assets/js/core/roleGuard.js";

test("registration is complete only when the server says so, falling back to approval", () => {
  assert.equal(sellerRegistrationComplete(null), false);
  assert.equal(sellerRegistrationComplete({ is_approved: true, registration_complete: false }), false, "approved but never paid");
  assert.equal(sellerRegistrationComplete({ is_approved: true, registration_complete: true }), true);
  assert.equal(sellerRegistrationComplete({ is_approved: true }), true, "old payload without the flag");
  assert.equal(sellerRegistrationComplete({ is_approved: false }), false);
  assert.equal(isIncompleteSellerSession({ isAuthenticated: true, role: "buyer", user: { is_approved: false } }), false);
  assert.equal(isIncompleteSellerSession({ isAuthenticated: false, role: "seller", user: null }), false);
});

function guardFor(user) {
  return createRoleGuard({ auth: { isAuthenticated: () => true, user: () => user, role: () => "seller" } });
}

test("an unfinished showroom owner is sent to Daftar Showroom from every page", () => {
  const guard = guardFor({ id: 1, role: "seller", is_approved: true, registration_complete: false });
  for (const path of ["/seller", "/seller/billing", "/google-login/complete", "/"]) {
    const result = guard({ route: { name: "x", role: "seller", authRequired: true }, location: { path } });
    assert.equal(result.type, "redirect", path);
    assert.equal(result.path, "/daftar-showroom", path);
  }
  const onRegister = guard({ route: { name: "register", role: "public" }, location: { path: "/daftar-showroom" } });
  assert.notEqual(onRegister.path, "/daftar-showroom");
});

test("a finished showroom owner reaches the dashboard", () => {
  const guard = guardFor({ id: 2, role: "seller", is_approved: true, registration_complete: true });
  const result = guard({ route: { name: "seller.dashboard", role: "seller", authRequired: true }, location: { path: "/seller" } });
  assert.notEqual(result.path, "/daftar-showroom");
});
