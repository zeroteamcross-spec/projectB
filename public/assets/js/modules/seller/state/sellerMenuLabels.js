import { activeShowroom } from "./activeShowroom.js";

/**
 * Master Menu (keputusan pemilik produk 2026-12-28): nama menu pilihan
 * showroom yang sedang dikelola. Setiap showroom (cabang) bisa berbeda.
 *
 * Nama datang bersama data showroom milik sendiri (menu_labels di
 * GET /api/showrooms/me dan /api/showrooms/{id}/mine) lewat
 * createSellerHeaderColorSync, lalu dipakai menu samping (layout/sidebar.js)
 * dan judul halaman showroom (menuTitleNode). Hanya nama: isi halaman,
 * tombol, dan teks lain tetap memakai nama awal.
 *
 * Sejak tugas 077 (2026-12-28) showroom juga bisa menyembunyikan menu yang
 * tidak dipakai (hidden_menus, mis. Inspeksi) dari menu samping pemilik dan
 * stafnya. Hanya menunya; halamannya tetap ada. Master Menu selalu tampil.
 *
 * Nama dan menu tersembunyi terakhir juga disimpan di perangkat per akun +
 * cabang, supaya saat halaman dibuka ulang menu tidak sempat tampil dengan
 * nama awal atau menu yang sudah disembunyikan.
 */
export const SELLER_MENU_LABELS_PATH = "runtime.sellerMenuLabels";
export const SELLER_MENU_LABEL_MAX = 40;
export const SELLER_MASTER_MENU_KEY = "seller.master_menu";
export const SELLER_MASTER_MENU_ROUTE = "/seller/master-menu";
export const SELLER_SHOWROOM_GROUP_KEY = "seller.group_showroom";
// WA Gateway (2026-12-28): sambungkan nomor WhatsApp showroom lewat QR.
export const SELLER_WA_GATEWAY_KEY = "seller.wa_gateway";
export const SELLER_WA_GATEWAY_ROUTE = "/seller/wa-gateway";
export const SELLER_INSPECTION_MENU_KEY = "seller.inspection";
export const SELLER_MASTER_INSPECTION_MENU_KEY = "seller.master_inspection";

/**
 * Menu yang ikut tersembunyi bersama menu lain (2026-12-28): Inspeksi
 * disembunyikan = Master Inspeksi ikut; Inspeksi tampil lagi = Master
 * Inspeksi ikut tampil. Master Inspeksi tetap bisa disembunyikan sendiri.
 * Aturan yang sama di ShowroomMenuLabelService::FOLLOWING_MENUS.
 */
const FOLLOWING_MENUS = {
  [SELLER_INSPECTION_MENU_KEY]: [SELLER_MASTER_INSPECTION_MENU_KEY],
};

/** Menu yang ikut tersembunyi bila $key disembunyikan. */
export function menusFollowing(key) {
  return FOLLOWING_MENUS[key] ?? [];
}

/** Menu yang diikuti $key (mis. Inspeksi untuk Master Inspeksi), atau null. */
export function menuLeader(key) {
  return Object.keys(FOLLOWING_MENUS).find((leader) => FOLLOWING_MENUS[leader].includes(key)) ?? null;
}

const KEY_PATTERN = /^seller\.[a-z0-9_]{1,60}$/;
const CACHE_STORAGE_KEY = "carlynk.sellerMenuLabels.v1";
const TITLE_SELECTOR = "[data-seller-menu-key]";

/** Nama yang dipakai: kunci menu Master Sidebar => nama, tanpa nama kosong. */
export function normalizeMenuLabels(raw) {
  if (!raw || typeof raw !== "object") {
    return {};
  }

  const labels = {};
  Object.keys(raw).sort().forEach((key) => {
    if (!KEY_PATTERN.test(key)) {
      return;
    }
    const label = cleanMenuLabel(raw[key]);
    if (label) {
      labels[key] = label;
    }
  });
  return labels;
}

/** Spasi berlebih dirapikan, sama seperti ShowroomMenuLabelService di server. */
export function cleanMenuLabel(value) {
  return String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SELLER_MENU_LABEL_MAX);
}

/** Akun + cabang yang sedang dikelola; nama menu berlaku untuk pasangan ini. */
export function menuLabelScope(store) {
  const userId = store?.get?.("auth.user.id", "") ?? "";
  return `${userId}:${activeShowroom.id() ?? ""}`;
}

export function currentMenuLabels(store) {
  return normalizeMenuLabels(store?.get?.(`${SELLER_MENU_LABELS_PATH}.labels`, null));
}

/**
 * Kunci menu yang disembunyikan: tanpa kembar, urut, tanpa Master Menu
 * (halaman tempat menampilkannya lagi), dan ditambah menu yang ikut
 * tersembunyi (FOLLOWING_MENUS).
 */
export function normalizeHiddenMenus(raw) {
  if (!Array.isArray(raw)) {
    return [];
  }
  const keys = new Set(raw.filter((key) => typeof key === "string"
    && KEY_PATTERN.test(key)
    && key !== SELLER_MASTER_MENU_KEY));
  [...keys].forEach((key) => menusFollowing(key).forEach((follower) => keys.add(follower)));
  return [...keys].sort();
}

export function currentHiddenMenus(store) {
  return normalizeHiddenMenus(store?.get?.(`${SELLER_MENU_LABELS_PATH}.hidden`, null));
}

export function isMenuHidden(store, key) {
  return currentHiddenMenus(store).includes(key);
}

/** Menu yang boleh disembunyikan: menu biasa (bukan grup), selain Master Menu. */
export function canHideMenu(link) {
  return Boolean(link?.key) && link.key !== SELLER_MASTER_MENU_KEY && !(link.children?.length);
}

/**
 * Membuang menu yang disembunyikan showroom. Hanya menu biasa yang dibuang;
 * grup hilang sendiri bila semua menunya disembunyikan.
 */
export function withoutHiddenMenus(links, hidden) {
  const hiddenKeys = new Set(normalizeHiddenMenus(hidden));
  if (!hiddenKeys.size) {
    return links;
  }

  return (Array.isArray(links) ? links : []).flatMap((link) => {
    const children = Array.isArray(link?.children) ? link.children : [];
    if (!children.length) {
      return canHideMenu(link) && hiddenKeys.has(link.key) ? [] : [link];
    }
    const shown = withoutHiddenMenus(children, [...hiddenKeys]);
    if (!shown.length) {
      return [];
    }
    return [shown.length === children.length ? link : { ...link, children: shown }];
  });
}

export function menuLabel(store, key, fallback) {
  return (key && currentMenuLabels(store)[key]) || fallback;
}

/** Mengganti nama menu dan grup yang punya nama pilihan showroom. */
export function withMenuLabels(links, labels) {
  if (!labels || !Object.keys(labels).length) {
    return links;
  }

  return (Array.isArray(links) ? links : []).map((link) => {
    const label = link?.key ? labels[link.key] : "";
    const children = Array.isArray(link?.children) && link.children.length
      ? withMenuLabels(link.children, labels)
      : link?.children;
    return { ...link, ...(label ? { label } : {}), children };
  });
}

/**
 * Memasang nama menu dan menu tersembunyi untuk akun + cabang $scope:
 * dipakai menu samping, judul halaman yang sedang terbuka, dan disimpan di
 * perangkat.
 */
export function publishMenuLabels(store, scope, rawLabels, rawHidden = []) {
  const labels = normalizeMenuLabels(rawLabels);
  const hidden = normalizeHiddenMenus(rawHidden);
  const current = store?.get?.(SELLER_MENU_LABELS_PATH, null);
  const same = current
    && current.scope === scope
    && JSON.stringify(normalizeMenuLabels(current.labels)) === JSON.stringify(labels)
    && JSON.stringify(normalizeHiddenMenus(current.hidden)) === JSON.stringify(hidden);

  if (!same) {
    store?.patchState?.(SELLER_MENU_LABELS_PATH, { scope, labels, hidden }, "seller:menu-labels");
  }
  if (scope) {
    writeCachedMenuSettings(scope, labels, hidden);
  }
  refreshMenuTitles(labels);
}

/** Nama dan menu tersembunyi terakhir di perangkat ini, atau null. */
export function readCachedMenuSettings(scope) {
  try {
    const raw = window.localStorage?.getItem(CACHE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.scope === scope
      ? { labels: normalizeMenuLabels(parsed.labels), hidden: normalizeHiddenMenus(parsed.hidden) }
      : null;
  } catch (error) {
    // Storage bisa tidak tersedia (private browsing) atau isinya rusak.
    return null;
  }
}

function writeCachedMenuSettings(scope, labels, hidden) {
  try {
    window.localStorage?.setItem(CACHE_STORAGE_KEY, JSON.stringify({ scope, labels, hidden }));
  } catch (error) {
    // Tidak tersimpan di perangkat: nama tetap datang dari server.
  }
}

/**
 * Judul halaman (atau bagian judul) yang mengikuti nama menu pilihan
 * showroom. $fallback = teks bila showroom belum memberi nama sendiri.
 */
export function menuTitleNode(store, tagName, className, key, fallback) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  element.dataset.sellerMenuKey = key;
  element.dataset.sellerMenuFallback = fallback;
  element.textContent = menuLabel(store, key, fallback);
  return element;
}

function refreshMenuTitles(labels) {
  if (typeof document === "undefined") {
    return;
  }
  document.querySelectorAll(TITLE_SELECTOR).forEach((element) => {
    const text = labels[element.dataset.sellerMenuKey] || element.dataset.sellerMenuFallback || "";
    if (element.textContent !== text) {
      element.textContent = text;
    }
  });
}
