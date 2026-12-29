import test from "node:test";
import assert from "node:assert/strict";

import { buildXlsxWorkbook } from "../public/assets/js/utils/xlsxWorkbook.js";
import { marketingReportWorkbook } from "../public/assets/js/modules/seller/components/sellerAffiliateClickReport.js";
import { FLOW_TABS, flowReportWorkbook, flowSummaryRows } from "../public/assets/js/modules/seller/components/sellerAffiliateFlowReport.js";

// Tab Booking Fee, Dibagikan, Pelunasan, dan Alur (tugas 080-083).
const period = { key: "this_month", label: "Bulan ini", from: "2026-12-01 00:00:00", to: "2027-01-01 00:00:00" };
const flow = {
  period,
  bookings: {
    summary: { count: 2, booking_fee_total: 8000000, paid_off_count: 1, cancelled_count: 1 },
    items: [
      { id: 2, transaction_code: "TRX-2", buyer_name: "Pembeli Dua", car_label: "Honda Jazz", affiliate_name: "Budi", booking_fee: 3000000, car_price: 150000000, transaction_status: "dp_paid", booked_at: "2026-12-20 10:00:00" },
      { id: 4, transaction_code: "TRX-4", buyer_name: null, car_label: "Toyota Avanza", affiliate_name: "Ani", booking_fee: 5000000, car_price: 90000000, transaction_status: "returned", booked_at: "2026-12-03 10:00:00" },
    ],
  },
  payoffs: {
    summary: { count: 1, value: 100000000, delivered_count: 1, commission_amount: 1000000 },
    items: [
      { id: 1, transaction_code: "TRX-1", buyer_name: "Pembeli Satu", car_label: "Toyota Avanza", affiliate_name: "Budi", car_price: 100000000, commission_amount: 1000000, transaction_status: "completed", paid_off_at: "2026-12-10 00:00:00", delivered_at: "2026-12-12 10:00:00" },
    ],
  },
  shared_cars: {
    summary: { car_count: 1, visitors: 2, page_views: 3, form_visitors: 1, booking_count: 1 },
    items: [
      { car_id: 1, car_label: "Toyota Avanza", listing_status: "sold", deleted: false, affiliate_id: 1, affiliate_name: "Budi", visitors: 2, page_views: 3, form_visitors: 1, booking_count: 1, last_opened_at: "2026-12-06 10:00:00" },
    ],
  },
  flow: {
    summary: { visits: 3, booking_count: 2, paid_off_count: 1, delivered_count: 1, commission_paid_count: 1, commission_paid_amount: 1000000 },
    affiliates: [
      { id: 1, name: "Budi", status: "active", visits: 2, booking_count: 1, paid_off_count: 1, delivered_count: 1, commission_paid_count: 1, commission_paid_amount: 1000000 },
      { id: 3, name: "Cici", status: "inactive", visits: 1, booking_count: 1, paid_off_count: 0, delivered_count: 0, commission_paid_count: 0, commission_paid_amount: 0 },
    ],
    transactions: [
      { id: 1, transaction_code: "TRX-1", car_label: "Toyota Avanza", buyer_name: "Pembeli Satu", affiliate_name: "Budi", visited_at: "2026-12-01 09:00:00", booked_at: "2026-12-02 10:00:00", paid_off_at: "2026-12-10 00:00:00", delivered_at: "2026-12-12 10:00:00", commission_paid_at: "2026-12-20 15:00:00", transaction_status: "completed" },
      { id: 4, transaction_code: "TRX-4", car_label: "Toyota Avanza", buyer_name: null, affiliate_name: "Ani", booked_at: "2026-12-03 10:00:00", paid_off_at: null, delivered_at: null, commission_paid_at: null, transaction_status: "returned" },
    ],
  },
};

test("report alur: kunci tab", () => {
  assert.deepEqual(Object.values(FLOW_TABS), ["booking-fee", "dibagikan", "pelunasan", "alur"]);
});

test("report alur: sheet Excel Booking Fee, Dibagikan, Pelunasan, dan Alur", () => {
  const sheets = flowReportWorkbook(flow, { marketing: "Sales", showroom: "Sinar Jaya" });
  assert.deepEqual(sheets.map((sheet) => sheet.name), ["Booking Fee", "Dibagikan", "Pelunasan", "Alur per Sales", "Alur per Transaksi"]);
  assert.equal(sheets[0].title[0], "Booking Fee dari link Sales");
  assert.equal(sheets[0].title[1], "Sinar Jaya · Periode: Bulan ini (1 Des – 31 Des 2026)");
  assert.deepEqual(sheets[0].rows[0], ["TRX-2", "20 Des 2026", "Pembeli Dua", "Honda Jazz", "Budi", 3000000, 150000000, "Menunggu pelunasan"]);
  assert.deepEqual(sheets[0].rows[1].slice(2, 3).concat(sheets[0].rows[1].slice(7)), ["", "Diretur"]);
  assert.deepEqual(sheets[0].rows.at(-1).cells, ["Total 2 booking", "", "", "", "", 8000000, "", ""]);
  assert.deepEqual(sheets[1].rows[0], ["Toyota Avanza", "Terjual", "Budi", 2, 3, 1, 1, "6 Des 2026, 10.00"]);
  assert.deepEqual(sheets[1].rows.at(-1).cells, ["Total 1 mobil", "", "", 2, 3, 1, 1, ""]);
  assert.deepEqual(sheets[2].rows[0], ["TRX-1", "10 Des 2026", "Pembeli Satu", "Toyota Avanza", "Budi", 100000000, 1000000, "Unit diserahkan", "12 Des 2026"]);
  // Visit dealer = pelanggan datang ke dealer (bukan klik link).
  assert.deepEqual(sheets[3].columns.map((column) => column.header).slice(2, 4), ["Visit dealer", "Booking Fee"]);
  assert.deepEqual(sheets[3].rows[1], ["Cici", "Nonaktif", 1, 1, 0, 0, 0, 0]);
  assert.deepEqual(sheets[3].rows.at(-1).cells, ["Total", "", 3, 2, 1, 1, 1, 1000000]);
  assert.deepEqual(sheets[4].rows[0], ["TRX-1", "Toyota Avanza", "Pembeli Satu", "Budi", "1 Des 2026", "2 Des 2026", "10 Des 2026", "12 Des 2026", "20 Des 2026", "Unit diserahkan"]);
  assert.deepEqual(sheets[4].rows[1].slice(4), ["", "3 Des 2026", "", "", "", "Diretur"]);
  // Laporan kosong tetap bisa dibuat.
  assert.deepEqual(flowReportWorkbook({}).map((sheet) => sheet.rows.length), [1, 1, 1, 1, 0]);
});

test("unduh Excel: penjualan + klik + alur dalam satu file", () => {
  const sales = { period, summary: { sales_value: 1, sold_count: 1, booking_count: 2, commission_amount: 0 }, affiliates: [], transactions: [] };
  const clicks = { period, summary: { visitors: 5, page_views: 7, booking_count: 2, conversion_rate: 40 }, series: { unit: "day", points: [] }, affiliates: [], cars: [], recent: [] };
  const flowSheets = { summaryRows: flowSummaryRows(flow), sheets: flowReportWorkbook(flow, { marketing: "Marketing" }) };
  const sheets = marketingReportWorkbook(sales, clicks, { marketing: "Marketing", showroom: "Sinar Jaya", flowSheets });
  assert.deepEqual(sheets.map((sheet) => sheet.name), [
    "Ringkasan", "Per Marketing", "Transaksi", "Klik per Marketing", "Klik per Hari", "Mobil Diklik", "Klik Terbaru",
    "Booking Fee", "Dibagikan", "Pelunasan", "Alur per Marketing", "Alur per Transaksi",
  ]);
  assert.deepEqual(sheets[0].rows.slice(-3), [["Total Booking Fee dibayar (Rp)", 8000000], ["Unit diserahkan", 1], ["Komisi dicairkan (Rp)", 1000000]]);
  assert.ok(buildXlsxWorkbook(sheets).length > 0);
  // Tanpa tab alur tetap 7 sheet seperti sebelumnya.
  assert.equal(marketingReportWorkbook(sales, clicks, { marketing: "Marketing" }).length, 7);
});
