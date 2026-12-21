// Permintaan data ganda dan data tetap di browser (A2 audit kecepatan 2026-12-18).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ApiClient, NAVIGATION_WINDOW_MS, REUSE_RESPONSE_MS } from "../public/assets/js/core/apiClient.js";
import { FIXED_DATA_TTL_MS, createFixedDataCache, isFixedDataUrl } from "../public/assets/js/core/fixedDataCache.js";

const ok = (data) => JSON.stringify({ success: true, message: "OK", data, meta: {}, errors: [] });

function fakeServer() {
  const calls = [];
  let version = 0;
  const pending = [];
  const fetchImpl = (url, options) => {
    calls.push({ url, method: options.method, signal: options.signal });
    version += 1;
    const body = ok({ url, version });
    return new Promise((resolve, reject) => {
      const respond = () => resolve({ ok: true, status: 200, text: async () => body });
      pending.push(respond);
      options.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")), { once: true });
    });
  };
  return {
    calls,
    fetchImpl,
    respondAll() {
      pending.splice(0).forEach((respond) => respond());
    },
  };
}

function memoryStorage() {
  const map = new Map();
  return {
    get length() { return map.size; },
    key: (index) => [...map.keys()][index] ?? null,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

function client({ clock = { t: 1000 }, storage = memoryStorage() } = {}) {
  const server = fakeServer();
  const fixedCache = createFixedDataCache({ storage, now: () => clock.t });
  const api = new ApiClient({ fetchImpl: server.fetchImpl, now: () => clock.t, fixedCache });
  return { api, server, clock, fixedCache, storage };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

test("GET yang sama selagi belum selesai memakai satu permintaan, tiap pemanggil dapat salinan sendiri", async () => {
  const { api, server } = client();
  const first = api.get("/showrooms/me");
  const second = api.get("/showrooms/me");
  await flush();
  assert.equal(server.calls.length, 1);
  server.respondAll();
  const [a, b] = await Promise.all([first, second]);
  assert.deepEqual(a, b);
  assert.notEqual(a, b, "bukan objek yang sama");
  a.data.version = 99;
  assert.equal(b.data.version, 1, "mengubah salinan satu pemanggil tidak mengubah yang lain");
});

test("alamat berbeda dan permintaan selain GET tidak pernah dibagi", async () => {
  const { api, server } = client();
  api.get("/showrooms/me");
  api.get("/showrooms/me?x=1");
  api.post("/showrooms/me", { a: 1 });
  api.post("/showrooms/me", { a: 1 });
  await flush();
  assert.equal(server.calls.length, 4);
  server.respondAll();
});

test("selama halaman dibuka, jawaban yang baru tiba dipakai lagi; setelah itu diminta baru", async () => {
  const { api, server, clock } = client();
  api.beginNavigation();
  const first = api.get("/showrooms/me");
  await flush();
  server.respondAll();
  await first;

  clock.t += REUSE_RESPONSE_MS - 1;
  const reused = await api.get("/showrooms/me");
  assert.equal(server.calls.length, 1, "dipakai lagi");
  assert.equal(reused.data.version, 1);

  clock.t += 2;
  const later = api.get("/showrooms/me");
  await flush();
  assert.equal(server.calls.length, 2, "lewat batas: diminta baru");
  server.respondAll();
  await later;
});

test("di luar waktu membuka halaman, jawaban tidak dipakai lagi", async () => {
  const { api, server, clock } = client();
  api.beginNavigation();
  clock.t += NAVIGATION_WINDOW_MS + 1;
  const first = api.get("/showrooms/me");
  await flush();
  server.respondAll();
  await first;
  const second = api.get("/showrooms/me");
  await flush();
  assert.equal(server.calls.length, 2);
  server.respondAll();
  await second;
});

test("perubahan (POST/PATCH) dan { fresh: true } selalu memakai jawaban baru", async () => {
  const { api, server } = client();
  api.beginNavigation();
  const first = api.get("/showrooms/me");
  await flush();
  server.respondAll();
  await first;

  const fresh = api.get("/showrooms/me", { fresh: true });
  await flush();
  assert.equal(server.calls.length, 2, "fresh meminta baru");
  server.respondAll();
  await fresh;

  const write = api.patch("/showrooms/me", { name: "x" });
  await flush();
  server.respondAll();
  await write;
  const afterWrite = api.get("/showrooms/me");
  await flush();
  assert.equal(server.calls.length, 4, "sesudah perubahan diminta baru");
  server.respondAll();
  await afterWrite;
});

test("halaman baru mulai dibuka: jawaban halaman sebelumnya tidak dipakai", async () => {
  const { api, server } = client();
  api.beginNavigation();
  const first = api.get("/showrooms/me");
  await flush();
  server.respondAll();
  await first;
  api.beginNavigation();
  const next = api.get("/showrooms/me");
  await flush();
  assert.equal(server.calls.length, 2);
  server.respondAll();
  await next;
});

test("pembatalan oleh satu pemanggil tidak membatalkan pemanggil lain", async () => {
  const { api, server } = client();
  const controller = new AbortController();
  const cancelled = api.get("/cities", { signal: controller.signal });
  const kept = api.get("/cities");
  await flush();
  controller.abort();
  await assert.rejects(cancelled, (error) => error.name === "AbortError");
  assert.equal(server.calls[0].signal.aborted, false, "masih ada yang menunggu");
  server.respondAll();
  assert.equal((await kept).data.version, 1);
});

test("semua pemanggil membatalkan: permintaannya ikut dibatalkan", async () => {
  const { api, server } = client();
  const one = new AbortController();
  const two = new AbortController();
  const a = api.get("/cities", { signal: one.signal });
  const b = api.get("/cities", { signal: two.signal });
  await flush();
  one.abort();
  two.abort();
  await assert.rejects(a, (error) => error.name === "AbortError");
  await assert.rejects(b, (error) => error.name === "AbortError");
  assert.equal(server.calls[0].signal.aborted, true);
  const again = api.get("/cities");
  await flush();
  assert.equal(server.calls.length, 2, "permintaan berikutnya dikirim baru");
  server.respondAll();
  await again;
});

test("galat server tetap sampai ke setiap pemanggil dan tidak disimpan", async () => {
  const calls = [];
  const api = new ApiClient({
    now: () => 1000,
    fixedCache: createFixedDataCache({ storage: memoryStorage() }),
    fetchImpl: async (url) => {
      calls.push(url);
      return { ok: false, status: 500, text: async () => JSON.stringify({ success: false, message: "Rusak", data: null, meta: {}, errors: [] }) };
    },
  });
  api.beginNavigation();
  await assert.rejects(api.get("/showrooms/me"), /Rusak/);
  await assert.rejects(api.get("/showrooms/me"), /Rusak/);
  assert.equal(calls.length, 2, "jawaban gagal tidak dipakai ulang");
});

test("data tetap disimpan 5 menit, hanya untuk alamat yang disetujui", async () => {
  const clock = { t: 1_000_000 };
  const storage = memoryStorage();
  const { api, server } = client({ clock, storage });
  for (const path of ["/master-data/locations.cities", "/master-data/cars.brands", "/master-data/payments.banks", "/sliders?position=public_home&limit=5"]) {
    const first = api.get(path);
    await flush();
    server.respondAll();
    await first;
  }
  assert.equal(server.calls.length, 4);

  clock.t += FIXED_DATA_TTL_MS - 1;
  const cities = await api.get("/master-data/locations.cities");
  const banners = await api.get("/sliders?position=public_home&limit=5");
  assert.equal(server.calls.length, 4, "masih dalam 5 menit: tidak diunduh ulang");
  assert.equal(cities.data.version, 1);
  assert.equal(banners.data.version, 4);

  clock.t += 2;
  const expired = api.get("/master-data/locations.cities");
  await flush();
  assert.equal(server.calls.length, 5, "lewat 5 menit: diunduh ulang");
  server.respondAll();
  await expired;

  assert.equal(isFixedDataUrl("/api/master-data/pricing.plans"), false, "harga paket selalu baru");
  assert.equal(isFixedDataUrl("/api/master-data/payments.subscription_destination"), false, "rekening tujuan selalu baru");
  assert.equal(isFixedDataUrl("/api/master-data/app.sidebar"), false);
  assert.equal(isFixedDataUrl("/api/admin/sliders"), false);
  assert.equal(isFixedDataUrl("/api/master-data/locations.cities"), true);
});

test("admin tidak memakai simpanan, dan perubahan admin menghapus simpanan di browser itu", async () => {
  const clock = { t: 5_000 };
  const storage = memoryStorage();
  const { api, server, fixedCache } = client({ clock, storage });
  const first = api.get("/master-data/cars.brands");
  await flush();
  server.respondAll();
  await first;

  let admin = true;
  fixedCache.setBypass(() => admin);
  const asAdmin = api.get("/master-data/cars.brands");
  await flush();
  assert.equal(server.calls.length, 2, "admin selalu membaca dari server");
  server.respondAll();
  await asAdmin;

  admin = false;
  assert.equal((await api.get("/master-data/cars.brands")).data.version, 2, "simpanan diperbarui dari bacaan admin");

  const save = api.put("/master-data/cars.brands", { value: [] });
  await flush();
  server.respondAll();
  await save;
  assert.equal(storage.length, 0, "menyimpan merek menghapus simpanan merek");

  const sliders = api.get("/sliders?position=landing_hero&limit=5");
  await flush();
  server.respondAll();
  await sliders;
  assert.equal(storage.length, 1);
  const saveSlider = api.post("/admin/sliders", {});
  await flush();
  server.respondAll();
  await saveSlider;
  assert.equal(storage.length, 0, "mengubah banner di admin menghapus simpanan banner");
});

test("router memulai jendela halaman, pemeriksaan status pembayaran selalu baru, admin dilewati", () => {
  const read = (path) => readFileSync(new URL(`../public/assets/js/${path}`, import.meta.url), "utf8");
  const router = read("core/router.js");
  const handleChange = router.slice(router.indexOf("async handleChange()"), router.indexOf("async handleChange()") + 600);
  assert.match(handleChange, /apiClient\.beginNavigation\(\);/);
  assert.match(read("core/app.js"), /fixedDataCache\.setBypass\(\(\) => ADMIN_ROLES\.has\(authStore\.role\(\)\)\)/);
  assert.match(read("core/app.js"), /const ADMIN_ROLES = new Set\(\["admin", "super_admin"\]\);/);
  assert.match(read("ui/composites/subscriptionMidtransPanel.js"), /mineById\(showroomId, \{ fresh: true \}\) : showroomsResource\.mine\(\{ fresh: true \}\)/);
  assert.match(read("modules/seller/components/billingAddons.js"), /showroomsResource\.addons\(\{ fresh: true \}\)/);
  assert.match(read("modules/buyer/pages/paymentStatusPage.js"), /buyerTransactionService\.detail\(context\.params\.id, \{ fresh: true \}\)/);
  assert.equal(read("modules/auth/pages/googleLoginCompletePage.js").split('apiClient.get("/auth/autologin", { fresh: true })').length - 1, 2);
});

test("Langganan: data dimuat sekali walau halaman digambar ulang, dan muat ulang sesudah bayar memakai hasil baru", async () => {
  const { loadOnce } = await import("../public/assets/js/utils/loadOnce.js");
  const state = { loading: new Map() };
  const started = [];
  const applied = [];
  const resolvers = [];
  const load = () => new Promise((resolve) => { started.push(1); resolvers.push(resolve); });
  for (let i = 0; i < 10; i += 1) {
    loadOnce(state, "history", load, (data) => applied.push(data));
  }
  assert.equal(started.length, 1, "sepuluh kali gambar ulang, satu kali dimuat");

  // Pembayaran selesai: penanda lama dilepas, muatan baru dimulai.
  state.loading.delete("history");
  loadOnce(state, "history", load, (data) => applied.push(data));
  assert.equal(started.length, 2);
  resolvers[0]("lama");
  resolvers[1]("baru");
  await flush();
  assert.deepEqual(applied, ["baru"], "hasil yang dimulai sebelum pembayaran tidak dipakai");

  const failing = () => Promise.reject(new Error("x"));
  loadOnce(state, "pricing", failing, () => applied.push("tidak"));
  await flush();
  assert.equal(state.loading.has("pricing"), false, "gagal: boleh dicoba lagi");
});

test("Langganan memakai loadOnce untuk keempat datanya", () => {
  const page = readFileSync(new URL("../public/assets/js/modules/seller/pages/billingPage.js", import.meta.url), "utf8");
  for (const key of ["showroom", "destination", "pricing", "history"]) {
    assert.match(page, new RegExp(`loadOnce\\(state, "${key}"`), key);
  }
  assert.equal(page.split('state.loading.delete("history");').length - 1, 2, "sesudah bayar dan sesudah beli add-on");
});

// Simpan/ubah/hapus: data sebelum perubahan tidak boleh terpakai sesudahnya,
// walau urutan jawaban server berbeda dari urutan permintaan.
function controlledServer() {
  const calls = [];
  let version = 1;
  const fetchImpl = (url, options) => new Promise((resolve) => {
    const call = { url, method: options.method, seen: version };
    call.respond = () => {
      if (options.method !== "GET") {
        version += 1;
      }
      resolve({ ok: true, status: 200, text: async () => ok({ version: call.seen }) });
    };
    calls.push(call);
  });
  return { calls, fetchImpl };
}

function writeClient() {
  const clock = { t: 1000 };
  const server = controlledServer();
  const api = new ApiClient({ fetchImpl: server.fetchImpl, now: () => clock.t, fixedCache: null });
  api.beginNavigation();
  return { api, server };
}

test("memuat ulang sesudah simpan tidak ikut muatan lama yang belum selesai", async () => {
  const { api, server } = writeClient();
  const before = api.get("/seller/cars");
  await flush();
  const save = api.put("/seller/cars/1", {});
  await flush();
  server.calls[1].respond();
  await save;
  const after = api.get("/seller/cars");
  await flush();
  assert.equal(server.calls.length, 3, "muat ulang mengirim permintaan baru");
  server.calls[0].respond();
  server.calls[2].seen = 2;
  server.calls[2].respond();
  assert.equal((await after).data.version, 2);
  await before;
});

test("muatan lama yang selesai selagi simpan berjalan tidak dipakai ulang sesudahnya", async () => {
  const { api, server } = writeClient();
  const before = api.get("/seller/cars");
  await flush();
  const save = api.put("/seller/cars/1", {});
  await flush();
  server.calls[0].respond();
  await before;
  server.calls[1].respond();
  await save;
  const after = api.get("/seller/cars");
  await flush();
  assert.equal(server.calls.length, 3, "muat ulang mengirim permintaan baru");
  server.calls[2].seen = 2;
  server.calls[2].respond();
  assert.equal((await after).data.version, 2);
});

test("simpan yang gagal tetap membuang jawaban yang disimpan", async () => {
  const clock = { t: 1000 };
  const calls = [];
  const api = new ApiClient({
    now: () => clock.t,
    fixedCache: null,
    fetchImpl: async (url, options) => {
      calls.push(options.method);
      if (options.method === "GET") {
        return { ok: true, status: 200, text: async () => ok({ n: calls.length }) };
      }
      return { ok: false, status: 422, text: async () => JSON.stringify({ success: false, message: "Tidak valid", data: null, meta: {}, errors: {} }) };
    },
  });
  api.beginNavigation();
  await api.get("/showrooms/me");
  await assert.rejects(api.put("/showrooms/me", {}));
  await api.get("/showrooms/me");
  assert.deepEqual(calls, ["GET", "PUT", "GET"]);
});
