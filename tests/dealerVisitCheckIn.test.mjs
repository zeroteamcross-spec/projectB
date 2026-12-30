import test from "node:test";
import assert from "node:assert/strict";

const { formatCheckInCode, visitDayChip } = await import("../public/assets/js/modules/buyer/components/buyerVisitSchedule.js");
const { normalizeCheckInCode } = await import("../public/assets/js/modules/seller/components/sellerVisitScanner.js");

test("check-in codes are 8 digits shown as 1234-5678 and read back the same way the server does", () => {
  assert.equal(formatCheckInCode("01234567"), "0123-4567");
  assert.equal(normalizeCheckInCode(" 0123-4567 "), "01234567");
  assert.equal(normalizeCheckInCode("0123 4567"), "01234567");
  assert.equal(normalizeCheckInCode("0123456"), null);
  assert.equal(normalizeCheckInCode("012345678"), null);
  // Kode huruf lama tidak berlaku lagi.
  assert.equal(normalizeCheckInCode("ACDFGHJK"), null);
  assert.equal(normalizeCheckInCode("https://carlynk.id"), null);
});

test("visit cards label today, tomorrow, and missed schedules", () => {
  const now = new Date(2027, 0, 2, 9, 0);
  assert.deepEqual(visitDayChip("2027-01-02 10:00:00", now), { label: "Hari ini", tone: "today" });
  assert.deepEqual(visitDayChip("2027-01-03 08:00:00", now), { label: "Besok", tone: "soon" });
  assert.deepEqual(visitDayChip("2027-01-02 08:30:00", now), { label: "Terlewat", tone: "late" });
  assert.equal(visitDayChip("2027-01-09 10:00:00", now), null);
  assert.equal(visitDayChip("", now), null);
});
