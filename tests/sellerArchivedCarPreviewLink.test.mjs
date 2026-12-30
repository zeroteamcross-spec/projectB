import assert from "node:assert/strict";
import test from "node:test";
import { loadSellerCarPreview } from "../public/assets/js/modules/public/services/carPreviewService.js";

// Pratinjau mobil yang sudah dikeluarkan dari listing, dibuka tanpa
// ?status=archived (tautan disalin atau dibuka langsung).

const archivedCar = { id: 41, listing_status: "archived", inspection_summary_status: "not_checked" };
const notFound = () => Object.assign(new Error("not found"), { status: 404 });

function resources({ archived = [], archivedListError = null, detailError = notFound() } = {}) {
  return {
    cars: {
      async sellerDetail() { throw detailError; },
      async sellerList() {
        if (archivedListError) throw archivedListError;
        return { cars: archived, meta: { total: archived.length } };
      },
    },
    images: { async listByCar() { return [{ id: 1 }]; } },
    inspections: { async byCar() { return null; }, async files() { return { files: [] }; } },
  };
}

test("an archived car opened without ?status=archived is found in the archived list", async () => {
  const result = await loadSellerCarPreview("41", resources({ archived: [archivedCar] }));
  assert.equal(result.status, "ready");
  assert.equal(result.detail.car.listing_status, "archived");
  assert.equal(result.detail.images.length, 1);
});

test("a 404 car that is not in the archived list stays not-found", async () => {
  const result = await loadSellerCarPreview("41", resources());
  assert.deepEqual(result, { status: "not_found" });
});

test("a failing archived lookup after a 404 is a server error, not not-found", async () => {
  const result = await loadSellerCarPreview("41", resources({ archivedListError: Object.assign(new Error("unavailable"), { status: 503 }) }));
  assert.equal(result.status, "error");
  assert.equal(result.code, "server");
});

test("a non-404 detail failure does not search the archive", async () => {
  let searched = false;
  const r = resources({ detailError: Object.assign(new Error("down"), { status: 503 }) });
  r.cars.sellerList = async () => { searched = true; return { cars: [archivedCar], meta: { total: 1 } }; };
  const result = await loadSellerCarPreview("41", r);
  assert.equal(result.status, "error");
  assert.equal(searched, false);
});
