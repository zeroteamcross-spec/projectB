import assert from "node:assert/strict";
import test from "node:test";

// Peta host seperti di produksi (window.__PROJECTB_ROLE_HOSTS__).
const hosts = {
  default: "carlynk.id",
  admin: "admin.carlynk.id",
  seller: "showroom.carlynk.id",
  affiliate: "marketing.carlynk.id",
};
globalThis.window = { __PROJECTB_ROLE_HOSTS__: hosts, location: { hostname: "showroom.carlynk.id" } };
globalThis.window.parent = globalThis.window;

const { enforceDomainRoute, resolveCrossDomainTarget } = await import("../public/assets/js/core/domainRouteGuard.js");
const { BUYER_PREVIEW_FRAME_NAME } = await import("../public/assets/js/core/buyerPreviewFrame.js");

const on = (hostname, inBuyerPreview) => ({ locationRef: { protocol: "https:", hostname }, currentHost: hostname, inBuyerPreview });

function asFrame(run) {
  const previous = { parent: window.parent, name: window.name };
  window.parent = {};
  window.name = BUYER_PREVIEW_FRAME_NAME;
  try {
    return run();
  } finally {
    window.parent = previous.parent;
    window.name = previous.name;
  }
}

function visit(hostname, pathname) {
  const locationRef = {
    hostname, host: hostname, pathname, search: "", hash: "", protocol: "https:", replaced: null,
    replace(url) { this.replaced = url; },
  };
  return { redirected: enforceDomainRoute({ locationRef }), to: locationRef.replaced };
}

test("inside the buyer preview, showroom pages stay on the showroom host", () => {
  assert.equal(resolveCrossDomainTarget("/toko-jaya", on("showroom.carlynk.id", true)), null);
  assert.equal(resolveCrossDomainTarget("/toko-jaya/cars/12", on("showroom.carlynk.id", true)), null);
  assert.equal(resolveCrossDomainTarget("/toko-jaya?q=avanza", on("showroom.carlynk.id", true)), null);
});

// Seperti di luar bingkai: halaman peran lain dikirim ke host utama, yang lalu meneruskannya ke host perannya.
test("inside the buyer preview, role pages are still guarded", () => {
  assert.equal(resolveCrossDomainTarget("/admin/users", on("showroom.carlynk.id", true)), "https://carlynk.id/admin/users");
  assert.equal(resolveCrossDomainTarget("/buyer/transactions", on("showroom.carlynk.id", true)), "https://carlynk.id/buyer/transactions");
  assert.equal(resolveCrossDomainTarget("/affiliate", on("showroom.carlynk.id", true)), "https://carlynk.id/affiliate");
  assert.equal(resolveCrossDomainTarget("/seller/cars", on("showroom.carlynk.id", true)), null);
});

test("outside the buyer preview, showroom pages still go to the main host", () => {
  assert.equal(resolveCrossDomainTarget("/toko-jaya", on("showroom.carlynk.id", false)), "https://carlynk.id/toko-jaya");
  assert.equal(resolveCrossDomainTarget("/toko-jaya/cars/12", on("showroom.carlynk.id", false)), "https://carlynk.id/toko-jaya/cars/12");
  assert.equal(resolveCrossDomainTarget("/toko-jaya", on("admin.carlynk.id", true)), "https://carlynk.id/toko-jaya");
  assert.equal(resolveCrossDomainTarget("/toko-jaya", on("marketing.carlynk.id", true)), "https://carlynk.id/toko-jaya");
});

test("the frame is recognised by its name when the page first loads", () => {
  assert.deepEqual(visit("showroom.carlynk.id", "/toko-jaya"), { redirected: true, to: "https://carlynk.id/toko-jaya" });
  asFrame(() => {
    assert.deepEqual(visit("showroom.carlynk.id", "/toko-jaya"), { redirected: false, to: null });
    assert.deepEqual(visit("showroom.carlynk.id", "/toko-jaya/cars/12"), { redirected: false, to: null });
    assert.deepEqual(visit("showroom.carlynk.id", "/admin"), { redirected: true, to: "https://carlynk.id/admin" });
  });
});
