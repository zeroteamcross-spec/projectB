import assert from "node:assert/strict";
import test from "node:test";

globalThis.window = { location: { hostname: "carlynk.id", protocol: "https:", host: "carlynk.id", search: "", href: "https://carlynk.id/" } };

const { capturePartnerReferral, partnerCodeFromSearch, storedPartnerCode } = await import("../public/assets/js/modules/partner/services/partnerReferralStore.js");

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function visit(search, { local, session, reply = "ok", at = 1_000_000 } = {}) {
  const sent = [];
  const recordClick = async (payload) => {
    sent.push(payload);
    if (reply === "ok") return { success: true };
    throw Object.assign(new Error("gagal"), { status: reply });
  };
  const locationRef = { search, href: `https://carlynk.id/${search}` };
  return capturePartnerReferral({ locationRef, local, session, recordClick, now: () => at }).then((code) => ({ code, sent }));
}

test("a Mitra link stores its code with no expiry and counts a click", async () => {
  const local = memoryStorage();
  const session = memoryStorage();
  const { code, sent } = await visit("?sub=Andi-JualMobil", { local, session });
  assert.equal(code, "andi-jualmobil");
  assert.deepEqual(sent, [{ referral_code: "andi-jualmobil", landing_url: "https://carlynk.id/?sub=Andi-JualMobil" }]);
  assert.equal(storedPartnerCode(local), "andi-jualmobil");
  assert.equal(JSON.parse(local.getItem("carlynk:partner-referral")).expires_at, undefined);
});

test("the last opened Mitra link wins", async () => {
  const local = memoryStorage();
  const session = memoryStorage();
  await visit("?sub=andi", { local, session });
  await visit("?sub=budi", { local, session });
  assert.equal(storedPartnerCode(local), "budi");
  // Membuka link Andi lagi menjadikannya yang terakhir.
  await visit("?sub=andi", { local, session, at: 1_000_000 + 60_000 });
  assert.equal(storedPartnerCode(local), "andi");
});

test("an unknown or inactive Mitra code keeps the previous link", async () => {
  const local = memoryStorage();
  const session = memoryStorage();
  await visit("?sub=andi", { local, session });
  const { code } = await visit("?sub=mitra-lama", { local, session, reply: 404 });
  assert.equal(code, "");
  assert.equal(storedPartnerCode(local), "andi");
});

test("a network problem still keeps the code; the server checks it at sign-up", async () => {
  const local = memoryStorage();
  for (const reply of [0, 429, 500]) {
    await visit("?sub=andi", { local, session: memoryStorage(), reply });
    assert.equal(storedPartnerCode(local), "andi", String(reply));
    local.removeItem("carlynk:partner-referral");
  }
});

test("reloading the same link within 5 minutes is not counted again", async () => {
  const local = memoryStorage();
  const session = memoryStorage();
  const first = await visit("?sub=andi", { local, session, at: 1_000_000 });
  const reload = await visit("?sub=andi", { local, session, at: 1_000_000 + 4 * 60_000 });
  const later = await visit("?sub=andi", { local, session, at: 1_000_000 + 6 * 60_000 });
  assert.equal(first.sent.length, 1);
  assert.equal(reload.sent.length, 0);
  assert.equal(reload.code, "andi");
  assert.equal(later.sent.length, 1);
});

test("pages without a valid ?sub= change nothing", async () => {
  const local = memoryStorage();
  const session = memoryStorage();
  await visit("?sub=andi", { local, session });
  for (const search of ["", "?paket=Basic", "?sub=", "?sub=ab", "?sub=--x--", "?sub=a_b"]) {
    const { code, sent } = await visit(search, { local, session, at: 9_000_000 });
    assert.equal(code, "", search);
    assert.equal(sent.length, 0, search);
  }
  assert.equal(storedPartnerCode(local), "andi");
});

test("broken storage never breaks the page", async () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const { code } = await visit("?sub=andi", { local: broken, session: broken });
  assert.equal(code, "andi");
  assert.equal(storedPartnerCode(broken), "");
  assert.equal(storedPartnerCode(memoryStorage()), "");
  const tampered = memoryStorage();
  tampered.setItem("carlynk:partner-referral", "{\"code\":\"--x--\"}");
  assert.equal(storedPartnerCode(tampered), "");
});

test("the code is read from the address", () => {
  assert.equal(partnerCodeFromSearch("?sub=Andi-01&paket=Pro"), "andi-01");
  assert.equal(partnerCodeFromSearch("?paket=Pro"), "");
});
