// Upload Inspeksi (2026-12-28): versi input (checklist) atau upload (gambar/PDF).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  INSPECTION_MAX_BYTES,
  INSPECTION_MAX_FILES,
  checkInspectionFiles,
  fileSizeText,
  hasBuyerInspection,
  inspectionFileKind,
  inspectionMode,
  skippedFilesMessage,
} from "../public/assets/js/utils/inspectionFiles.js";
import { inspectionCategoryLabel, inspectionItemStatus } from "../public/assets/js/utils/inspectionLabels.js";
import { CAR_PHOTO_LARGE, CAR_PHOTO_SMALL, inspectionPhotoUrl } from "../public/assets/js/ui/primitives/carPhotoUrl.js";

const file = (name, type, size = 1000) => ({ name, type, size });

test("hanya gambar JPG/PNG/WebP dan PDF, paling besar 10 MB", () => {
  assert.equal(inspectionFileKind(file("a.jpg", "image/jpeg")), "image");
  assert.equal(inspectionFileKind(file("a.webp", "image/webp")), "image");
  assert.equal(inspectionFileKind(file("laporan.pdf", "application/pdf")), "pdf");
  assert.equal(inspectionFileKind(file("laporan.PDF", "")), "pdf", "tanpa jenis: dari ekstensi");
  assert.equal(inspectionFileKind(file("a.gif", "image/gif")), "");
  assert.equal(inspectionFileKind(file("a.pdf", "text/html")), "", "jenis dari browser yang lain tidak diterima walau namanya .pdf");

  const { accepted, skipped } = checkInspectionFiles([
    file("a.jpg", "image/jpeg"),
    file("b.heic", "image/heic"),
    file("c.pdf", "application/pdf", INSPECTION_MAX_BYTES + 1),
    file("d.pdf", "application/pdf", INSPECTION_MAX_BYTES),
  ]);
  assert.deepEqual(accepted.map((item) => item.name), ["a.jpg", "d.pdf"]);
  assert.deepEqual(skipped, [{ name: "b.heic", reason: "type" }, { name: "c.pdf", reason: "size" }]);
  assert.equal(skippedFilesMessage(skipped), "2 file tidak diunggah: 1 bukan gambar JPG/PNG/WebP atau PDF, 1 lebih dari 10 MB.");
  assert.equal(skippedFilesMessage([]), "");
});

test("paling banyak 10 file per mobil, dihitung dari file yang sudah ada", () => {
  const picked = Array.from({ length: 4 }, (_, index) => file(`${index}.jpg`, "image/jpeg"));
  const { accepted, skipped } = checkInspectionFiles(picked, INSPECTION_MAX_FILES - 2);
  assert.equal(accepted.length, 2);
  assert.deepEqual(skipped.map((item) => item.reason), ["limit", "limit"]);
  assert.match(skippedFilesMessage(skipped), /2 melewati batas 10 file per mobil/);
  assert.equal(checkInspectionFiles(picked, INSPECTION_MAX_FILES).accepted.length, 0);
});

test("label Inspeksi tersedia mengikuti versi showroom", () => {
  assert.equal(inspectionMode("upload"), "upload");
  assert.equal(inspectionMode(undefined), "input");
  assert.equal(inspectionMode("lain"), "input");
  assert.equal(hasBuyerInspection({ inspection_mode: "upload", inspection_file_count: 2, inspection_summary_status: "not_checked" }), true);
  assert.equal(hasBuyerInspection({ inspection_mode: "upload", inspection_file_count: 0, inspection_summary_status: "completed" }), false, "versi upload tanpa file: tidak ada label walau checklist lama selesai");
  assert.equal(hasBuyerInspection({ inspection_mode: "input", inspection_file_count: 5, inspection_summary_status: "partial" }), false);
  assert.equal(hasBuyerInspection({ inspection_summary_status: "completed" }), true, "data lama tanpa versi = input");
});

test("gambar inspeksi punya versi kecil; PDF dan alamat lain apa adanya", () => {
  assert.equal(inspectionPhotoUrl("/storage/uploads/inspections/cars/12/ab12.webp"), "/storage/uploads/inspections/cars/12/ab12.webp?w=320");
  assert.equal(inspectionPhotoUrl("/storage/uploads/inspections/cars/12/ab12.jpg", CAR_PHOTO_LARGE), "/storage/uploads/inspections/cars/12/ab12.jpg?w=1280");
  for (const url of ["/storage/uploads/inspections/cars/12/ab12.pdf", "/storage/uploads/cars/12/a.webp", "/storage/uploads/inspections/12/a.webp", ""]) {
    assert.equal(inspectionPhotoUrl(url, CAR_PHOTO_SMALL), url, url);
  }
  const php = readFileSync(new URL("../public/index.php", import.meta.url), "utf8");
  assert.ok(php.includes("|inspections/cars/\\d+)/[^/]+$#"), "server membuat versi kecil untuk folder yang sama");
});

test("label kondisi, bagian checklist, dan ukuran file", () => {
  assert.deepEqual(inspectionItemStatus("good"), { key: "good", label: "Baik", tone: "ok" });
  assert.deepEqual(inspectionItemStatus("kurang_baik"), { key: "fair", label: "Kurang baik", tone: "warn" });
  assert.equal(inspectionItemStatus("bad").tone, "bad");
  assert.equal(inspectionItemStatus("").label, "-");
  assert.equal(inspectionCategoryLabel("exterior"), "Eksterior");
  assert.equal(inspectionCategoryLabel(""), "Umum");
  assert.equal(inspectionCategoryLabel("mesin_depan"), "Mesin Depan");
  assert.equal(fileSizeText(0), "");
  assert.equal(fileSizeText(850 * 1024), "850 KB");
  assert.equal(fileSizeText(1.45 * 1024 * 1024), "1,5 MB");
});
