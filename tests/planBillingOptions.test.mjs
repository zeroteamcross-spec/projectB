import assert from "node:assert/strict";
import test from "node:test";
import {
  billingOptionLabel,
  findPlanBillingOption,
  monthlyEquivalent,
  planBillingOptions,
  planWithBillingOption,
} from "../public/assets/js/utils/planBillingOptions.js";
import { landingPricingCardsMarkup } from "../public/assets/js/modules/public/pages/carlynkLanding/markup.js";

const plan = {
  id: "p-pro",
  name: "Pro",
  price: 300000,
  original_price: 400000,
  discount_first_payment_only: true,
  billing_period: "/bulan",
  features: ["Laporan penjualan"],
  status: "active",
  additional_billing_options: [
    { billing_period: "/tahun", price: 3000000, original_price: 3600000, discount_first_payment_only: false },
    // Jumlah bulan sama dengan durasi utama: diabaikan.
    { billing_period: "/1 bulan", price: 1 },
    // Tanpa periode: tidak bisa dibedakan, diabaikan.
    { billing_period: "", price: 2 },
    { billing_period: "/6 bulan", price: 1600000, original_price: 1000 },
  ],
};

test("durations list the main one first and skip repeated or blank periods", () => {
  const options = planBillingOptions(plan);

  assert.deepEqual(options.map((option) => [option.billing_period, option.months, option.is_main]), [
    ["/bulan", 1, true],
    ["/tahun", 12, false],
    ["/6 bulan", 6, false],
  ]);
  // Harga asli yang tidak lebih tinggi dari harga bukan diskon.
  assert.equal(options[2].original_price, null);
  assert.equal(options[2].discount_first_payment_only, false);
});

test("a plan without extra durations has exactly its main duration", () => {
  const options = planBillingOptions({ name: "Basic", price: 150000, billing_period: "/bulan" });

  assert.equal(options.length, 1);
  assert.equal(options[0].price, 150000);
  assert.equal(options[0].is_main, true);
});

test("durations are found by months, not by exact text", () => {
  assert.equal(findPlanBillingOption(plan, "/12 bulan")?.price, 3000000);
  assert.equal(findPlanBillingOption(plan, "/tahun")?.price, 3000000);
  assert.equal(findPlanBillingOption(plan, "/3 bulan"), null);
  assert.equal(findPlanBillingOption(plan, ""), null);
});

test("a chosen duration replaces the plan's price fields only", () => {
  const yearly = planWithBillingOption(plan, findPlanBillingOption(plan, "/tahun"));

  assert.equal(yearly.name, "Pro");
  assert.equal(yearly.price, 3000000);
  assert.equal(yearly.original_price, 3600000);
  assert.equal(yearly.discount_first_payment_only, false);
  assert.equal(yearly.billing_period, "/tahun");
  assert.deepEqual(yearly.features, ["Laporan penjualan"]);
  assert.equal(planWithBillingOption(plan, null), plan);
});

test("duration labels and monthly equivalents", () => {
  const [monthly, yearly, halfYear] = planBillingOptions(plan);

  assert.equal(billingOptionLabel(monthly), "Bulanan");
  assert.equal(billingOptionLabel(yearly), "Tahunan");
  assert.equal(billingOptionLabel(halfYear), "6 bulan");
  assert.equal(billingOptionLabel({ billing_period: "/2 tahun" }), "2 tahun");
  assert.equal(monthlyEquivalent(monthly), null);
  assert.equal(monthlyEquivalent(yearly), 250000);
});

test("landing cards mention the other durations of a plan", () => {
  const markup = landingPricingCardsMarkup([plan], { daftar: "/daftar-showroom" });
  const single = landingPricingCardsMarkup([{ ...plan, additional_billing_options: [] }], { daftar: "/daftar-showroom" });

  assert.match(markup, /class="ck-harga__durasi">Tersedia juga:/);
  assert.match(markup, /<strong>Tahunan<\/strong> Rp\s?3\.000\.000/);
  assert.match(markup, /<strong>6 bulan<\/strong>/);
  assert.doesNotMatch(single, /ck-harga__durasi/);
});
