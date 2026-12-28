import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanMenuLabel,
  normalizeMenuLabels,
  withMenuLabels,
} from "../public/assets/js/modules/seller/state/sellerMenuLabels.js";

// Master Menu (2026-12-28): nama menu pilihan showroom hanya mengganti nama
// menu dan grup yang punya kunci Master Sidebar; selebihnya tetap.

test("menu names are tidied and only showroom menu keys are kept", () => {
  assert.equal(cleanMenuLabel("  Mobil \t  Kami "), "Mobil Kami");
  assert.equal(cleanMenuLabel("a".repeat(50)).length, 40);
  assert.deepEqual(
    normalizeMenuLabels({ "seller.cars": " Stok ", "seller.billing": "", "admin.users": "Bukan", "seller.group_sales": "Penjualan" }),
    { "seller.cars": "Stok", "seller.group_sales": "Penjualan" },
  );
  assert.deepEqual(normalizeMenuLabels(null), {});
  assert.deepEqual(normalizeMenuLabels([]), {});
});

test("sidebar links take the showroom's names for menus and groups", () => {
  const links = [
    { key: "seller.dashboard", href: "/seller", label: "Dashboard Seller", children: [] },
    {
      key: "seller.group_showroom",
      href: "#",
      label: "Showroom Management",
      children: [
        { key: "seller.cars", href: "/seller/cars", label: "Katalog", children: [] },
        { key: "seller.master_menu", href: "/seller/master-menu", label: "Master Menu", children: [] },
      ],
    },
    { href: "/tasks", label: "Tanpa kunci", children: [] },
  ];

  const renamed = withMenuLabels(links, { "seller.group_showroom": "Kelola Showroom", "seller.cars": "Mobil Kami" });
  assert.equal(renamed[0].label, "Dashboard Seller");
  assert.equal(renamed[1].label, "Kelola Showroom");
  assert.equal(renamed[1].children[0].label, "Mobil Kami");
  assert.equal(renamed[1].children[0].href, "/seller/cars", "Hanya nama yang berubah.");
  assert.equal(renamed[1].children[1].label, "Master Menu");
  assert.equal(renamed[2].label, "Tanpa kunci");
  assert.equal(links[1].children[0].label, "Katalog", "Daftar asli tidak diubah.");
  assert.equal(withMenuLabels(links, {}), links);
});
