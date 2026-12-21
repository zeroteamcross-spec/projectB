import assert from "node:assert/strict";
import test from "node:test";
import { notificationDisplay } from "../public/assets/js/modules/notifications/utils/notificationText.js";
import { groupNotifications, notificationTimeLabel } from "../public/assets/js/modules/affiliate/components/affiliateNotificationsView.js";
import { profileDateLabel, profileStatus } from "../public/assets/js/modules/profile/components/affiliateProfileView.js";

const nbsp = (text) => text.replace(/ /g, " ");

test("notifikasi komisi masuk memakai kata halaman marketing", () => {
  const text = notificationDisplay({ type: "commission_accrued", title: "Komisi Affiliate Masuk", body: "Komisi dari Honda Jazz RS CVT sudah tercatat.", data: { commission_amount: 4625000 } });
  assert.equal(text.title, "Komisi masuk");
  assert.equal(text.detail, "Dari Honda Jazz RS CVT");
  assert.equal(nbsp(text.summary), "Rp 4.625.000 · Dari Honda Jazz RS CVT");

  const noAmount = notificationDisplay({ type: "commission_accrued", body: "Komisi dari transaksi TRX-1 sudah tercatat.", data: { commission_amount: null } });
  assert.equal(noAmount.amountLabel, "");
  assert.equal(noAmount.summary, "Dari transaksi TRX-1");

  const otherBody = notificationDisplay({ type: "commission_accrued", body: "Teks lain dari server." });
  assert.equal(otherBody.detail, "Teks lain dari server.", "Isi yang tidak dikenali tampil apa adanya.");
});

test("notifikasi komisi dibayarkan tidak memakai istilah settlement affiliate", () => {
  const text = notificationDisplay({ type: "settlement_paid", title: "Settlement Dibayar", body: "Settlement affiliate senilai Rp2.940.000 sudah dibayar.", data: { requested_amount: 2940000, ledger_count: 1 } });
  assert.equal(text.title, "Komisi dibayarkan");
  assert.equal(nbsp(text.summary), "Rp 2.940.000 · 1 komisi sudah dibayarkan admin");
  assert.equal(notificationDisplay({ type: "settlement_paid", data: {} }).summary, "Pembayaran komisi dari admin sudah selesai");
});

test("jenis notifikasi lain (pembeli, showroom) tampil apa adanya", () => {
  const text = notificationDisplay({ type: "transaction_paid", title: "Pembayaran Diterima", body: "Booking fee sudah dibayar." });
  assert.deepEqual([text.title, text.summary], ["Pembayaran Diterima", "Booking fee sudah dibayar."]);
  assert.deepEqual([notificationDisplay({}).title, notificationDisplay({}).summary], ["Notifikasi", "Aktivitas baru tersedia."]);
});

test("waktu notifikasi ditulis lengkap, bukan singkatan", () => {
  const now = new Date(2026, 11, 21, 15, 0);
  assert.equal(notificationTimeLabel("2026-12-21 14:59:40", now), "Baru saja");
  assert.equal(notificationTimeLabel("2026-12-21 14:35:00", now), "25 menit lalu");
  assert.equal(notificationTimeLabel("2026-12-21 12:00:00", now), "3 jam lalu");
  assert.equal(notificationTimeLabel("2026-12-18 09:05:00", now), "18 Des, 09.05");
  assert.equal(notificationTimeLabel("2025-11-25 08:00:00", now), "25 Nov 2025, 08.00");
  assert.equal(notificationTimeLabel("", now), "");
});

test("notifikasi dikelompokkan hari ini, kemarin, lalu per bulan", () => {
  const now = new Date(2026, 11, 21, 15, 0);
  const groups = groupNotifications([
    { id: 1, createdAt: "2026-12-21 09:00:00" },
    { id: 2, createdAt: "2026-12-20 19:00:00" },
    { id: 3, createdAt: "2026-12-18 10:00:00" },
    { id: 4, createdAt: "2026-12-02 10:00:00" },
    { id: 5, createdAt: "2026-11-25 10:00:00" },
  ], now);
  assert.deepEqual(groups.map((group) => [group.label, group.items.map((item) => item.id)]), [
    ["Hari ini", [1]], ["Kemarin", [2]], ["Desember 2026", [3, 4]], ["November 2026", [5]],
  ]);
});

test("profil marketing: tanggal bergabung dan status akun", () => {
  assert.equal(profileDateLabel("2026-11-03 09:12:00"), "3 November 2026");
  assert.equal(profileDateLabel(null), "");
  assert.equal(profileStatus("active").label, "Akun aktif");
  assert.equal(profileStatus("suspended").tone, "bad");
  assert.equal(profileStatus("lain").label, "Status belum diketahui");
});

test("waktu di daftar lonceng memakai kata lengkap", async () => {
  const { notificationRelativeTime } = await import("../public/assets/js/modules/notifications/utils/notificationTime.js");
  const now = new Date(2026, 11, 21, 15, 0);
  assert.equal(notificationRelativeTime("2026-12-21 14:59:30", now), "Baru saja");
  assert.equal(notificationRelativeTime("2026-12-21 14:35:00", now), "25 menit lalu");
  assert.equal(notificationRelativeTime("2026-12-20 19:00:00", now), "20 jam lalu");
  assert.equal(notificationRelativeTime("2026-12-18 10:00:00", now), "3 hari lalu");
  assert.equal(notificationRelativeTime("2026-12-02 10:00:00", now), "2 Des");
  assert.equal(notificationRelativeTime("2025-11-25 10:00:00", now), "25 Nov 2025");
  assert.equal(notificationRelativeTime(null, now), "");
});
