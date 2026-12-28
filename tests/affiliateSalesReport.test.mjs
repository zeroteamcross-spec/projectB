import test from "node:test";
import assert from "node:assert/strict";
import { inflateRawSync } from "node:zlib";

import { buildXlsxWorkbook, columnName } from "../public/assets/js/utils/xlsxWorkbook.js";
import { marketingReportFileName, salesReportWorkbook } from "../public/assets/js/modules/seller/components/sellerAffiliateSalesReport.js";
import {
  clickReportWorkbook,
  dateTime,
  marketingReportWorkbook,
  niceMax,
  percent,
  pointLabel,
} from "../public/assets/js/modules/seller/components/sellerAffiliateClickReport.js";

// Membaca zip STORE hasil buildXlsxWorkbook lewat direktori pusatnya.
function unzip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = bytes.length - 22;
  assert.equal(view.getUint32(end, true), 0x06054b50, "akhir zip");
  const count = view.getUint16(end + 10, true);
  let pointer = view.getUint32(end + 16, true);
  const files = {};
  for (let i = 0; i < count; i += 1) {
    assert.equal(view.getUint32(pointer, true), 0x02014b50);
    const method = view.getUint16(pointer + 10, true);
    const size = view.getUint32(pointer + 20, true);
    const nameLength = view.getUint16(pointer + 28, true);
    const offset = view.getUint32(pointer + 42, true);
    const name = new TextDecoder().decode(bytes.slice(pointer + 46, pointer + 46 + nameLength));
    const localName = view.getUint16(offset + 26, true);
    const start = offset + 30 + localName;
    const data = bytes.slice(start, start + size);
    files[name] = new TextDecoder().decode(method === 8 ? inflateRawSync(data) : data);
    pointer += 46 + nameLength;
  }
  return files;
}

test("xlsx: zip lengkap, teks di-escape, angka sebagai angka", () => {
  const bytes = buildXlsxWorkbook([
    { name: "Ringkasan", title: ["Judul & <tes>"], columns: [{ header: "A" }, { header: "Rp", type: "number" }], rows: [["Ani \"A\"", 1500000], { bold: true, cells: ["Total", 2] }] },
    { name: "Per/Marketing?", columns: [{ header: "x" }], rows: [] },
  ]);
  const files = unzip(bytes);
  assert.deepEqual(Object.keys(files).sort(), [
    "[Content_Types].xml", "_rels/.rels", "xl/_rels/workbook.xml.rels", "xl/styles.xml",
    "xl/workbook.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml",
  ]);
  const sheet = files["xl/worksheets/sheet1.xml"];
  assert.match(sheet, /Judul &amp; &lt;tes&gt;/);
  assert.match(sheet, /Ani &quot;A&quot;/);
  assert.match(sheet, /<c r="B4" s="2"><v>1500000<\/v><\/c>/);
  assert.match(sheet, /<c r="A5" s="5" t="inlineStr">/);
  assert.match(sheet, /<pane ySplit="3" topLeftCell="A4"/);
  // Karakter terlarang di nama sheet dibuang.
  assert.match(files["xl/workbook.xml"], /name="Per Marketing"/);
  assert.equal(columnName(0), "A");
  assert.equal(columnName(25), "Z");
  assert.equal(columnName(26), "AA");
});

test("report penjualan: 3 sheet, total, dan nama file", () => {
  const report = {
    period: { key: "this_month", label: "Bulan ini", from: "2026-12-01 00:00:00", to: "2027-01-01 00:00:00" },
    summary: { sales_value: 300000000, sold_count: 2, booking_count: 3, commission_amount: 3000000 },
    affiliates: [
      { id: 2, name: "Ani", status: "active", sold_count: 2, sales_value: 300000000, booking_count: 1, commission_amount: 3000000 },
      { id: 4, name: "Dodi", status: "inactive", sold_count: 0, sales_value: 0, booking_count: 2, commission_amount: 0 },
    ],
    transactions: [
      { id: 9, transaction_code: "TRX-9", car_label: "Toyota Avanza", affiliate_name: "Ani", transaction_status: "completed", booked_at: "2026-12-02 10:00:00", sold_at: "2026-12-10 10:00:00", sold_in_period: true, booked_in_period: true, car_price: 150000000, commission_amount: 1500000 },
      { id: 8, transaction_code: "TRX-8", car_label: "Honda Jazz", affiliate_name: "Dodi", transaction_status: "dp_paid", booked_at: "2026-12-20 10:00:00", sold_at: null, sold_in_period: false, booked_in_period: true, car_price: 90000000, commission_amount: 0 },
    ],
  };
  const sheets = salesReportWorkbook(report, { marketing: "Sales", showroom: "Sinar Jaya" });
  assert.deepEqual(sheets.map((sheet) => sheet.name), ["Ringkasan", "Per Sales", "Transaksi"]);
  assert.equal(sheets[0].title[0], "Report Penjualan Sales");
  assert.match(sheets[0].title[1], /^Sinar Jaya · Periode: Bulan ini \(1 Des – 31 Des 2026\)$/);
  assert.deepEqual(sheets[1].rows[1], ["Dodi", "Nonaktif", 0, 0, 2, 0]);
  assert.deepEqual(sheets[1].rows.at(-1).cells, ["Total", "", 2, 300000000, 3, 3000000]);
  assert.deepEqual(sheets[2].rows[1].slice(3), ["Dipesan", "20 Des 2026", "", 90000000, ""]);
  assert.equal(sheets[2].rows[0][3], "Terjual");
  // Bisa dijadikan file sungguhan.
  assert.ok(buildXlsxWorkbook(sheets).length > 1000);
  assert.equal(marketingReportFileName(report, "Sales", new Date(2026, 11, 28)), "report-sales-bulan-ini-20261228.xlsx");
  assert.equal(marketingReportFileName({ period: { key: "all" } }, "Tim Jual", new Date(2026, 0, 5)), "report-tim-jual-semua-20260105.xlsx");
});

const clickReport = {
  period: { key: "this_month", label: "Bulan ini", from: "2026-12-01 00:00:00", to: "2027-01-01 00:00:00" },
  summary: { visitors: 8, page_views: 10, booking_count: 3, conversion_rate: 37.5 },
  series: { unit: "day", points: [{ key: "2026-12-01", visitors: 0 }, { key: "2026-12-02", visitors: 5 }, { key: "2026-12-03", visitors: 3 }] },
  affiliates: [
    { id: 1, name: "Budi", status: "active", visitors: 5, page_views: 7, booking_count: 1, conversion_rate: 20, last_clicked_at: "2026-12-07 08:05:00" },
    { id: 6, name: "Eka", status: "active", visitors: 0, page_views: 0, booking_count: 0, conversion_rate: null, last_clicked_at: null },
  ],
  cars: [{ car_id: 1, car_label: "Toyota Avanza", listing_status: "sold", deleted: false, visitors: 3, form_visitors: 1 }, { car_id: 2, car_label: "Honda Jazz", listing_status: "published", deleted: true, visitors: 1, form_visitors: 0 }],
  recent: [{ id: 7, clicked_at: "2026-12-20 08:00:00", affiliate_name: "Ani", page_kind: "booking", car_id: 1, car_label: "Toyota Avanza" }],
};

test("report klik: 4 sheet, konversi pakai koma", () => {
  const sheets = clickReportWorkbook(clickReport, { marketing: "Sales", showroom: "Sinar Jaya" });
  assert.deepEqual(sheets.map((sheet) => sheet.name), ["Klik per Sales", "Klik per Hari", "Mobil Diklik", "Klik Terbaru"]);
  assert.equal(sheets[0].title[0], "Report Klik Sales");
  assert.deepEqual(sheets[0].rows[0], ["Budi", "Aktif", 5, 7, 1, "20%", "7 Des 2026, 08.05"]);
  assert.deepEqual(sheets[0].rows[1].slice(5), ["-", ""]);
  assert.deepEqual(sheets[0].rows.at(-1).cells, ["Total", "", 8, 10, 3, "37,5%", ""]);
  assert.deepEqual(sheets[1].rows.at(-1).cells, ["Total", 8]);
  assert.deepEqual(sheets[1].rows[1], ["2 Des 2026", 5]);
  assert.deepEqual(sheets[2].rows, [["Toyota Avanza", "Terjual", 3, 1], ["Honda Jazz", "Dihapus", 1, 0]]);
  assert.deepEqual(sheets[3].rows[0], ["20 Des 2026, 08.00", "Ani", "Form booking", "Toyota Avanza"]);
  assert.equal(clickReportWorkbook({ ...clickReport, series: { unit: "month", points: [] } })[1].name, "Klik per Bulan");
});

test("unduh Excel: penjualan + klik dalam satu file", () => {
  const sales = { period: clickReport.period, summary: { sales_value: 1, sold_count: 1, booking_count: 3, commission_amount: 0 }, affiliates: [], transactions: [] };
  const sheets = marketingReportWorkbook(sales, clickReport, { marketing: "Marketing", showroom: "Sinar Jaya" });
  assert.deepEqual(sheets.map((sheet) => sheet.name), ["Ringkasan", "Per Marketing", "Transaksi", "Klik per Marketing", "Klik per Hari", "Mobil Diklik", "Klik Terbaru"]);
  assert.equal(sheets[0].title[0], "Report Marketing");
  assert.deepEqual(sheets[0].rows.slice(4), [["Klik (pengunjung unik per hari)", 8], ["Halaman dibuka", 10], ["Konversi klik jadi booking", "37,5%"]]);
  const files = unzip(buildXlsxWorkbook(sheets));
  assert.equal(Object.keys(files).filter((name) => name.startsWith("xl/worksheets/")).length, 7);
});

test("report klik: format angka, tanggal, dan sumbu", () => {
  assert.equal(percent(37.5), "37,5%");
  assert.equal(percent(100), "100%");
  assert.equal(percent(0), "0%");
  assert.equal(percent(null), "-");
  assert.deepEqual([0, 1, 3, 4, 7, 12, 45, 101].map(niceMax), [1, 1, 4, 4, 10, 20, 50, 200]);
  assert.equal(pointLabel("2026-12-05"), "5 Des");
  assert.equal(pointLabel("2026-12-05", false, true, true), "Sab, 5 Des 2026");
  assert.equal(pointLabel("2026-08", true), "Agu 2026");
  assert.equal(pointLabel("2026-08", true, false, false, true), "Agu");
  assert.equal(dateTime("2026-12-28 10:05:00"), "28 Des 2026, 10.05");
});
