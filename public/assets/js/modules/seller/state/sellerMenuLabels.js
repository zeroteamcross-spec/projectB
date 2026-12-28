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
 * Nama terakhir juga disimpan di perangkat per akun + cabang, supaya saat
 * halaman dibuka ulang menu tidak sempat tampil dengan nama awal dulu.
 */
export const SELLER_MENU_LABELS_PATH = "runtime.sellerMenuLabels";
export const SELLER_MENU_LABEL_MAX = 40;
export const SELLER_MASTER_MENU_KEY = "seller.master_menu";
export const SELLER_MASTER_MENU_ROUTE = "/seller/master-menu";
export const SELLER_SHOWROOM_GROUP_KEY = "seller.group_showroom";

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
 * Memasang nama menu untuk akun + cabang $scope: dipakai menu samping,
 * judul halaman yang sedang terbuka, dan disimpan di perangkat.
 */
export function publishMenuLabels(store, scope, rawLabels) {
  const labels = normalizeMenuLabels(rawLabels);
  const current = store?.get?.(SELLER_MENU_LABELS_PATH, null);
  const same = current
    && current.scope === scope
    && JSON.stringify(normalizeMenuLabels(current.labels)) === JSON.stringify(labels);

  if (!same) {
    store?.patchState?.(SELLER_MENU_LABELS_PATH, { scope, labels }, "seller:menu-labels");
  }
  if (scope) {
    writeCachedMenuLabels(scope, labels);
  }
  refreshMenuTitles(labels);
}

export function readCachedMenuLabels(scope) {
  try {
    const raw = window.localStorage?.getItem(CACHE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.scope === scope ? normalizeMenuLabels(parsed.labels) : null;
  } catch (error) {
    // Storage bisa tidak tersedia (private browsing) atau isinya rusak.
    return null;
  }
}

function writeCachedMenuLabels(scope, labels) {
  try {
    window.localStorage?.setItem(CACHE_STORAGE_KEY, JSON.stringify({ scope, labels }));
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
