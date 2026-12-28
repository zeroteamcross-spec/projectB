import assert from "node:assert/strict";
import test from "node:test";
import { groupTasks } from "../public/assets/js/modules/admin/support/taskGrouping.js";

// Daftar tugas baru 28 Desember 2026 tampil sebagai satu kelompok dengan
// urutan aslinya, walau judulnya memuat kata kelompok lain (akun, booking).
test("tasks 077-099 form one group in their own order", () => {
  const tasks = [
    { task_key: "request-077-seller-inspection-menu-hidden", title: "Menu Inspeksi dihilangkan." },
    { task_key: "request-080-report-booking-fee-paid", title: "Menu Report: Yang bayar booking fee." },
    { task_key: "request-093-customer-names-per-affiliate", title: "Data nama pelanggan per akun affiliate." },
    { task_key: "request-099-all-whatsapp-to-showroom", title: "Semua WA diarahkan ke WA Showroom." },
  ];
  const groups = groupTasks(tasks);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].label, "Permintaan 28 Desember 2026");
  assert.deepEqual(groups[0].tasks.map((task) => task.task_key), tasks.map((task) => task.task_key));
  assert.equal(groups[0].pending, 4);
});

test("older tasks keep their feature groups", () => {
  const [group] = groupTasks([{ task_key: "request-076-seller-cars-brand-search", title: "Tambahkan pencarian pada pilihan Merek Mobil." }]);
  assert.equal(group.label, "Mobil & Katalog");
  const [other] = groupTasks([{ task_key: "request-100-something", title: "Sesuatu yang baru" }]);
  assert.equal(other.label, "Lainnya");
});
