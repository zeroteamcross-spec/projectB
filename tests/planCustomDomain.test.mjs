import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { customDomainLine, customDomainText, planAllowsCustomDomain } from "../public/assets/js/utils/planCustomDomain.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("plans saved before Domain Custom existed include it", () => {
  assert.equal(planAllowsCustomDomain({ name: "Basic" }), true);
  assert.equal(planAllowsCustomDomain({ allows_custom_domain: true }), true);
  assert.equal(planAllowsCustomDomain({ allows_custom_domain: false }), false);
  assert.equal(customDomainLine({}), "Bisa pakai domain sendiri");
  assert.equal(customDomainLine({ allows_custom_domain: false }), "Tidak termasuk domain sendiri");
  assert.equal(customDomainText(undefined), "Termasuk");
  assert.equal(customDomainText(false), "Tidak termasuk");
});

test("Master Harga saves the Domain Custom tick and the cards show it", async () => {
  const form = await read("../public/assets/js/modules/admin/components/adminMasterPricingForm.js");
  assert.match(form, /input\.name = "allows_custom_domain";/);
  assert.match(form, /"Termasuk Domain Custom"/);
  assert.match(form, /allows_custom_domain: formData\.get\("allows_custom_domain"\) === "on"/);

  const service = await read("../public/assets/js/modules/admin/services/adminMasterService.js");
  assert.match(service, /allows_custom_domain: planAllowsCustomDomain\(plan\)/);

  assert.match(await read("../public/assets/js/modules/admin/components/adminMasterPricingCard.js"), /limitBox\("globe", "Domain Custom"/);
  assert.match(await read("../public/assets/js/modules/public/pages/showroomRegisterPage.js"), /lines\.push\(\["globe", customDomainLine\(plan\)\]\)/);
  assert.match(await read("../public/assets/js/modules/seller/pages/billingPage.js"), /featureLine\("globe", customDomainLine\(plan\)/);
});

test("the showroom page locks Domain Custom when the plan has no such feature", async () => {
  const page = await read("../public/assets/js/modules/seller/pages/showroomPage.js");
  assert.match(page, /if \(showroom\.custom_domain_allowed === false\) \{\s*return lockedCustomDomainCard\(showroom, runtime, router\);/);
  const locked = page.slice(page.indexOf("function lockedCustomDomainCard"), page.indexOf("async function saveCustomDomain"));
  assert.match(locked, /Tidak termasuk paket/);
  assert.match(locked, /router\?\.navigate\("\/seller\/billing"\)/);
  assert.doesNotMatch(locked, /Daftarkan Domain|Cek DNS|Cek Ketersediaan/);

  const panel = await read("../public/assets/js/modules/admin/components/adminUserDetailPanel.js");
  assert.match(panel, /custom_domain_status === "verified" && user\.showroom\.custom_domain_allowed !== false/);
});
