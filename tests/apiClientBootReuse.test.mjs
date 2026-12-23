// Jawaban dari masa mulai aplikasi dipakai lagi oleh halaman pertama (audit buyer 2026-12-23, A dan C).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ApiClient, NAVIGATION_WINDOW_MS, REUSE_RESPONSE_MS } from "../public/assets/js/core/apiClient.js";

const ok = (data) => JSON.stringify({ success: true, message: "OK", data, meta: {}, errors: [] });

function setup() {
  const calls = [];
  const pending = [];
  let version = 0;
  const fetchImpl = (url, options) => {
    calls.push({ url, method: options.method });
    version += 1;
    const body = ok({ url, version });
    return new Promise((resolve) => pending.push(() => resolve({ ok: true, status: 200, text: async () => body })));
  };
  const clock = { t: 1000 };
  const api = new ApiClient({ baseUrl: "/api", fetchImpl, now: () => clock.t, fixedCache: null });
  return { api, calls, clock, respondAll: () => pending.splice(0).forEach((respond) => respond()) };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

test("GET saat aplikasi mulai dipakai lagi oleh halaman pertama walau lebih tua dari batas biasa", async () => {
  const { api, calls, clock, respondAll } = setup();
  api.beginBoot();
  const early = api.get("/showrooms/slugs/a/validate");
  await flush();
  respondAll();
  await early;

  clock.t += REUSE_RESPONSE_MS + 1500;
  api.beginNavigation();
  const page = await api.get("/showrooms/slugs/a/validate");
  assert.equal(calls.length, 1, "dipakai lagi");
  assert.equal(page.data.version, 1);
});

test("jawaban masa mulai yang baru tiba sesudah halaman pertama mulai dibuka tetap dipakai", async () => {
  const { api, calls, clock, respondAll } = setup();
  api.beginBoot();
  const early = api.get("/cars/31");
  await flush();
  api.beginNavigation();
  respondAll();
  await early;
  clock.t += REUSE_RESPONSE_MS + 1000;
  await api.get("/cars/31");
  assert.equal(calls.length, 1);
});

test("jawaban masa mulai tidak dipakai lagi sesudah batasnya atau di halaman berikutnya", async () => {
  const late = setup();
  late.api.beginBoot();
  const first = late.api.get("/cars/31");
  await flush();
  late.respondAll();
  await first;
  late.api.beginNavigation();
  late.clock.t += NAVIGATION_WINDOW_MS + 1;
  const after = late.api.get("/cars/31");
  await flush();
  assert.equal(late.calls.length, 2, "lewat batas: diminta baru");
  late.respondAll();
  await after;

  const next = setup();
  next.api.beginBoot();
  const boot = next.api.get("/cars/31");
  await flush();
  next.respondAll();
  await boot;
  next.api.beginNavigation();
  next.api.beginNavigation();
  const second = next.api.get("/cars/31");
  await flush();
  assert.equal(next.calls.length, 2, "halaman kedua: diminta baru");
  next.respondAll();
  await second;
});

test("perubahan data dan { fresh: true } tetap meminta jawaban baru di masa mulai", async () => {
  const { api, calls, respondAll } = setup();
  api.beginBoot();
  const early = api.get("/profile");
  await flush();
  respondAll();
  await early;
  api.beginNavigation();
  const fresh = api.get("/profile", { fresh: true });
  await flush();
  assert.equal(calls.length, 2);
  respondAll();
  await fresh;
  const write = api.post("/affiliate/clicks", {});
  await flush();
  respondAll();
  await write;
  const afterWrite = api.get("/profile");
  await flush();
  assert.equal(calls.length, 4, "sesudah perubahan diminta baru");
  respondAll();
  await afterWrite;
});

test("aplikasi memulai masa mulai lalu mengirim permintaan awal rute pertama", () => {
  const read = (path) => readFileSync(new URL(`../public/assets/js/${path}`, import.meta.url), "utf8");
  const app = read("core/app.js");
  const bootstrap = app.slice(app.indexOf("async bootstrap()"), app.indexOf("async bootstrap()") + 400);
  assert.match(bootstrap, /apiClient\.beginBoot\(\);/);
  const prefetch = app.slice(app.indexOf("prefetchInitialRoute() {"), app.indexOf("prefetchInitialRoute() {") + 1200);
  assert.match(prefetch, /prefetchPublishedStyles\(location\.path\)/);
  assert.match(prefetch, /route\.early\(\{ params: match\.params \?\? \{\}, query: location\.query \}\)/);
  assert.match(prefetch, /earlyBuyerShowroom\(\)/);
  const routes = read("modules/public/routes.js");
  for (const call of ["earlyShowroomCatalog(params.slug)", "earlyCarDetail(params.id)", "earlyCarDetail(query.car_id)", "earlyMarketingCatalog(params.slug, params.marketingSlug)"]) {
    assert.ok(routes.includes(call), call);
  }
});
