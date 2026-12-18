import assert from "node:assert/strict";
import test from "node:test";
import { registrationSlugLocked, registrationSlugRecheck } from "../public/assets/js/utils/registrationSlugRecheck.js";

test("an expired payment asks the registrant to check the address again", () => {
  assert.deepEqual(registrationSlugRecheck({ slug: "jaya", slug_released: false }, "expired"), {
    show: true,
    released: false,
    slug: "jaya",
    savedSlug: "jaya",
  });
});

test("no address check while the payment can still be paid or none was made", () => {
  for (const state of ["waiting", "confirming", "paid", "none"]) {
    assert.equal(registrationSlugRecheck({ slug: "jaya" }, state).show, false, state);
  }
  assert.equal(registrationSlugRecheck(null, "expired").show, false);
});

test("a released address is shown with the address the registrant chose", () => {
  const recheck = registrationSlugRecheck({ slug: "jaya--100", slug_released: true, released_slug: "jaya" }, "none");
  assert.equal(recheck.show, true, "Shown even after the payment state changed.");
  assert.equal(recheck.released, true);
  assert.equal(recheck.slug, "jaya");
  assert.equal(recheck.savedSlug, "jaya--100");
});

test("paying stays locked until the address is settled", () => {
  const ok = { ok: true };
  assert.equal(registrationSlugLocked({ released: false, savedSlug: "jaya", value: "jaya", outcome: ok }), false);
  assert.equal(registrationSlugLocked({ released: false, savedSlug: "jaya", value: "jaya", outcome: null }), false, "Not locked while the first check runs.");
  assert.equal(registrationSlugLocked({ released: false, savedSlug: "jaya", value: "jaya", outcome: { ok: false } }), true, "Taken in the meantime.");
  assert.equal(registrationSlugLocked({ released: false, savedSlug: "jaya", value: "jaya-baru", outcome: ok }), true, "A typed address must be saved first.");
  assert.equal(registrationSlugLocked({ released: true, savedSlug: "jaya--100", value: "jaya", outcome: ok }), true);
});
