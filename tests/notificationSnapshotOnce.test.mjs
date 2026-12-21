// Notifikasi diminta sekali saat aplikasi dibuka (A2 audit kecepatan 2026-12-18).
import { test } from "node:test";
import assert from "node:assert/strict";

// Pengganti sederhana bagian browser yang disentuh modul saat dimuat.
const memory = new Map();
globalThis.document ??= { visibilityState: "visible", addEventListener() {}, removeEventListener() {}, querySelector: () => null };
globalThis.window ??= globalThis;
globalThis.localStorage ??= { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k), key: () => null, length: 0 };
globalThis.sessionStorage ??= globalThis.localStorage;
globalThis.HTMLInputElement ??= class {};
globalThis.HTMLTextAreaElement ??= class {};
globalThis.HTMLSelectElement ??= class {};

test("permintaan notifikasi 'harus baru' tepat sesudah yang lain tiba memakai hasil itu", async () => {
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(url);
    return { ok: true, status: 200, text: async () => JSON.stringify({ success: true, message: "OK", data: { unread_count: 3, items: [] }, meta: {}, errors: [] }) };
  };
  const { appStore } = await import("../public/assets/js/state/store.js");
  const { notificationService, JUST_SYNCED_MS } = await import("../public/assets/js/modules/notifications/services/notificationService.js");
  appStore.patchState("auth", { isAuthenticated: true, role: "buyer", user: { id: 7 } }, "test");

  await notificationService.ensureSnapshot({ force: true, store: appStore });
  assert.equal(calls.length, 1);
  await notificationService.ensureSnapshot({ force: true, store: appStore });
  assert.equal(calls.length, 1, "kedua kalinya (baru tiba) tidak diminta lagi");

  const realNow = Date.now;
  try {
    const later = realNow() + JUST_SYNCED_MS + 10;
    Date.now = () => later;
    await notificationService.ensureSnapshot({ force: true, store: appStore });
    assert.equal(calls.length, 2, "lewat 2 detik: pemeriksaan berkala tetap meminta baru");
  } finally {
    Date.now = realNow;
  }
});
