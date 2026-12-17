import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { activeAddonQuantity, addonLabel, addonTypeLabel, normalizeAddonOptions, planAllowsAddon } from "../public/assets/js/utils/planAddons.js";
import { subscriptionBillAddons, subscriptionBillTotal, subscriptionVaState } from "../public/assets/js/utils/subscriptionPaymentState.js";
import { paymentRecord } from "../public/assets/js/modules/seller/components/billingAddons.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("add-on options keep 1-20 per option and drop the rest, like AddonCatalog", () => {
  const options = normalizeAddonOptions([
    { id: "m2", type: "marketing", quantity: 2, monthly_price: 30000 },
    { id: "l20", type: "listing", quantity: 20, monthly_price: "100000", status: "inactive" },
    { id: "l5", type: "listing", quantity: 5, monthly_price: 50000 },
    { id: "big", type: "listing", quantity: 21, monthly_price: 1 },
    { id: "zero", type: "listing", quantity: 0, monthly_price: 1 },
    { id: "neg", type: "marketing", quantity: 3, monthly_price: -1 },
    { id: "odd", type: "staff", quantity: 3, monthly_price: 1 },
    { id: "l5", type: "listing", quantity: 6, monthly_price: 1 },
  ]);
  assert.deepEqual(options.map((option) => option.id), ["l5", "l20", "m2"]);
  assert.equal(options[1].monthly_price, 100000);
  assert.equal(options[1].status, "inactive");
  assert.equal(options[0].status, "active");
  assert.deepEqual(normalizeAddonOptions(null), []);
});

test("add-on labels and plan ticks", () => {
  assert.equal(addonLabel("listing", 20), "+20 listing");
  assert.equal(addonLabel("marketing", 2), "+2 marketing");
  assert.equal(addonTypeLabel("listing"), "Add-on Listing");
  assert.equal(addonTypeLabel("marketing"), "Add-on Marketing");
  assert.equal(planAllowsAddon({ allows_listing_addon: true }, "listing"), true);
  assert.equal(planAllowsAddon({ allows_listing_addon: true }, "marketing"), false);
  assert.equal(planAllowsAddon({}, "listing"), false, "Plans saved before add-ons allow none.");
  assert.equal(activeAddonQuantity({ subscription_addons: [{ addon_type: "listing", quantity: 20 }] }, "listing"), 20);
  assert.equal(activeAddonQuantity({ subscription_addons: [] }, "marketing"), 0);
  assert.equal(activeAddonQuantity(null, "listing"), 0);
});

test("the plan bill total includes the add-ons billed with it", () => {
  const showroom = {
    selected_plan_price: 500000,
    subscription_bill: { plan_amount: 500000, addons: [{ addon_type: "listing", amount: 1200000 }], addons_amount: 1200000, total_amount: 1700000 },
  };
  assert.equal(subscriptionBillTotal(showroom), 1700000);
  assert.equal(subscriptionBillAddons(showroom).length, 1);
  assert.equal(subscriptionBillTotal({ selected_plan_price: 500000 }), 500000, "Older data has no bill: plan price only.");
  assert.deepEqual(subscriptionBillAddons({ selected_plan_price: 500000 }), []);
});

test("an add-on payment reads like a plan payment for the VA/QRIS panel", () => {
  const waiting = paymentRecord({
    status: "pending_payment",
    amount: 700000,
    midtrans_order_id: "SUBSCR-ADDON-1-1-AAAA",
    midtrans_expires_at: "2999-01-01 00:00:00",
    midtrans_payment_data: { bank: "bca", va_number: "123", amount: 700000 },
  });
  assert.equal(subscriptionVaState(waiting), "waiting");
  assert.equal(waiting.selected_plan_price, 700000);

  const expired = paymentRecord({ status: "expired", amount: 700000, midtrans_order_id: "X", midtrans_expires_at: "2000-01-01 00:00:00" });
  assert.equal(subscriptionVaState(expired), "expired");

  const paid = paymentRecord({ status: "paid", amount: 700000, midtrans_order_id: "X", midtrans_paid_at: "2026-12-17 10:00:00" });
  assert.equal(subscriptionVaState(paid), "paid");
});

test("Master Harga saves add-on options and plan ticks, Langganan shows the add-on card", async () => {
  const service = await read("../public/assets/js/modules/admin/services/adminMasterService.js");
  assert.match(service, /MASTER_PRICING_ADDONS_KEY = "pricing\.addons"/);
  assert.match(service, /allows_listing_addon: Boolean\(plan\.allows_listing_addon\)/);
  assert.match(service, /allows_marketing_addon: Boolean\(plan\.allows_marketing_addon\)/);

  const form = await read("../public/assets/js/modules/admin/components/adminMasterPricingForm.js");
  assert.match(form, /allows_listing_addon: formData\.get\("allows_listing_addon"\) === "on"/);
  assert.match(form, /allows_marketing_addon: formData\.get\("allows_marketing_addon"\) === "on"/);

  const master = await read("../public/assets/js/modules/admin/pages/masterPage.js");
  assert.match(master, /AdminMasterAddonSection\(/);
  assert.match(master, /savePricingAddonsMaster\(/);

  const addonForm = await read("../public/assets/js/modules/admin/components/adminMasterAddonSection.js");
  assert.match(addonForm, /enableThousandsSeparator\(price\)/, "The price field shows dot separators.");
  assert.match(addonForm, /numericInputValue\(price\)/, "The price is sent as a plain number.");

  const billing = await read("../public/assets/js/modules/seller/pages/billingPage.js");
  assert.match(billing, /createBillingAddons\(/);
  assert.match(billing, /addonHistoryRow\(entry\)/);

  const admin = await read("../public/assets/js/modules/admin/pages/dueSubscriptionsPage.js");
  assert.match(admin, /pendingAddonPayments\(\)/);
  assert.match(admin, /confirmAddonPayment\(payment\.id\)/);
});
