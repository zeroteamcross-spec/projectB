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

function visit(hostname, pathname) {
  const locationRef = {
    hostname,
    host: hostname,
    pathname,
    protocol: "https:",
    replaced: null,
    replace(url) {
      this.replaced = url;
    },
  };
  const redirected = enforceDomainRoute({ locationRef });
  return { redirected, to: locationRef.replaced };
}

test("hasil login Google showroom tetap tampil di host showroom", () => {
  assert.deepEqual(visit("showroom.carlynk.id", "/google-login/complete"), { redirected: false, to: null });
  assert.equal(resolveCrossDomainTarget("/google-login/complete", {
    locationRef: { protocol: "https:", hostname: "showroom.carlynk.id" },
    currentHost: "showroom.carlynk.id",
  }), null);
});

test("halaman login peran lain di host showroom tetap dialihkan seperti sebelumnya", () => {
  assert.deepEqual(visit("showroom.carlynk.id", "/google-login/buyer"), { redirected: true, to: "https://showroom.carlynk.id/google-login/seller" });
  assert.deepEqual(visit("showroom.carlynk.id", "/login/buyer"), { redirected: true, to: "https://showroom.carlynk.id/login/seller" });
  assert.deepEqual(visit("showroom.carlynk.id", "/google-login/seller"), { redirected: false, to: null });
  assert.deepEqual(visit("showroom.carlynk.id", "/login/seller"), { redirected: false, to: null });
});

test("host peran lain tidak ikut melayani halaman hasil Google", () => {
  assert.deepEqual(visit("admin.carlynk.id", "/google-login/complete"), { redirected: true, to: "https://admin.carlynk.id/google-login/admin" });
  assert.deepEqual(visit("carlynk.id", "/google-login/complete"), { redirected: false, to: null });
});
