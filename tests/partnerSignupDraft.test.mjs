import assert from "node:assert/strict";
import test from "node:test";

const {
  PARTNER_SIGNUP_DRAFT_KEY,
  PARTNER_SIGNUP_DRAFT_MAX_AGE_MS,
  forgetPartnerSignupDraft,
  readPartnerSignupDraft,
  savePartnerSignupDraft,
} = await import("../public/assets/js/modules/partner/services/partnerSignupDraft.js");

function memoryStorage() {
  const data = new Map();
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

const values = {
  full_name: "Andi Mitra",
  phone_number: "081234567890",
  city_name: "Kota Depok",
  referral_code: "andi-jualmobil",
};

test("the form comes back for the same Google email, any letter case", () => {
  const storage = memoryStorage();
  savePartnerSignupDraft("Andi@Example.com", values, { storage, now: () => 1000 });
  assert.deepEqual(readPartnerSignupDraft("andi@example.com ", { storage, now: () => 2000 }), values);
});

test("another Google account in the same tab gets nothing, and the old form is removed", () => {
  const storage = memoryStorage();
  savePartnerSignupDraft("andi@example.com", values, { storage, now: () => 1000 });
  assert.equal(readPartnerSignupDraft("budi@example.com", { storage, now: () => 2000 }), null);
  assert.equal(storage.getItem(PARTNER_SIGNUP_DRAFT_KEY), null);
});

test("a form older than 24 hours is dropped", () => {
  const storage = memoryStorage();
  savePartnerSignupDraft("andi@example.com", values, { storage, now: () => 1000 });
  assert.equal(readPartnerSignupDraft("andi@example.com", { storage, now: () => 1000 + PARTNER_SIGNUP_DRAFT_MAX_AGE_MS }), null);
  assert.equal(storage.getItem(PARTNER_SIGNUP_DRAFT_KEY), null);
});

test("only the form fields are kept (no bank account), and an empty or broken form gives nothing", () => {
  const storage = memoryStorage();
  savePartnerSignupDraft("andi@example.com", { ...values, bank_type: "bca", bank_account_number: "5550001112", bank_account_name: "Andi", password: "x", note: 5 }, { storage, now: () => 1000 });
  assert.equal(storage.getItem(PARTNER_SIGNUP_DRAFT_KEY).includes("5550001112"), false, "the bank account is never stored");
  assert.deepEqual(Object.keys(readPartnerSignupDraft("andi@example.com", { storage, now: () => 1000 })), Object.keys(values));
  savePartnerSignupDraft("andi@example.com", { phone_number: "", referral_code: "" }, { storage, now: () => 1000 });
  assert.equal(readPartnerSignupDraft("andi@example.com", { storage, now: () => 1000 }), null);
  storage.setItem(PARTNER_SIGNUP_DRAFT_KEY, "{rusak");
  assert.equal(readPartnerSignupDraft("andi@example.com", { storage, now: () => 1000 }), null);
});

test("nothing is saved without an email, and forgetting clears the form", () => {
  const storage = memoryStorage();
  savePartnerSignupDraft("", values, { storage, now: () => 1000 });
  assert.equal(storage.data.size, 0);
  savePartnerSignupDraft("andi@example.com", values, { storage, now: () => 1000 });
  forgetPartnerSignupDraft({ storage });
  assert.equal(storage.data.size, 0);
});

test("a browser that refuses storage does not break the page", () => {
  const broken = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); }, removeItem() { throw new Error("no"); } };
  assert.doesNotThrow(() => savePartnerSignupDraft("andi@example.com", values, { storage: broken }));
  assert.equal(readPartnerSignupDraft("andi@example.com", { storage: broken }), null);
  assert.doesNotThrow(() => forgetPartnerSignupDraft({ storage: broken }));
});
