import assert from "node:assert/strict";
import test from "node:test";

// Tools Mitra (2026-12-24): isi pesan, harga "mulai", QR, tata letak teks
// gambar promosi, dan tombol WhatsApp "Butuh info lebih lanjut?" di carlynk.id.
const {
  PARTNER_MESSAGES,
  PROMO_FORMATS,
  PROMO_THEMES,
  planOffer,
  printableLink,
  promoPlans,
  readableWhatsapp,
  startingPrice,
  whatsappTextUrl,
} = await import("../public/assets/js/modules/partner/services/partnerToolsContent.js");
const { qrMatrix } = await import("../public/assets/js/modules/partner/services/partnerQrCode.js");
const { fitLine, headlineSegments, linkLines, wrapLines } = await import("../public/assets/js/modules/partner/services/partnerPromoImage.js");
const { partnerPlanLink } = await import("../public/assets/js/modules/partner/services/partnerReferralCode.js");
const { fetchPartnerPromo, mountPartnerRecommendation } = await import("../public/assets/js/modules/partner/components/partnerRecommendation.js");
const { DESIGN_LAYOUTS, priceParts } = await import("../public/assets/js/modules/partner/services/partnerPromoDesigns.js");

const LINK = "https://carlynk.id/?sub=andi-jualmobil";

test("starting price is the cheapest shown price of the active plans", () => {
  const plans = [
    { name: "Pro", status: "active", price: 1500000, billing_period: "/bulan" },
    { name: "Lama", status: "inactive", price: 10000, billing_period: "/bulan" },
    { name: "Istimewa", status: "active", price: 300000, billing_period: "/6 bulan" },
    { name: "Gratis", status: "active", price: 0, billing_period: "/bulan" },
  ];
  const price = startingPrice(plans);
  assert.equal(price.price, 300000);
  assert.equal(price.text, "mulai Rp300.000/6 bulan");
  assert.equal(price.label, "Mulai Rp300.000/6 bulan");
  assert.equal(startingPrice([{ name: "Basic", status: "active", price: 50000, billing_period: "/bulan" }]).text, "mulai Rp50.000/bulan");
  assert.equal(startingPrice([{ name: "Tahunan", status: "active", price: 500000, billing_period: "/tahun" }]).text, "mulai Rp500.000/tahun");
  assert.equal(startingPrice([]), null);
  assert.equal(startingPrice(undefined), null);
});

// Bentuk data Master Harga produksi (2026-12-24): opsi utama 18 bulan dengan harga coret.
const ISTIMEWA = {
  name: "Paket Istimewa", slug: "paket-istimewa", status: "active", price: 50000, billing_period: "/bulan", original_price: null,
  discount_first_payment_only: false, renewal_discount_percent: 0, featured_billing_period: "/18 bulan",
  additional_billing_options: [
    { billing_period: "/18 bulan", label: null, badge: null, status: "active", price_mode: "nominal", discount_percent: 0, price: 1300000, original_price: 1500000, discount_first_payment_only: false, renewal_discount_percent: 0 },
    { billing_period: "/3 tahun", label: null, badge: null, status: "active", price_mode: "nominal", discount_percent: 0, price: 2700000, original_price: 3000000, discount_first_payment_only: false, renewal_discount_percent: 0 },
  ],
};

test("promotion per plan uses the plan's main price, with its struck price, like the carlynk.id card", () => {
  const offer = planOffer(ISTIMEWA);
  assert.equal(offer.id, "paket-istimewa");
  assert.equal(offer.title, "Paket Istimewa", "a name that already says Paket is not doubled");
  assert.equal(offer.amount, "Rp1.300.000");
  assert.equal(offer.original, "Rp1.500.000");
  assert.equal(offer.saving, 13);
  // Perpanjangannya Rp900.000 (harga normal x 18), jadi harga ini hanya untuk pembayaran pertama.
  assert.equal(offer.period, "/18 bulan pertama");
  assert.equal(offer.periodWords, "untuk 18 bulan pertama");
  assert.equal(offer.label, "Paket Istimewa · Rp1.300.000/18 bulan pertama");
  assert.equal(offer.text, "Paket Istimewa Rp1.300.000/18 bulan pertama (dari Rp1.500.000)");

  const pro = planOffer({ name: "Pro", slug: "pro", status: "active", price: 1500000, billing_period: "/bulan" });
  assert.equal(pro.title, "Paket Pro");
  assert.equal(pro.label, "Paket Pro · Rp1.500.000/bulan");
  assert.equal(pro.original, "");
  assert.equal(pro.periodWords, "per bulan");
  assert.equal(planOffer({ name: "Tiga", status: "active", price: 2700000, billing_period: "/3 tahun" }).period, "/3 tahun");
  assert.equal(planOffer({ name: "Gratis", status: "active", price: 0, billing_period: "/bulan" }), null);

  const list = promoPlans([{ name: "Pro", slug: "pro", status: "active", price: 1500000, billing_period: "/bulan" }, ISTIMEWA, { name: "Lama", status: "inactive", price: 10000, billing_period: "/bulan" }]);
  assert.deepEqual(list.map((item) => item.id), ["paket-istimewa", "pro"], "active plans only, cheapest card first");
});

test("the plan link opens Daftar Showroom with the plan chosen and keeps the Mitra code", () => {
  const link = partnerPlanLink("Andi-JualMobil", "Promo Akhir Tahun", { host: "carlynk.id" });
  assert.equal(link, "https://carlynk.id/daftar-showroom?sub=andi-jualmobil&paket=Promo+Akhir+Tahun");
  const query = new URL(link).searchParams;
  assert.equal(query.get("sub"), "andi-jualmobil");
  assert.equal(query.get("paket"), "Promo Akhir Tahun");
  // Link panjang di gambar dipecah di ? atau &, tidak dipotong.
  const measure = (text) => text.length;
  assert.deepEqual(linkLines(measure, "carlynk.id/?sub=andi", 40), ["carlynk.id/?sub=andi"]);
  assert.deepEqual(linkLines(measure, printableLink(link), 40), ["carlynk.id/daftar-showroom", "?sub=andi-jualmobil&paket=Promo+Akhir+Tahun"]);
});

test("with one plan chosen every message names the plan and uses the plan link", () => {
  const plan = planOffer(ISTIMEWA);
  const link = partnerPlanLink("andi", plan.name, { host: "carlynk.id" });
  for (const message of PARTNER_MESSAGES) {
    const body = message.text({ name: "Andi", link, price: "mulai Rp50.000/bulan", plan });
    assert.ok(body.includes(link), message.id);
    assert.ok(body.includes("Paket Istimewa"), `${message.id} names the plan`);
    assert.ok(!/mulai Rp/.test(body), `${message.id} has no starting price`);
    assert.ok(!body.includes("undefined") && !body.includes("((") && !body.includes("))"), message.id);
  }
  const price = PARTNER_MESSAGES.find((message) => message.id === "harga").text({ name: "Andi", link, plan });
  assert.match(price, /^Paket Istimewa Carlynk untuk showroom mobil: Rp1\.300\.000\/18 bulan pertama \(dari Rp1\.500\.000\)\./);
});

test("every message carries the Mitra link, and the price only when known", () => {
  for (const message of PARTNER_MESSAGES) {
    const withPrice = message.text({ name: "Andi", link: LINK, price: "mulai Rp50.000/bulan" });
    const withoutPrice = message.text({ name: "Andi", link: LINK, price: "" });
    assert.ok(withPrice.includes(LINK), message.id);
    assert.ok(withoutPrice.includes(LINK), message.id);
    assert.ok(!withoutPrice.includes("undefined") && !withoutPrice.includes("Rp"), `${message.id} has no price sentence without a price`);
    assert.ok(!/domain/i.test(withPrice), `${message.id} does not promise a custom domain (only some plans)`);
  }
  const intro = PARTNER_MESSAGES.find((message) => message.id === "perkenalan").text({ name: "Andi", link: LINK, price: "mulai Rp50.000/bulan" });
  assert.match(intro, /saya Andi, Mitra Carlynk/);
  assert.match(intro, /Paketnya mulai Rp50\.000\/bulan\./);
  assert.equal(new Set(PARTNER_MESSAGES.map((message) => message.id)).size, PARTNER_MESSAGES.length);
});

test("WhatsApp numbers read like a phone number and links open WhatsApp", () => {
  assert.equal(readableWhatsapp("6281234567890"), "0812-3456-7890");
  assert.equal(readableWhatsapp("081234567"), "0812-3456-7");
  assert.equal(readableWhatsapp(""), "");
  assert.equal(whatsappTextUrl("Halo & sampai jumpa"), "https://wa.me/?text=Halo%20%26%20sampai%20jumpa");
  assert.equal(whatsappTextUrl("Halo", "+62 812-3456"), "https://wa.me/628123456?text=Halo");
  assert.equal(printableLink(LINK), "carlynk.id/?sub=andi-jualmobil");
});

test("the QR code holds the whole link with finder squares in three corners", () => {
  const matrix = qrMatrix(LINK);
  assert.ok(matrix.size >= 21 && matrix.size <= 41, `size ${matrix.size}`);
  const corner = (row, col) => matrix.dark(row, col) && matrix.dark(row + 6, col) && matrix.dark(row, col + 6) && matrix.dark(row + 6, col + 6) && !matrix.dark(row + 1, col + 1);
  assert.ok(corner(0, 0) && corner(0, matrix.size - 7) && corner(matrix.size - 7, 0));
  assert.ok(qrMatrix(`${LINK}x`).size >= matrix.size);
});

test("promo text wraps, shortens with an ellipsis, and marks highlighted words", () => {
  const measure = (value) => value.length * 10;
  assert.deepEqual(wrapLines(measure, "satu dua tiga empat lima", 100), ["satu dua", "tiga empat", "lima"]);
  assert.deepEqual(wrapLines(measure, "satu dua tiga empat lima", 100, 2), ["satu dua", "tiga empa…"]);
  assert.deepEqual(wrapLines(measure, "   ", 100), []);
  assert.equal(fitLine(measure, "pendek", 100), "pendek");
  assert.equal(fitLine(measure, "sangatpanjangsekali", 100), "sangatpan…");
  assert.ok(measure(fitLine(measure, "sangatpanjangsekali", 100)) <= 100);
  assert.deepEqual(headlineSegments("untuk *Showroom Mobil*"), [{ text: "untuk ", hot: false }, { text: "Showroom Mobil", hot: true }]);
  assert.deepEqual(headlineSegments("tanpa sorotan"), [{ text: "tanpa sorotan", hot: false }]);
});

test("designs and sizes are complete", () => {
  for (const theme of PROMO_THEMES) {
    assert.ok(theme.headline.length >= 2 && theme.headline.length <= 3, theme.id);
    assert.ok(theme.headline.some((line) => /\*[^*]+\*/.test(line)), `${theme.id} highlights a phrase`);
    for (const key of ["ink", "soft", "accent", "badge", "badgeInk", "shape"]) {
      assert.ok(theme[key], `${theme.id}.${key}`);
    }
    assert.ok(["putih", "teal"].includes(theme.logo));
  }
  assert.deepEqual(PROMO_FORMATS.map((format) => [format.id, format.width, format.height]), [
    ["status", 1080, 1920],
    ["post", 1080, 1080],
    ["print", 1748, 2480],
  ]);
});

test("every extra design has its own layout, and the big price splits into its parts", () => {
  const layouts = PROMO_THEMES.map((theme) => theme.layout ?? "classic");
  assert.ok(layouts.filter((layout) => layout === "classic").length >= 3, "the first designs stay");
  for (const layout of layouts.filter((value) => value !== "classic")) {
    assert.ok(DESIGN_LAYOUTS.includes(layout), layout);
  }
  assert.equal(new Set(PROMO_THEMES.map((theme) => theme.id)).size, PROMO_THEMES.length);
  assert.deepEqual(priceParts("Mulai Rp499.000/bulan"), { lead: "Mulai", amount: "Rp499.000", period: "per bulan" });
  assert.deepEqual(priceParts("Rp1.250.000/tahun"), { lead: "", amount: "Rp1.250.000", period: "per tahun" });
  assert.deepEqual(priceParts("Mulai Rp 75.000 / bulan"), { lead: "Mulai", amount: "Rp75.000", period: "per bulan" });
  assert.deepEqual(priceParts("Gratis"), { lead: "", amount: "Gratis", period: "" });
});

test("the carlynk.id box asks for the Mitra by code and stays away on errors", async () => {
  const asked = [];
  const promo = await fetchPartnerPromo("andi-jualmobil", {
    get: async (path) => {
      asked.push(path);
      return { data: { partner: { full_name: "Andi", city_name: "Bandung", promo_greeting: null, whatsapp_number: null } } };
    },
  });
  assert.deepEqual(asked, ["/partner/promo/andi-jualmobil"]);
  assert.equal(promo.full_name, "Andi");
  assert.equal(await fetchPartnerPromo("x", { get: async () => { throw Object.assign(new Error("Tidak ada"), { status: 404 }); } }), null);
  assert.equal(await fetchPartnerPromo("x", { get: async () => ({ data: { partner: { full_name: "" } } }) }), null);
});

test("admin WhatsApp stays hidden only while the Mitra button can show", async () => {
  const memory = () => {
    const data = new Map();
    return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: (key) => data.delete(key) };
  };
  const visit = (search, fetchPromo) => {
    const calls = [];
    const dispose = mountPartnerRecommendation({ locationRef: { search }, local: memory(), session: memory(), host: {}, fetchPromo, onActiveChange: (active) => calls.push(active) });
    return { calls, dispose };
  };
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

  // Bukan dari link Mitra: tidak ada penanda sama sekali.
  const plain = visit("", async () => ({ full_name: "Andi", whatsapp_number: "6281234500000" }));
  await settle();
  assert.deepEqual(plain.calls, []);

  // Kode tidak dikenal, Mitra tanpa nomor, gangguan jaringan: WA Admin kembali.
  for (const fetchPromo of [async () => null, async () => ({ full_name: "Andi", whatsapp_number: null }), async () => { throw new Error("offline"); }]) {
    const run = visit("?sub=andi-jualmobil", fetchPromo);
    assert.deepEqual(run.calls, [true]);
    await settle();
    assert.deepEqual(run.calls, [true, false]);
  }

  // Halaman ditinggal sebelum data Mitra datang: penanda dilepas sekali.
  let answer;
  const pending = visit("?sub=andi-jualmobil", () => new Promise((resolve) => { answer = resolve; }));
  pending.dispose();
  answer({ full_name: "Andi", whatsapp_number: "6281234500000" });
  await settle();
  assert.deepEqual(pending.calls, [true, false]);
});
