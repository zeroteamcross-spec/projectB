import assert from "node:assert/strict";
import test from "node:test";
import {
  canHideMenu,
  cleanMenuLabel,
  menuLeader,
  menusFollowing,
  normalizeHiddenMenus,
  normalizeMenuLabels,
  withMenuLabels,
  withoutHiddenMenus,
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

// Tugas 077 (2026-12-28): showroom bisa menyembunyikan menu dari menu
// samping. Master Menu selalu tampil; grup hilang bila semua menunya
// disembunyikan.
test("hidden menu keys are tidied and never include Master Menu", () => {
  assert.deepEqual(
    normalizeHiddenMenus(["seller.inspection", "seller.cars", "seller.inspection", "seller.master_menu", "admin.users", 7, null]),
    ["seller.cars", "seller.inspection", "seller.master_inspection"],
  );
  assert.deepEqual(normalizeHiddenMenus(null), []);
  assert.deepEqual(normalizeHiddenMenus({ "seller.cars": true }), []);
  assert.equal(canHideMenu({ key: "seller.inspection", children: [] }), true);
  assert.equal(canHideMenu({ key: "seller.master_menu", children: [] }), false);
  assert.equal(canHideMenu({ key: "seller.group_showroom", children: [{ key: "seller.cars" }] }), false);
  assert.equal(canHideMenu({ href: "/tasks", children: [] }), false);
});

// 2026-12-28: Inspeksi disembunyikan = Master Inspeksi ikut; Master
// Inspeksi tetap bisa disembunyikan sendiri.
test("hiding Inspeksi also hides Master Inspeksi, not the other way round", () => {
  assert.deepEqual(normalizeHiddenMenus(["seller.inspection"]), ["seller.inspection", "seller.master_inspection"]);
  assert.deepEqual(normalizeHiddenMenus(["seller.master_inspection"]), ["seller.master_inspection"]);
  assert.deepEqual(menusFollowing("seller.inspection"), ["seller.master_inspection"]);
  assert.deepEqual(menusFollowing("seller.cars"), []);
  assert.equal(menuLeader("seller.master_inspection"), "seller.inspection");
  assert.equal(menuLeader("seller.inspection"), null);

  const links = [{
    key: "seller.group_showroom",
    href: "#",
    label: "Showroom Management",
    children: [
      { key: "seller.cars", href: "/seller/cars", label: "Katalog", children: [] },
      { key: "seller.inspection", href: "/seller/inspection", label: "Inspeksi", children: [] },
      { key: "seller.master_inspection", href: "/seller/master-inspection", label: "Master Inspeksi", children: [] },
    ],
  }];
  assert.deepEqual(withoutHiddenMenus(links, ["seller.inspection"])[0].children.map((link) => link.label), ["Katalog"]);
  assert.deepEqual(withoutHiddenMenus(links, ["seller.master_inspection"])[0].children.map((link) => link.label), ["Katalog", "Inspeksi"]);
});

test("sidebar links drop hidden menus, and a group whose menus are all hidden", () => {
  const links = [
    { key: "seller.group_main", href: "#", label: "Main", children: [{ key: "seller.dashboard", href: "/seller", label: "Dashboard", children: [] }] },
    {
      key: "seller.group_showroom",
      href: "#",
      label: "Showroom Management",
      children: [
        { key: "seller.cars", href: "/seller/cars", label: "Katalog", children: [] },
        { key: "seller.inspection", href: "/seller/inspection", label: "Inspeksi", children: [] },
        { key: "seller.master_menu", href: "/seller/master-menu", label: "Master Menu", children: [] },
      ],
    },
    { key: "seller.transactions", href: "/seller/transactions", label: "Transaksi", children: [] },
    { href: "/tasks", label: "Tanpa kunci", children: [] },
  ];

  const shown = withoutHiddenMenus(links, ["seller.inspection", "seller.dashboard", "seller.transactions", "seller.master_menu", "seller.group_showroom"]);
  assert.deepEqual(shown.map((link) => link.label), ["Showroom Management", "Tanpa kunci"]);
  assert.deepEqual(shown[0].children.map((link) => link.label), ["Katalog", "Master Menu"], "Master Menu tetap ada; kunci grup diabaikan.");
  assert.equal(links[1].children.length, 3, "Daftar asli tidak diubah.");
  assert.equal(withoutHiddenMenus(links, []), links);
});
