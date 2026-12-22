import assert from "node:assert/strict";
import test from "node:test";

// Peta host seperti di produksi, ditambah host Mitra Carlynk (ROLE_HOST_MITRA).
globalThis.window = {
  __PROJECTB_ROLE_HOSTS__: {
    default: "carlynk.id",
    admin: "admin.carlynk.id",
    seller: "showroom.carlynk.id",
    affiliate: "marketing.carlynk.id",
    mitra: "mitra.carlynk.id",
  },
  location: { hostname: "mitra.carlynk.id", protocol: "https:", host: "mitra.carlynk.id" },
};

const { enforceDomainRoute, resolveCrossDomainTarget } = await import("../public/assets/js/core/domainRouteGuard.js");
const { roleLabel } = await import("../public/assets/js/core/roleLabels.js");
const { isMobileFrameRoute } = await import("../public/assets/js/layout/mobileFrame.js");
const { normalizePartnerCode, partnerCodeError, partnerReferralLink } = await import("../public/assets/js/modules/partner/services/partnerReferralCode.js");

const on = (hostname) => ({ locationRef: { protocol: "https:", hostname }, currentHost: hostname });

function visit(hostname, pathname, search = "") {
  const locationRef = {
    hostname, host: hostname, pathname, search, hash: "", protocol: "https:", replaced: null,
    replace(url) { this.replaced = url; },
  };
  return { redirected: enforceDomainRoute({ locationRef }), to: locationRef.replaced };
}

test("the Mitra host opens on the Mitra login", () => {
  assert.deepEqual(visit("mitra.carlynk.id", "/"), { redirected: true, to: "https://mitra.carlynk.id/login/mitra" });
  assert.deepEqual(visit("mitra.carlynk.id", "/login/mitra", "?google=error"), { redirected: false, to: null });
});

test("Mitra pages stay on the Mitra host", () => {
  assert.equal(resolveCrossDomainTarget("/mitra", on("mitra.carlynk.id")), null);
  assert.equal(resolveCrossDomainTarget("/mitra/daftar", on("mitra.carlynk.id")), null);
  assert.equal(resolveCrossDomainTarget("/login/mitra?from=%2Fmitra", on("mitra.carlynk.id")), null);
});

test("other logins on the Mitra host go to the Mitra login", () => {
  assert.deepEqual(visit("mitra.carlynk.id", "/login/seller"), { redirected: true, to: "https://mitra.carlynk.id/login/mitra" });
  assert.deepEqual(visit("mitra.carlynk.id", "/google-login/buyer"), { redirected: true, to: "https://mitra.carlynk.id/login/mitra" });
});

test("other pages on the Mitra host go back to carlynk.id", () => {
  assert.equal(resolveCrossDomainTarget("/daftar-showroom", on("mitra.carlynk.id")), "https://carlynk.id/daftar-showroom");
  assert.equal(resolveCrossDomainTarget("/seller", on("mitra.carlynk.id")), "https://carlynk.id/seller");
});

test("Mitra pages opened elsewhere move to the Mitra host", () => {
  assert.equal(resolveCrossDomainTarget("/mitra", on("carlynk.id")), "https://mitra.carlynk.id/mitra");
  assert.equal(resolveCrossDomainTarget("/login/mitra", on("showroom.carlynk.id")), "https://carlynk.id/login/mitra");
  assert.equal(resolveCrossDomainTarget("/login/mitra", on("carlynk.id")), "https://mitra.carlynk.id/login/mitra");
});

test("the Mitra role has its own name, not Marketing", () => {
  assert.equal(roleLabel("partner"), "Mitra Carlynk");
  assert.equal(roleLabel("affiliate_admin"), "Marketing");
});

test("Mitra pages use the phone column", () => {
  for (const name of ["partner.login", "partner.signup", "partner.home"]) {
    assert.equal(isMobileFrameRoute({ name, shell: "public" }), true, name);
  }
});

test("Mitra code rules match the server", () => {
  assert.equal(normalizePartnerCode("  Andi-01 "), "andi-01");
  for (const good of ["abc", "andi-jualmobil", "a1b", "a".repeat(30)]) {
    assert.equal(partnerCodeError(good), "", good);
  }
  for (const bad of ["", "ab", "-abc", "abc-", "ab--cd", "ab_cd", "ab cd", "a".repeat(31)]) {
    assert.notEqual(partnerCodeError(bad), "", bad);
  }
  assert.equal(partnerReferralLink("Andi-01", { protocol: "https:", host: "carlynk.id" }), "https://carlynk.id/?sub=andi-01");
});
