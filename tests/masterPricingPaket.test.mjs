import assert from "node:assert/strict";
import test from "node:test";
import { adminMasterService } from "../public/assets/js/modules/admin/services/adminMasterService.js";
import { activeSubscriptionPlans } from "../public/assets/js/modules/public/services/subscriptionPricing.js";
import { landingPricingCardsMarkup } from "../public/assets/js/modules/public/pages/carlynkLanding/markup.js";

// Master Harga ala Master Paket appdigital: harga normal (acuan) dan opsi harga.

const pro = {
  id: "p-pro",
  name: "Pro",
  price: 400000,
  billing_period: "/bulan",
  status: "active",
  description: "  Untuk showroom yang sedang tumbuh.  ",
  badge: "<b>Terlaris</b>",
  display_order: "2",
  billing_label: "Bulanan",
  featured_billing_period: "/6 bulan",
  additional_billing_options: [
    { billing_period: "/6 bulan", price_mode: "percent", discount_percent: 10, badge: "Hemat 10%", label: "Setengah tahun" },
    { billing_period: "/tahun", price: 4000000, original_price: 4800000, discount_first_payment_only: true, renewal_discount_percent: 20, status: "inactive" },
    { billing_period: "/3 bulan", price: 1500000, original_price: 1000, discount_first_payment_only: true, renewal_discount_percent: 50 },
  ],
};

test("saving keeps the new plan and duration fields", () => {
  const [plan] = adminMasterService.normalizePlans([pro]);

  assert.equal(plan.description, "Untuk showroom yang sedang tumbuh.");
  assert.equal(plan.badge, "Terlaris", "Badges are plain text.");
  assert.equal(plan.display_order, 2);
  assert.equal(plan.billing_label, "Bulanan");
  assert.equal(plan.featured_billing_period, "/6 bulan");

  const [half, year, quarter] = plan.additional_billing_options;
  assert.equal(half.price_mode, "percent");
  assert.equal(half.price, 2160000, "The percent price is stored, priced from the normal monthly price.");
  assert.equal(half.original_price, null, "The automatic strike price is not stored.");
  assert.equal(half.label, "Setengah tahun");
  assert.equal(half.status, "active");

  assert.equal(year.status, "inactive");
  assert.equal(year.discount_first_payment_only, true);
  assert.equal(year.renewal_discount_percent, 20);

  // Harga coret isian lebih rendah dari harga diabaikan. Promo perpanjangan
  // tetap berlaku: perpanjangannya 3 x Rp400.000 dikurangi 50%.
  assert.equal(quarter.original_price, null);
  assert.equal(quarter.discount_first_payment_only, true);
  assert.equal(quarter.renewal_discount_percent, 50);
});

test("a featured duration that is inactive or unknown is cleared", () => {
  const [inactive] = adminMasterService.normalizePlans([{ ...pro, featured_billing_period: "/tahun" }]);
  const [unknown] = adminMasterService.normalizePlans([{ ...pro, featured_billing_period: "/2 tahun" }]);
  const [main] = adminMasterService.normalizePlans([{ ...pro, featured_billing_period: "/bulan" }]);

  assert.equal(inactive.featured_billing_period, "");
  assert.equal(unknown.featured_billing_period, "");
  assert.equal(main.featured_billing_period, "", "The normal price is not an option.");
});

test("plans are ordered by display order, then saved order", () => {
  const plans = adminMasterService.normalizePlans([
    { name: "C", price: 3, display_order: 1 },
    { name: "A", price: 1, display_order: 0 },
    { name: "B", price: 2 },
  ]);
  assert.deepEqual(plans.map((plan) => plan.name), ["A", "B", "C"]);

  const shown = activeSubscriptionPlans([
    { name: "Mahal", price: 900000, display_order: 0 },
    { name: "Murah", price: 100000, display_order: 0 },
    { name: "Akhir", price: 1, display_order: 5 },
    { name: "Lama", price: 1, status: "inactive" },
  ]);
  assert.deepEqual(shown.map((plan) => plan.name), ["Murah", "Mahal", "Akhir"], "Same order: cheapest first.");
});

test("at most 12 price options per plan, the normal price not counted", () => {
  const extras = Array.from({ length: 15 }, (_, index) => ({ billing_period: `/${index + 1} bulan`, price: 1 }));
  const [plan] = adminMasterService.normalizePlans([{ name: "Banyak", price: 1, billing_period: "/bulan", additional_billing_options: extras }]);
  assert.equal(plan.additional_billing_options.length, 12);
  assert.equal(plan.additional_billing_options[0].billing_period, "/1 bulan", "An option may have the months of the normal price.");
});

test("landing cards show the badge, description and featured duration", () => {
  const [plan] = adminMasterService.normalizePlans([pro]);
  const markup = landingPricingCardsMarkup([plan], { daftar: "/daftar-showroom" });

  assert.match(markup, /class="ck-harga__badge">Terlaris</);
  assert.match(markup, /class="ck-harga__keterangan">Untuk showroom yang sedang tumbuh\.</);
  assert.match(markup, /class="ck-harga__nominal">Rp\s?2\.160\.000</, "The featured duration is the big price.");
  assert.match(markup, /class="ck-harga__periode">\/6 bulan <span class="ck-harga__badge-durasi">Hemat 10%<\/span>/);
  assert.doesNotMatch(markup, /Bulanan|Rp\s?400\.000/, "The normal price is only a reference and is not shown.");
  assert.match(markup, /<strong>3 bulan<\/strong> Rp\s?1\.500\.000/);
  assert.doesNotMatch(markup, /4\.000\.000/, "Inactive durations are hidden.");
});

test("only one Hemat label when the option badge already says it", () => {
  const plan = {
    name: "Basic", price: 500000, billing_period: "/bulan", status: "active", featured_billing_period: "/tahun",
    additional_billing_options: [{ billing_period: "/tahun", price_mode: "percent", discount_percent: 20, price: 4800000, badge: "Hemat 20%" }],
  };
  const markup = landingPricingCardsMarkup([plan], { daftar: "/daftar-showroom" });
  assert.equal((markup.match(/Hemat 20%/g) ?? []).length, 1);
  assert.match(markup, /class="ck-harga__badge-durasi">Hemat 20%</);
  assert.doesNotMatch(markup, /ck-harga__hemat/);

  const own = landingPricingCardsMarkup([{ ...plan, additional_billing_options: [{ ...plan.additional_billing_options[0], badge: "Promo" }] }], { daftar: "/daftar-showroom" });
  assert.match(own, /class="ck-harga__hemat">Hemat 20%</, "A badge without a saving keeps the built-in label.");
});

test("saving keeps the renewal price of every option", () => {
  const [plan] = adminMasterService.normalizePlans([{
    name: "Khusus", price: 500000, billing_period: "/bulan",
    additional_billing_options: [
      { billing_period: "/tahun", price_mode: "percent", discount_percent: 20, discount_first_payment_only: true, renewal_price_mode: "nominal", renewal_nominal_price: 4500000 },
      { billing_period: "/6 bulan", price_mode: "percent", discount_percent: 0, discount_first_payment_only: true, renewal_discount_percent: 10 },
      { billing_period: "/3 bulan", price_mode: "percent", discount_percent: 0, discount_first_payment_only: false, renewal_price_mode: "nominal", renewal_nominal_price: 900000 },
    ],
  }]);
  const [yearly, half, quarter] = plan.additional_billing_options;

  assert.deepEqual([yearly.discount_first_payment_only, yearly.renewal_price_mode, yearly.renewal_nominal_price, yearly.renewal_discount_percent], [true, "nominal", 4500000, 0]);
  assert.deepEqual([half.renewal_price_mode, half.renewal_nominal_price, half.renewal_discount_percent], ["percent", null, 10]);
  assert.deepEqual([quarter.discount_first_payment_only, quarter.renewal_price_mode, quarter.renewal_nominal_price], [false, "percent", null], "Unticked: normal price, nothing kept.");
});
