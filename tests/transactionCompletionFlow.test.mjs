import assert from "node:assert/strict";
import test from "node:test";
import {
  derivedPaymentStatus,
  getListingLockStatus,
  getListingStatusMeta,
  getTransactionStatusMeta,
  isTransactionCompleted,
  isTransactionSettled,
  listingStatusForTransaction,
} from "../public/assets/js/utils/transactionStatus.js";
import { transactionFlowSteps } from "../public/assets/js/modules/transactions/transactionFlow.js";
import { readCompletionInput, readDeliveryInput } from "../public/assets/js/modules/seller/components/sellerTransactionFlowDialogs.js";
import { sellerTransactionService } from "../public/assets/js/modules/seller/services/sellerTransactionService.js";
import { payoutDueText } from "../public/assets/js/utils/commissionPayoutDue.js";
import { formatDateOnly } from "../public/assets/js/utils/formatDate.js";
import {
  canPayCompletionInApp,
  completionMethod,
  completionPaymentView,
  hasActiveCompletionVa,
} from "../public/assets/js/modules/transactions/completionPaymentView.js";
import { subscriptionVaState } from "../public/assets/js/utils/subscriptionPaymentState.js";
import { durationText } from "../public/assets/js/ui/composites/subscriptionMidtransPanel.js";

const nbsp = (value) => String(value).replace(/\u00a0/g, " ");

test("label alur pelunasan: Menunggu Pelunasan -> Lunas -> Selesai, mobil Dipesan lalu Terjual", () => {
  assert.equal(getTransactionStatusMeta("dp_paid").label, "Menunggu Pelunasan");
  assert.equal(getTransactionStatusMeta("dp_paid").bucket, "process");
  assert.equal(getTransactionStatusMeta("paid").label, "Lunas");
  assert.equal(getTransactionStatusMeta("paid").bucket, "process");
  assert.equal(getTransactionStatusMeta("completed").label, "Selesai");
  assert.equal(getTransactionStatusMeta("completed").bucket, "done");
  assert.equal(getListingStatusMeta("reserved").label, "Dipesan");

  assert.equal(getListingLockStatus({ transaction_status: "dp_paid" }).label, "Dipesan");
  assert.equal(getListingLockStatus({ car: { listing_status: "reserved" } }).status, "reserved");
  assert.equal(getListingLockStatus({ transaction_status: "paid" }).label, "Terjual");
  assert.equal(getListingLockStatus({ car: { listing_status: "published" } }).locked, false);

  assert.equal(listingStatusForTransaction({ transaction_status: "dp_paid" }), "reserved");
  assert.equal(listingStatusForTransaction({ transaction_status: "paid" }), "sold");
  assert.equal(listingStatusForTransaction({ transaction_status: "returned" }), "published");
  assert.equal(listingStatusForTransaction({ transaction_status: "cancelled" }, { transaction_status: "dp_paid" }), "published");
  assert.equal(listingStatusForTransaction({ transaction_status: "cancelled", car: { listing_status: "sold" } }), "sold");

  assert.equal(derivedPaymentStatus("dp_paid"), "partial");
  assert.equal(derivedPaymentStatus("paid"), "paid");
  assert.equal(isTransactionSettled("dp_paid"), false);
  assert.equal(isTransactionSettled("paid"), true);
  assert.equal(isTransactionCompleted("paid"), false);
  assert.equal(isTransactionCompleted("completed"), true);
});

test("langkah alur mengikuti status dan data pelunasan/serah terima", () => {
  const base = { payment_type: "dp", car_price: 150000000, dp_amount: 5000000, paid_at: "2026-12-20 10:00:00" };

  const booked = transactionFlowSteps({ ...base, transaction_status: "dp_paid" }, { audience: "buyer" });
  assert.deepEqual(booked.map((step) => [step.key, step.state]), [["booking_fee", "done"], ["completion", "current"], ["delivery", "todo"]]);
  assert.match(nbsp(booked[1].lines[0]), /Sisa Rp 145\.000\.000, dilunasi di aplikasi atau di showroom/);

  const settled = transactionFlowSteps({
    ...base,
    transaction_status: "paid",
    completion: { method: "credit", amount: 145000000, paid_at: "2026-12-27 00:00:00", note: "Leasing ACC" },
  });
  assert.deepEqual(settled.map((step) => step.state), ["done", "done", "current"]);
  assert.equal(nbsp(settled[1].lines[0]), `Kredit · Rp 145.000.000 · ${formatDateOnly("2026-12-27")}`);
  assert.equal(settled[1].lines[1], "Leasing ACC", "Catatan pelunasan tampil untuk showroom.");
  assert.equal(transactionFlowSteps({ ...base, transaction_status: "paid", completion: { method: "cash", amount: 1, paid_at: "2026-12-27", note: "x" } }, { audience: "buyer" })[1].lines.length, 1, "Catatan internal showroom tidak tampil untuk pembeli.");

  const done = transactionFlowSteps({
    ...base,
    transaction_status: "completed",
    completion: { method: "cash", amount: 145000000, paid_at: "2026-12-27" },
    delivery: { delivered_at: "2026-12-28 00:00:00", note: null, photo_path: "/api/transactions/9/delivery/photo" },
  });
  assert.deepEqual(done.map((step) => step.state), ["done", "done", "done"]);
  assert.equal(done[2].link.href, "/api/transactions/9/delivery/photo");

  const full = transactionFlowSteps({ payment_type: "full", car_price: 90000000, transaction_status: "paid", paid_at: "2026-12-20" });
  assert.deepEqual(full.map((step) => [step.key, step.state]), [["payment", "done"], ["delivery", "current"]]);
});

test("langkah Visit tampil di awal bila pembeli sudah datang atau menjadwalkan", () => {
  const base = { payment_type: "dp", car_price: 150000000, dp_amount: 5000000, paid_at: "2026-12-20 10:00:00", transaction_status: "dp_paid" };

  const visited = transactionFlowSteps({ ...base, dealer_visit: { status: "visited", visited_at: "2026-12-19 10:30:00", scheduled_at: null } }, { audience: "buyer" });
  assert.deepEqual(visited.map((step) => [step.key, step.state]), [["visit", "done"], ["booking_fee", "done"], ["completion", "current"], ["delivery", "todo"]]);
  assert.equal(visited[0].title, "Visit");
  assert.match(visited[0].lines[0], /^Datang ke dealer · /);

  const scheduledBuyer = transactionFlowSteps({ ...base, dealer_visit: { status: "scheduled", visited_at: null, scheduled_at: "2026-12-30 13:00:00" } }, { audience: "buyer" });
  assert.deepEqual(scheduledBuyer[0], { ...scheduledBuyer[0], key: "visit", state: "current" });
  assert.match(scheduledBuyer[0].lines[0], /^Jadwal datang ke dealer /);
  const scheduledSeller = transactionFlowSteps({ ...base, dealer_visit: { status: "scheduled", visited_at: null, scheduled_at: "2026-12-30 13:00:00" } });
  assert.match(scheduledSeller[0].lines[0], /^Pembeli menjadwalkan datang /);

  for (const dealerVisit of [undefined, null, { status: "visited", visited_at: null }, { status: "cancelled", scheduled_at: "2026-12-30" }]) {
    assert.equal(transactionFlowSteps({ ...base, dealer_visit: dealerVisit })[0].key, "booking_fee", "Belum datang dan belum menjadwalkan: langkah Visit disembunyikan.");
  }

  const full = transactionFlowSteps({ payment_type: "full", car_price: 90000000, transaction_status: "paid", paid_at: "2026-12-20", dealer_visit: { status: "visited", visited_at: "2026-12-19" } });
  assert.deepEqual(full.map((step) => step.key), ["visit", "payment", "delivery"]);
});

test("isian Catat Pelunasan dan Unit Sudah Diserahkan diperiksa sebelum dikirim", () => {
  const today = "2026-12-28";
  assert.deepEqual(readCompletionInput({ method: "credit", amount: "145.000.000", paidAt: "2026-12-27", note: "  Leasing  " }, { today, minDate: "2026-12-20" }), {
    value: { completion_method: "credit", completion_amount: 145000000, completion_paid_at: "2026-12-27", completion_note: "Leasing" },
  });
  assert.equal(readCompletionInput({ method: "cash", amount: "", paidAt: today }, { today }).field, "amount");
  assert.equal(readCompletionInput({ method: "cash", amount: "10", paidAt: "2026-12-29" }, { today }).error, "Tanggal pelunasan tidak boleh setelah hari ini.");
  assert.equal(readCompletionInput({ method: "cash", amount: "10", paidAt: "2026-12-19" }, { today, minDate: "2026-12-20" }).error, "Tanggal pelunasan tidak boleh sebelum tanggal Booking Fee dibayar.");
  assert.equal(readCompletionInput({ method: "", amount: "10", paidAt: today }, { today }).field, "method");

  assert.deepEqual(readDeliveryInput({ deliveredAt: today, note: "", photo: null }, { today }), {
    value: { delivered_at: today, delivery_note: "", photo: null },
  });
  assert.equal(readDeliveryInput({ deliveredAt: "", note: "" }, { today }).field, "delivered_at");
  assert.equal(readDeliveryInput({ deliveredAt: today, photo: { type: "application/pdf", size: 10 } }, { today }).field, "photo");
  assert.equal(readDeliveryInput({ deliveredAt: today, photo: { type: "image/jpeg", size: 11 * 1024 * 1024 } }, { today }).error, "Foto serah terima maksimal 10 MB.");
});

test("aksi showroom per status dan nominal sesudah lunas", () => {
  const at = (transaction_status) => ({ transaction_status, payment_type: "dp", car_price: 150000000, dp_amount: 5000000 });
  assert.equal(sellerTransactionService.canRecordCompletion(at("dp_paid")), true);
  assert.equal(sellerTransactionService.canRecordCompletion(at("paid")), false);
  assert.equal(sellerTransactionService.canMarkDelivered(at("paid")), true);
  assert.equal(sellerTransactionService.canMarkDelivered(at("completed")), false);
  assert.deepEqual(["pending_payment", "dp_paid", "paid", "completed"].map((s) => sellerTransactionService.canReturn(at(s))), [false, true, true, false]);
  assert.deepEqual(["pending_payment", "dp_paid", "paid"].map((s) => sellerTransactionService.canCancel(at(s))), [true, true, false]);

  const booked = sellerTransactionService.financials({ ...at("dp_paid"), remaining_amount: 145000000 });
  assert.deepEqual([booked.paid, booked.remaining, booked.remainingLabel], [5000000, 145000000, "Sisa pelunasan"]);
  const settled = sellerTransactionService.financials({ ...at("paid"), remaining_amount: 0, completion: { amount: 145000000 } });
  assert.deepEqual([settled.paid, settled.remaining, settled.dueNowLabel, settled.dueNow], [150000000, 0, "Pelunasan", 145000000]);
});

test("batas cair komisi: sisa hari dan lewat batas", () => {
  const today = new Date(2026, 11, 28);
  assert.deepEqual(payoutDueText("2027-01-15", today), { state: "upcoming", text: "18 hari lagi" });
  assert.deepEqual(payoutDueText("2026-12-28", today), { state: "today", text: "Hari ini" });
  assert.deepEqual(payoutDueText("2026-12-25", today), { state: "late", text: "Lewat 3 hari" });
  assert.deepEqual(payoutDueText(null, today), { state: "none", text: "" });
});

test("pelunasan di aplikasi: VA aktif, bukti transfer, dan jalur yang tercatat", () => {
  const future = "2099-01-01 10:00:00";
  const base = { id: 9, payment_type: "dp", transaction_status: "dp_paid", car_price: 150000000, dp_amount: 5000000, remaining_amount: 145000000, paid_at: "2026-12-20 10:00:00" };
  const session = (status, expires_at = future) => ({
    provider_order_id: "PELUNASAN-TRX-9-ab",
    payment_method: "bni_va",
    status,
    gross_amount: 145000000,
    payment_data: { bank: "bni", va_number: "8800123", bill_key: null, biller_code: null },
    expires_at,
  });
  const withSession = (value) => ({ ...base, completion_payment: { transfer: {}, session: value } });

  assert.equal(canPayCompletionInApp(base), true);
  assert.equal(canPayCompletionInApp({ ...base, payment_type: "full" }), false);
  assert.equal(canPayCompletionInApp({ ...base, transaction_status: "paid" }), false);

  // VA yang menunggu dibayar: panel menunggu, metode terkunci ke VA.
  const waiting = withSession(session("pending"));
  assert.equal(hasActiveCompletionVa(waiting), true);
  assert.equal(subscriptionVaState(completionPaymentView(waiting)), "waiting");
  assert.equal(completionPaymentView(waiting).subscription_midtrans_payment_data.va_number, "8800123");
  assert.equal(completionMethod(waiting, "manual", "both"), "midtrans");
  const vaLine = nbsp(transactionFlowSteps(waiting, { audience: "seller" })[1].lines[0]);
  assert.match(vaLine, /^Pembeli sedang membayar lewat BNI Virtual Account, berlaku sampai /);

  // Dibatalkan: daftar bank muncul lagi. Kedaluwarsa: panel menuliskannya.
  assert.equal(subscriptionVaState(completionPaymentView(withSession(session("ended")))), "none");
  assert.equal(subscriptionVaState(completionPaymentView(withSession(session("ended", "2020-01-01 10:00:00")))), "expired");
  assert.equal(hasActiveCompletionVa(withSession(session("pending", "2020-01-01 10:00:00"))), false);

  // Bukti transfer menunggu: metode terkunci ke transfer, langkahnya ikut berubah.
  const proof = { ...base, completion_payment: { transfer: { proof_path: "/api/transactions/9/completion-transfer/proof" }, session: null } };
  assert.equal(completionMethod(proof, "midtrans", "both"), "manual");
  assert.equal(transactionFlowSteps(proof, { audience: "buyer" })[1].lines[0], "Bukti transfer menunggu konfirmasi showroom.");
  // Master Pembayaran hanya transfer manual: VA tidak dipilih.
  assert.equal(completionMethod(base, "midtrans", "manual"), "manual");
  assert.equal(completionMethod(base, "", "both"), "midtrans");

  const paidByVa = transactionFlowSteps({
    ...base,
    transaction_status: "paid",
    completion: { method: "cash", amount: 145000000, paid_at: "2026-12-28", channel: "midtrans", payment_method: "bni_va" },
  }, { audience: "buyer" });
  assert.equal(paidByVa[1].lines[1], "Lewat aplikasi · BNI Virtual Account");
  const paidByTransfer = transactionFlowSteps({
    ...base,
    transaction_status: "paid",
    completion: { method: "cash", amount: 145000000, paid_at: "2026-12-28", channel: "manual_transfer", payment_method: "manual_transfer" },
  });
  assert.equal(paidByTransfer[1].lines[1], "Transfer ke rekening showroom");

  // Lunas lewat VA: panel melaporkan lunas (layar Pembayaran Berhasil); dicatat showroom: tidak.
  const settledVa = { ...base, transaction_status: "paid", completion: { channel: "midtrans", paid_at: "2026-12-28" }, completion_payment: null };
  assert.equal(subscriptionVaState(completionPaymentView(settledVa)), "paid");
  assert.equal(subscriptionVaState(completionPaymentView({ ...settledVa, completion: { channel: "showroom", paid_at: "2026-12-28" } })), "none");
  assert.equal(durationText(1440), "24 jam");
  assert.equal(durationText(5), "5 menit");
});
