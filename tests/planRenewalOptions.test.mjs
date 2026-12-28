import assert from "node:assert/strict";
import test from "node:test";
import {
  featuredRenewalOption,
  findPlanBillingOption,
  findPlanRenewalOption,
  planRenewalOptions,
  renewalAsBillingOption,
} from "../public/assets/js/utils/planBillingOptions.js";
import { planPriceForShowroom } from "../public/assets/js/utils/planPrice.js";
import { planWithBillingOption } from "../public/assets/js/utils/planBillingOptions.js";

// Aturan yang sama dengan tests/Unit/PlanRenewalOptionsTest.php.
const grand = {
  name: "Grand",
  price: 500000,
  billing_period: "/bulan",
  status: "active",
  additional_billing_options: [
    { billing_period: "/tahun", price: 1000000, original_price: 6000000, badge: "Hemat 83%" },
  ],
  renewal_billing_options: [
    { billing_period: "/tahun", label: "Tahunan", price_mode: "nominal", price: 1000000 },
    { billing_period: "/bulan", label: "Bulanan", badge: "Fleksibel", price_mode: "normal" },
  ],
};

test("renewal options default to one per price option", () => {
  const pro = {
    price: 400000,
    billing_period: "/bulan",
    additional_billing_options: [
      { billing_period: "/bulan", price_mode: "percent", discount_percent: 0 },
      { billing_period: "/6 bulan", price: 1200000, discount_first_payment_only: true, renewal_discount_percent: 20, badge: "Hemat 50%" },
      { billing_period: "/tahun", price: 3000000, status: "inactive", badge: "Terlaris" },
    ],
  };
  const every = planRenewalOptions(pro, { includeInactive: true });
  assert.deepEqual(every.map((renewal) => renewal.months), [1, 6, 12]);
  assert.deepEqual(every.map((renewal) => renewal.renewal_price), [400000, 1920000, 4800000]);
  assert.deepEqual(every.map((renewal) => renewal.price_mode), ["normal", "percent", "normal"]);
  assert.deepEqual(every.map((renewal) => renewal.status), ["active", "active", "inactive"]);
  assert.deepEqual(every.map((renewal) => renewal.badge), [null, null, "Terlaris"], "First-payment saving badges are not carried over.");
  assert.equal(planRenewalOptions(pro).length, 2);
});

test("an explicit list adds renewal-only durations and sets the renewal price", () => {
  const every = planRenewalOptions(grand, { includeInactive: true });
  assert.deepEqual(every.map((renewal) => renewal.months), [12, 1]);
  assert.deepEqual(every.map((renewal) => renewal.renewal_price), [1000000, 500000]);
  assert.equal(findPlanBillingOption(grand, "/bulan"), null, "Not sold for the first payment.");
  assert.equal(findPlanBillingOption(grand, "/tahun").renewal_price, 1000000);

  const percent = { ...grand, renewal_billing_options: [{ billing_period: "/tahun", price_mode: "percent", discount_percent: 10 }] };
  assert.equal(findPlanBillingOption(percent, "/tahun").renewal_price, 5400000);
  const normal = findPlanRenewalOption(percent, "/bulan", { includeInactive: true });
  assert.equal(normal.is_derived, true, "The normal price duration still renews showrooms already on it.");
  assert.equal(normal.status, "inactive");

  const inactive = { ...grand, renewal_billing_options: [grand.renewal_billing_options[0], { ...grand.renewal_billing_options[1], status: "inactive" }] };
  assert.equal(findPlanRenewalOption(inactive, "/bulan"), null);
  assert.equal(findPlanRenewalOption(inactive, "/bulan", { includeInactive: true }).renewal_price, 500000);
});

test("a showroom that paid before sees the renewal price, the normal price struck", () => {
  assert.equal(featuredRenewalOption(grand).months, 12);
  const monthly = renewalAsBillingOption(findPlanRenewalOption(grand, "/bulan"));
  const pricing = planPriceForShowroom(planWithBillingOption(grand, monthly), { hasPaidBefore: true });
  assert.equal(pricing.payNow, 500000);
  assert.equal(pricing.promoApplies, false);

  const yearly = renewalAsBillingOption(findPlanRenewalOption(grand, "/tahun"));
  const yearlyPricing = planPriceForShowroom(planWithBillingOption(grand, yearly), { hasPaidBefore: true });
  assert.equal(yearlyPricing.payNow, 1000000);
  assert.equal(yearlyPricing.originalPrice, 6000000);
  assert.equal(yearlyPricing.firstPaymentOnly, false);
});
