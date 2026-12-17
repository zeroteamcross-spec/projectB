import assert from "node:assert/strict";
import test from "node:test";
import { parseServerDateTime, subscriptionMidtransMethod, subscriptionNeedsPayment, subscriptionVaPaidAmount, subscriptionVaState } from "../public/assets/js/utils/subscriptionPaymentState.js";
import { subscriptionPollDelay } from "../public/assets/js/ui/composites/subscriptionMidtransPanel.js";

const NOW = new Date("2026-12-15T09:20:00").getTime();

const va = (overrides = {}) => ({
  subscription_payment_status: "unpaid",
  subscription_is_due: false,
  subscription_payment_method: "midtrans",
  subscription_midtrans_order_id: "SUBSCR-2-1797300000-ABCD",
  subscription_midtrans_paid_at: null,
  subscription_midtrans_expires_at: "2026-12-16 09:13:44",
  ...overrides,
});

test("a first-time VA that is not paid yet is waiting", () => {
  assert.equal(subscriptionVaState(va(), NOW), "waiting");
});

test("a renewal VA (previous cycle paid, now due) is waiting too", () => {
  assert.equal(subscriptionVaState(va({ subscription_payment_status: "paid", subscription_is_due: true }), NOW), "waiting");
});

test("a VA past its expiry is expired, not waiting", () => {
  assert.equal(subscriptionVaState(va({ subscription_midtrans_expires_at: "2026-12-15 09:00:00" }), NOW), "expired");
});

test("a paid VA with an active plan is paid", () => {
  const showroom = va({ subscription_payment_status: "paid", subscription_midtrans_paid_at: "2026-12-15 09:14:04" });
  assert.equal(subscriptionVaState(showroom, NOW), "paid");
});

test("the short moment between Midtrans settlement and plan activation is confirming", () => {
  const showroom = va({ subscription_payment_status: "pending_verification", subscription_midtrans_paid_at: "2026-12-15 09:14:04" });
  assert.equal(subscriptionVaState(showroom, NOW), "confirming");
});

test("a VA paid in an earlier cycle does not count once the plan is due again", () => {
  const showroom = va({ subscription_payment_status: "paid", subscription_is_due: true, subscription_midtrans_paid_at: "2026-11-15 09:14:04" });
  assert.equal(subscriptionVaState(showroom, NOW), "none");
});

test("manual transfers and showrooms without a VA have no VA state", () => {
  assert.equal(subscriptionVaState(va({ subscription_payment_method: "manual" }), NOW), "none");
  assert.equal(subscriptionVaState(va({ subscription_midtrans_order_id: null }), NOW), "none");
  assert.equal(subscriptionVaState(null, NOW), "none");
});

test("an active paid plan needs no payment; unpaid, rejected and due plans do", () => {
  assert.equal(subscriptionNeedsPayment({ subscription_payment_status: "paid", subscription_is_due: false }), false);
  assert.equal(subscriptionNeedsPayment({ subscription_payment_status: "pending_verification" }), false);
  assert.equal(subscriptionNeedsPayment({ subscription_payment_status: "unpaid" }), true);
  assert.equal(subscriptionNeedsPayment({ subscription_payment_status: "rejected" }), true);
  assert.equal(subscriptionNeedsPayment({ subscription_payment_status: "paid", subscription_is_due: true }), true);
  assert.equal(subscriptionNeedsPayment({}), true);
});

test("automatic checks slow down the longer a VA stays unpaid", () => {
  assert.equal(subscriptionPollDelay(0), 5000);
  assert.equal(subscriptionPollDelay(2 * 60 * 1000), 5000);
  assert.equal(subscriptionPollDelay(5 * 60 * 1000), 10000);
  assert.equal(subscriptionPollDelay(20 * 60 * 1000), 30000);
});

test("the paid receipt shows the VA amount, not the renewal price", () => {
  // Promo "Pembayaran pertama": setelah lunas harga paket sudah harga asli.
  assert.equal(subscriptionVaPaidAmount({ selected_plan_price: 1000000, subscription_midtrans_payment_data: { bank: "bca", amount: 600000 } }), 600000);
  // VA lama tanpa amount: harga paket.
  assert.equal(subscriptionVaPaidAmount({ selected_plan_price: 500000, subscription_midtrans_payment_data: { bank: "bca" } }), 500000);
  assert.equal(subscriptionVaPaidAmount({ selected_plan_price: 500000, subscription_midtrans_payment_data: null }), 500000);
  assert.equal(subscriptionVaPaidAmount(null), 0);
});

test("server date-times are read as local time", () => {
  const date = parseServerDateTime("2027-01-15 09:14:04");
  assert.equal(date.getFullYear(), 2027);
  assert.equal(date.getMonth(), 0);
  assert.equal(date.getDate(), 15);
  assert.equal(date.getHours(), 9);
  assert.equal(parseServerDateTime(""), null);
  assert.equal(parseServerDateTime("bukan tanggal"), null);
});

test("the recorded automatic method reads QRIS, a VA bank, or an old VA without method", () => {
  assert.deepEqual(
    subscriptionMidtransMethod(va({ subscription_midtrans_payment_data: { method: "qris", bank: null, qr_code_url: "https://x/qr" } })),
    { kind: "qris", bank: "", name: "QRIS", label: "QRIS" },
  );
  assert.deepEqual(
    subscriptionMidtransMethod(va({ subscription_midtrans_payment_data: { method: "va", bank: "bni", va_number: "988" } })),
    { kind: "va", bank: "BNI", name: "Virtual Account", label: "Virtual Account BNI" },
  );
  // Data VA sebelum QRIS ada tidak menyimpan method.
  assert.equal(subscriptionMidtransMethod(va({ subscription_midtrans_payment_data: { bank: "bca" } })).label, "Virtual Account BCA");
  // Riwayat memberi data pembayarannya langsung, bukan showroom.
  assert.equal(subscriptionMidtransMethod({ method: "qris" }).kind, "qris");
  assert.equal(subscriptionMidtransMethod(va({ subscription_midtrans_payment_data: null })).label, "Virtual Account");
  assert.equal(subscriptionMidtransMethod(null).name, "Virtual Account");
});
