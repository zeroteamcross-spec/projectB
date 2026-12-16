import assert from "node:assert/strict";
import test from "node:test";

// Peta host seperti di produksi (window.__PROJECTB_ROLE_HOSTS__).
globalThis.window = {
  __PROJECTB_ROLE_HOSTS__: {
    default: "carlynk.id",
    admin: "admin.carlynk.id",
    seller: "showroom.carlynk.id",
    affiliate: "marketing.carlynk.id",
  },
  location: { hostname: "showroom.carlynk.id" },
};

const { enforceDomainRoute, resolveCrossDomainTarget } = await import("../public/assets/js/core/domainRouteGuard.js");

const on = (hostname) => ({ locationRef: { protocol: "https:", hostname }, currentHost: hostname });

function visit(hostname, pathname, search = "") {
  const locationRef = {
    hostname, host: hostname, pathname, search, hash: "", protocol: "https:", replaced: null,
    replace(url) { this.replaced = url; },
  };
  return { redirected: enforceDomainRoute({ locationRef }), to: locationRef.replaced };
}

test("the showroom login with ?from= stays on the showroom host", () => {
  assert.equal(resolveCrossDomainTarget("/login/seller?from=%2Fseller%2Fcars", on("showroom.carlynk.id")), null);
  assert.equal(resolveCrossDomainTarget("/seller?tab=1", on("showroom.carlynk.id")), null);
  assert.equal(resolveCrossDomainTarget("/seller/cars?mode=create", on("showroom.carlynk.id")), null);
});

test("moving to another host keeps the query", () => {
  assert.equal(resolveCrossDomainTarget("/login/seller?from=%2Fseller%2Fcars", on("carlynk.id")), "https://showroom.carlynk.id/login/seller?from=%2Fseller%2Fcars");
  assert.deepEqual(visit("carlynk.id", "/login/seller", "?from=%2Fseller%2Fcars"), { redirected: true, to: "https://showroom.carlynk.id/login/seller?from=%2Fseller%2Fcars" });
  assert.equal(resolveCrossDomainTarget("/daftar-showroom?paket=Basic", on("showroom.carlynk.id")), "https://carlynk.id/daftar-showroom?paket=Basic");
});

test("paths without a query behave as before", () => {
  assert.equal(resolveCrossDomainTarget("/login/seller", on("carlynk.id")), "https://showroom.carlynk.id/login/seller");
  assert.equal(resolveCrossDomainTarget("/admin", on("showroom.carlynk.id")), "https://carlynk.id/admin");
  assert.deepEqual(visit("showroom.carlynk.id", "/login/seller"), { redirected: false, to: null });
});
