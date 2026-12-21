import assert from "node:assert/strict";
import test from "node:test";
import { lazyPage, routePageLoader } from "../public/assets/js/core/lazyPage.js";
import { Router } from "../public/assets/js/core/router.js";
import { collectStaticChunks, leadingStaticImports } from "../scripts/release/write-modulepreload.mjs";

// A3 audit kecepatan 2026-12-18: halaman yang jarang dibuka diunduh
// terpisah, saat dibuka.

function fakeWindow() {
  const storage = new Map();
  const assigned = [];
  const idle = [];
  globalThis.window = {
    location: { search: "", assign: (url) => assigned.push(url) },
    sessionStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value)),
    },
    requestIdleCallback: (fn) => idle.push(fn),
  };
  return { assigned, idle, storage };
}

test("a lazy page downloads its code once and then works like a normal page", async () => {
  let imports = 0;
  const Page = lazyPage(async () => { imports++; return { XPage: (ctx) => ({ made: ctx }) }; }, "XPage");
  assert.equal(Page.isLoaded(), false);
  assert.throws(() => Page({}), /sebelum kodenya dimuat/);
  await Promise.all([Page.load(), Page.load()]);
  await Page.load();
  assert.equal(imports, 1, "the code is downloaded once");
  assert.deepEqual(Page({ a: 1 }), { made: { a: 1 } });
});

test("a failed download can be tried again on the next visit", async () => {
  let attempt = 0;
  const Page = lazyPage(async () => {
    attempt++;
    if (attempt === 1) throw new Error("offline");
    return { XPage: () => "ok" };
  }, "XPage");
  await assert.rejects(Page.load(), /offline/);
  await Page.load();
  assert.equal(Page(), "ok");
});

test("a module without the named page is reported, not mounted", async () => {
  const Page = lazyPage(async () => ({ Other: () => null }), "XPage");
  await assert.rejects(Page.load(), /XPage tidak ditemukan/);
});

test("routePageLoader finds the loader on the route or on its page", () => {
  const Page = lazyPage(async () => ({ XPage: () => null }), "XPage");
  const own = () => Promise.resolve();
  assert.equal(routePageLoader({ page: Page }), Page.load);
  assert.equal(routePageLoader({ page: () => Page(), load: own }), own);
  assert.equal(routePageLoader({ page: () => null }), null);
  assert.equal(routePageLoader(null), null);
});

test("router: a normal page needs no download", async () => {
  fakeWindow();
  assert.equal(await Router.prototype.loadRoutePage.call({}, { page: () => null }, { path: "/x" }), true);
});

test("router: a lazy page is ready once its code arrives", async () => {
  fakeWindow();
  const Page = lazyPage(async () => ({ XPage: () => "page" }), "XPage");
  assert.equal(await Router.prototype.loadRoutePage.call({}, { page: Page }, { path: "/daftar-showroom" }), true);
  assert.equal(Page.isLoaded(), true);
});

test("router: failed page code reopens the page once, then tells the visitor", async () => {
  const { assigned } = fakeWindow();
  window.location.search = "?paket=pro";
  const events = [];
  const router = { bus: { emit: (name, payload) => events.push([name, payload.path]) } };
  const route = { name: "public.showroom-register", page: lazyPage(async () => { throw new Error("404"); }, "X") };
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal(await Router.prototype.loadRoutePage.call(router, route, { path: "/daftar-showroom" }), false);
    assert.deepEqual(assigned, ["/daftar-showroom?paket=pro"], "opened again in full, which loads the newest version");
    assert.deepEqual(events, []);

    assert.equal(await Router.prototype.loadRoutePage.call(router, route, { path: "/daftar-showroom" }), false);
    assert.equal(assigned.length, 1, "not reopened again within a minute");
    assert.deepEqual(events, [["route:page-load-error", "/daftar-showroom"]]);
  } finally {
    console.error = originalError;
  }
});

test("router: next pages are downloaded when the browser is idle, not before", async () => {
  const { idle } = fakeWindow();
  let imports = 0;
  const Next = lazyPage(async () => { imports++; return { XPage: () => null }; }, "XPage");
  Router.prototype.prefetchNextPages.call({}, { prefetch: [Next] });
  assert.equal(imports, 0);
  idle.forEach((run) => run());
  await Next.load();
  assert.equal(imports, 1);

  Router.prototype.prefetchNextPages.call({}, { prefetch: () => [] });
  Router.prototype.prefetchNextPages.call({}, {});
  assert.equal(idle.length, 1, "nothing scheduled without next pages");
});

test("build: only leading static imports become download hints", () => {
  const source = 'import{a as b}from"./chunks/chunk-A.js";import"./chunks/chunk-B.js";import*as c from"./chunks/chunk-C.js";const x=()=>import("./chunks/page-D.js");import"./chunks/never.js";';
  assert.deepEqual(leadingStaticImports(source), ["./chunks/chunk-A.js", "./chunks/chunk-B.js", "./chunks/chunk-C.js"]);
});

test("build: chunks imported by chunks are included once", () => {
  const files = {
    "/d/js/app.js": 'import{a}from"./chunks/chunk-A.js";import"./chunks/chunk-B.js";const p=()=>import("./chunks/lazy-L.js");',
    "/d/js/chunks/chunk-A.js": 'import"./chunk-C.js";import"./chunk-B.js";export const a=1;',
    "/d/js/chunks/chunk-B.js": "export const b=1;",
    "/d/js/chunks/chunk-C.js": "export const c=1;",
  };
  const read = (file) => files[file.replace(/\\/g, "/").replace(/^[A-Za-z]:/, "")];
  assert.deepEqual(collectStaticChunks("/d/js/app.js", read).sort(), ["chunks/chunk-A.js", "chunks/chunk-B.js", "chunks/chunk-C.js"]);
});

test("router: when the visitor moves on while page code downloads, only the latest page is shown", async () => {
  fakeWindow();
  globalThis.Node ??= class {};
  window.scrollTo = () => {};
  window.addEventListener = () => {};
  window.history = {};
  let releaseSlow;
  const Slow = lazyPage(() => new Promise((resolve) => { releaseSlow = () => resolve({ SlowPage: () => ({ mount: () => "slow page" }) }); }), "SlowPage");
  const shown = [];
  const router = new Router({
    outlet: () => ({ replaceChildren: (node) => shown.push(node) }),
    store: { patchState() {}, get: (key, fallback) => fallback, destroyWorkingState() {} },
    preloadManager: null,
  });
  router.add({ name: "slow", path: "/daftar-showroom", page: Slow });
  router.add({ name: "fast", path: "/login/seller", page: () => ({ mount: () => "fast page" }) });

  window.location.pathname = "/daftar-showroom";
  const first = router.handleChange();
  window.location.pathname = "/login/seller";
  await router.handleChange();
  releaseSlow();
  await first;

  assert.deepEqual(shown, ["fast page"], "the slower, older page must not cover the newer one");
});
