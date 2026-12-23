import assert from "node:assert/strict";
import test from "node:test";
import {
  billingOptionLabel,
  discountedPrice,
  featuredBillingOption,
  findPlanBillingOption,
  mainMonthlyPrice,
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
    // Jumlah bulan sama dengan opsi di atasnya: diabaikan.
    { billing_period: "/12 bulan", price: 1 },
    // Tanpa periode: tidak bisa dibedakan, diabaikan.
    { billing_period: "", price: 2 },
    { billing_period: "/6 bulan", price: 1600000, original_price: 1000 },
  ],
};

test("only the price options are sold; repeated or blank periods are skipped", () => {
  const options = planBillingOptions(plan);

  assert.deepEqual(options.map((option) => [option.billing_period, option.months, option.is_main]), [
    ["/tahun", 12, false],
    ["/6 bulan", 6, false],
  ]);
  // Harga coret isian yang tidak lebih tinggi dari harga bayar diabaikan;
  // yang dicoret harga normalnya: 6 x harga normal per bulan.
  assert.equal(options[1].original_price, 2400000);
  assert.equal(options[1].discount_first_payment_only, false);
  // Harga normal tetap ada, nonaktif, untuk showroom yang sudah memakainya.
  const every = planBillingOptions(plan, { includeInactive: true });
  assert.deepEqual(every.map((option) => [option.billing_period, option.is_main, option.status]).at(-1), ["/bulan", true, "inactive"]);
  // Tanpa opsi aktif, harga normal yang dijual.
  const allInactive = { ...plan, additional_billing_options: plan.additional_billing_options.map((option) => ({ ...option, status: "inactive" })) };
  assert.deepEqual(planBillingOptions(allInactive).map((option) => option.billing_period), ["/bulan"]);
});

test("a percent duration is priced from the main monthly price", () => {
  const percentPlan = {
    name: "Hemat",
    price: 300000,
    billing_period: "/bulan",
    featured_billing_period: "/6 bulan",
    additional_billing_options: [
      { billing_period: "/bulan", price_mode: "percent", discount_percent: 0, label: "<b>Bulanan</b>" },
      { billing_period: "/6 bulan", price_mode: "percent", discount_percent: 10, badge: "Hemat 10%" },
      { billing_period: "/tahun", price: 3000000, status: "inactive" },
      { billing_period: "/3 bulan", price: 950000 },
    ],
  };
  const options = planBillingOptions(percentPlan);

  assert.equal(mainMonthlyPrice(percentPlan), 300000);
  assert.deepEqual(options.map((option) => option.billing_period), ["/bulan", "/6 bulan", "/3 bulan"], "Inactive durations are not sold.");
  assert.equal(options[0].label, "Bulanan", "Labels are plain text.");
  assert.equal(options[1].price, 1620000);
  assert.equal(options[1].original_price, 1800000);
  assert.equal(options[1].badge, "Hemat 10%");
  assert.equal(options[2].original_price, null, "No strike price when the duration costs more than normal.");
  assert.equal(planBillingOptions(percentPlan, { includeInactive: true }).length, 4);
  assert.equal(findPlanBillingOption(percentPlan, "/tahun"), null);
  assert.equal(findPlanBillingOption(percentPlan, "/tahun", { includeInactive: true })?.status, "inactive");
  assert.equal(featuredBillingOption(percentPlan).billing_period, "/6 bulan");
  assert.equal(featuredBillingOption({ ...percentPlan, featured_billing_period: "/tahun" }).billing_period, "/bulan", "An inactive featured option falls back to the first active one.");
  assert.equal(options[0].is_main, false, "The 1-month option is an option, not the normal price.");
  assert.equal(options[0].price, 300000);
});

test("a first-period promo renews at the normal price less the renewal discount", () => {
  const promo = findPlanBillingOption({
    name: "Pro",
    price: 400000,
    billing_period: "/bulan",
    additional_billing_options: [
      { billing_period: "/6 bulan", price: 1200000, original_price: 2000000, discount_first_payment_only: true, renewal_discount_percent: 20 },
    ],
  }, "/6 bulan");

  assert.equal(promo.discount_first_payment_only, true);
  assert.equal(promo.renewal_discount_percent, 20);
  // Perpanjangan = harga normal x durasi (6 x 400.000), bukan harga coret.
  assert.equal(promo.renewal_base_price, 2400000);
  assert.equal(promo.renewal_price, 1920000);
  assert.equal(promo.original_price, 2000000, "The strike price is only shown.");
  assert.equal(discountedPrice(2000000, 12.5), 1750000);
  assert.equal(discountedPrice(2000000, 150), 0);
});

test("every option renews at the normal price x its months; the discount needs the Promo tick", () => {
  const pro = {
    name: "Pro",
    price: 100000,
    billing_period: "/bulan",
    additional_billing_options: [
      { billing_period: "/6 bulan", price_mode: "percent", discount_percent: 10 },
      { billing_period: "/tahun", price: 960000, discount_first_payment_only: true, renewal_discount_percent: 10 },
    ],
  };
  const sixMonths = findPlanBillingOption(pro, "/6 bulan");
  assert.equal(sixMonths.price, 540000, "The option price is for the first payment.");
  assert.equal(sixMonths.discount_first_payment_only, false);
  assert.equal(sixMonths.renewal_base_price, 600000);
  assert.equal(sixMonths.renewal_price, 600000, "Without the Promo tick the renewal is the normal price.");

  const yearly = findPlanBillingOption(pro, "/tahun");
  assert.equal(yearly.renewal_price, 1080000);
  const unticked = findPlanBillingOption({
    ...pro,
    additional_billing_options: [{ ...pro.additional_billing_options[1], discount_first_payment_only: false }],
  }, "/tahun");
  assert.equal(unticked.renewal_discount_percent, 0);
  assert.equal(unticked.renewal_price, 1200000, "Removing the tick drops the renewal discount.");

  const basic = planBillingOptions({ name: "Basic", price: 150000, billing_period: "/bulan" })[0];
  assert.equal(basic.renewal_price, 150000, "A plan without options renews at its price.");
  assert.equal(planBillingOptions({ name: "Gratis", price: 0, billing_period: "/bulan" })[0].renewal_base_price, null);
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
  const [yearly, halfYear] = planBillingOptions(plan);
  const monthly = findPlanBillingOption(plan, "/bulan", { includeInactive: true });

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
  assert.match(markup, /<strong>6 bulan<\/strong> Rp\s?1\.600\.000/);
  // Harga normal (Rp 300.000 /bulan) hanya acuan: tidak tampil.
  assert.doesNotMatch(markup, /Bulanan/);
  assert.doesNotMatch(markup, /Rp\s?300\.000/);
  assert.match(markup, /3\.000\.000/);
  assert.doesNotMatch(single, /ck-harga__durasi/);
});

test("renewal price is a percent of the normal price or a nominal total", async () => {
  const { planPriceView } = await import("../public/assets/js/utils/planPrice.js");
  const special = {
    name: "Khusus",
    price: 500000,
    billing_period: "/bulan",
    additional_billing_options: [
      { billing_period: "/tahun", price_mode: "percent", discount_percent: 20, discount_first_payment_only: true, renewal_price_mode: "nominal", renewal_nominal_price: 4500000 },
      { billing_period: "/6 bulan", price_mode: "percent", discount_percent: 0, discount_first_payment_only: true, renewal_price_mode: "percent", renewal_discount_percent: 10 },
      { billing_period: "/3 bulan", price_mode: "percent", discount_percent: 0, discount_first_payment_only: false, renewal_price_mode: "nominal", renewal_nominal_price: 1 },
      { billing_period: "/2 bulan", price_mode: "percent", discount_percent: 0, discount_first_payment_only: true, renewal_price_mode: "nominal", renewal_nominal_price: 0, renewal_discount_percent: 50 },
    ],
  };
  const [yearly, half, quarter, two] = planBillingOptions(special);

  assert.equal(yearly.price, 4800000);
  assert.equal(yearly.renewal_price, 4500000);
  assert.equal(yearly.renewal_price_mode, "nominal");
  assert.equal(yearly.renewal_discount_percent, 0);
  assert.equal(yearly.renewal_base_price, 6000000);
  assert.equal(half.renewal_price, 2700000);
  assert.equal(quarter.renewal_price, 1500000, "Unticked renews at the normal price.");
  assert.equal(quarter.renewal_nominal_price, null);
  assert.equal(two.renewal_price, 500000, "A nominal without a price falls back to the percent.");

  const view = planPriceView(planWithBillingOption(special, yearly));
  assert.equal(view.renewalPrice, 4500000, "Price notes read the nominal renewal price.");
  assert.equal(view.firstPaymentOnly, true);
});
