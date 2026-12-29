import test from "node:test";
import assert from "node:assert/strict";

const { formatCheckInCode, visitDayChip } = await import("../public/assets/js/modules/buyer/components/buyerVisitSchedule.js");
const { normalizeCheckInCode } = await import("../public/assets/js/modules/seller/components/sellerVisitScanner.js");

test("check-in codes are shown as ABCD-EFGH and read back the same way the server does", () => {
  assert.equal(formatCheckInCode("acdfghjk"), "ACDF-GHJK");
  assert.equal(normalizeCheckInCode(" acdf-ghjk "), "ACDFGHJK");
  assert.equal(normalizeCheckInCode("ACDF GHJK"), "ACDFGHJK");
  assert.equal(normalizeCheckInCode("ACDFGHJ"), null);
  // Karakter yang mudah tertukar bukan bagian kode.
  assert.equal(normalizeCheckInCode("ACDFGHJ0"), null);
  assert.equal(normalizeCheckInCode("ACDFGHJS"), null);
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
