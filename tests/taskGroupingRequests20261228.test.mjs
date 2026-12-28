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

test("tasks already done come first, each part keeps its order", () => {
  const tasks = [
    { task_key: "request-077-a", work_status: "done", status: "sip" },
    { task_key: "request-079-b", work_status: "pending", status: "open" },
    { task_key: "request-078-c", work_status: "done", status: "open" },
    { task_key: "request-080-d", status: "open" },
    { task_key: "request-098-e", work_status: "done", status: "sip" },
  ];
  const [group] = groupTasks(tasks);
  assert.deepEqual(group.tasks.map((task) => task.task_key), ["request-077-a", "request-078-c", "request-098-e", "request-079-b", "request-080-d"]);
  assert.deepEqual([group.total, group.done, group.pending, group.sip], [5, 3, 2, 2]);
});

test("older tasks keep their feature groups", () => {
  const [group] = groupTasks([{ task_key: "request-076-seller-cars-brand-search", title: "Tambahkan pencarian pada pilihan Merek Mobil." }]);
  assert.equal(group.label, "Mobil & Katalog");
  const [other] = groupTasks([{ task_key: "request-100-something", title: "Sesuatu yang baru" }]);
  assert.equal(other.label, "Lainnya");
});
