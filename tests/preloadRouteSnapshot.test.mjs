import assert from "node:assert/strict";
import test from "node:test";
import { PreloadManager } from "../public/assets/js/preload/preloadManager.js";
import { Router } from "../public/assets/js/core/router.js";

// A1 audit kecepatan 2026-12-18: halaman hanya menunggu data awal yang
// dipakainya, dan data awal lain tidak dimuat.

function fakeManager(plans) {
  const calls = [];
  const store = { patchState() {}, get: (key, fallback) => fallback };
  const cache = { read: () => null, write: (key, data) => ({ data, stale: false }) };
  const manager = new PreloadManager({ store, cache, plans });
  const release = {};
  for (const role of Object.keys(plans)) {
    for (const item of plans[role].bootSnapshot) {
      item.loader = () => {
        calls.push(`${role}.${item.key}`);
        return new Promise((resolve) => { release[`${role}.${item.key}`] = () => resolve(item.key); });
      };
    }
  }
  return { manager, calls, release };
}

const plans = () => ({
  public: { bootSnapshot: [{ key: "catalog" }, { key: "masterLocation" }] },
  seller: { bootSnapshot: [{ key: "showroom" }, { key: "cars" }, { key: "masterSidebar", background: true }] },
});

test("ensure loads only the listed keys, once, even when asked twice", async () => {
  const { manager, calls, release } = fakeManager(plans());
  const first = manager.ensure("seller", ["showroom"]);
  const second = manager.ensure("seller", ["showroom"]);
  assert.deepEqual(calls, ["seller.showroom"]);
  release["seller.showroom"]();
  await Promise.all([first, second]);
  assert.deepEqual(calls, ["seller.showroom"]);
});

test("a route waits for its own keys and starts the sidebar menu without waiting for it", async () => {
  const { manager, calls, release } = fakeManager(plans());
  let done = false;
  const waiting = manager.ensureForRoute("seller", ["showroom"]).then(() => { done = true; });
  assert.deepEqual(calls.sort(), ["seller.masterSidebar", "seller.showroom"]);
  release["seller.showroom"]();
  await waiting;
  assert.equal(done, true, "the page must not wait for the sidebar menu");
  assert.ok(!calls.includes("seller.cars"), "data the page does not read is not loaded");
});

test("boot loads the whole plan once and later calls share the same wait", async () => {
  const { manager, calls, release } = fakeManager(plans());
  manager.ensure("seller", ["showroom"]);
  const first = manager.boot("seller");
  const second = manager.boot("seller");
  assert.equal(first, second);
  assert.deepEqual(calls.sort(), ["seller.cars", "seller.masterSidebar", "seller.showroom"]);
  Object.values(release).forEach((resolve) => resolve());
  assert.equal(await first, "seller");
});

function routerWith(manager, role = "seller") {
  return {
    preloadManager: manager,
    store: { get: (key, fallback) => (key === "auth.role" ? role : fallback) },
  };
}

test("router: public pages wait for nothing and load no boot data", async () => {
  const { manager, calls } = fakeManager(plans());
  await Router.prototype.ensureRoleSnapshot.call(routerWith(manager, "public"), { name: "public.showroom.catalog" }, null);
  assert.deepEqual(calls, []);
});

test("router: car detail waits only for the newest-cars list it uses for the early summary", () => {
  const { manager, calls } = fakeManager(plans());
  Router.prototype.ensureRoleSnapshot.call(routerWith(manager, "public"), { name: "public.showroom.car-detail", shell: "public", preload: { snapshot: ["catalog"] } }, null);
  assert.deepEqual(calls, ["public.catalog"]);
});

test("router: the public not-found page still loads the public catalog it shows", () => {
  const { manager, calls } = fakeManager(plans());
  Router.prototype.ensureRoleSnapshot.call(routerWith(manager, "public"), null, null);
  assert.deepEqual(calls.sort(), ["public.catalog", "public.masterLocation"]);
});

test("router: a not-found page inside the seller area only loads the sidebar menu", async () => {
  const { manager, calls } = fakeManager(plans());
  await Router.prototype.ensureRoleSnapshot.call(routerWith(manager), null, { role: "seller" });
  assert.deepEqual(calls, ["seller.masterSidebar"]);
});

test("router: Profil and Notifikasi (no role, app frame) still load the sidebar menu of the signed-in role", async () => {
  const { manager, calls } = fakeManager(plans());
  await Router.prototype.ensureRoleSnapshot.call(routerWith(manager, "seller"), { name: "profile.me", shell: "app" }, null);
  assert.deepEqual(calls, ["seller.masterSidebar"]);

  const visitor = fakeManager(plans());
  await Router.prototype.ensureRoleSnapshot.call(routerWith(visitor.manager, "seller"), { name: "public.showroom.catalog", shell: "public" }, null);
  assert.deepEqual(visitor.calls, [], "public pages have no sidebar, so nothing is loaded");
});

test("router: a seller route loads its declared keys; an undeclared role route loads the whole plan", () => {
  const declared = fakeManager(plans());
  Router.prototype.ensureRoleSnapshot.call(routerWith(declared.manager), { role: ["seller"], preload: { snapshot: ["cars"] } }, null);
  assert.deepEqual(declared.calls.sort(), ["seller.cars", "seller.masterSidebar"]);

  const undeclared = fakeManager(plans());
  Router.prototype.ensureRoleSnapshot.call(routerWith(undeclared.manager), { role: "seller" }, null);
  assert.deepEqual(undeclared.calls.sort(), ["seller.cars", "seller.masterSidebar", "seller.showroom"]);
});

// 2026-12-28: akun berganti tanpa memuat ulang halaman (keluar lalu masuk
// dengan akun lain). Data awal akun sebelumnya tidak boleh terpakai lagi:
// link Marketing Focus Motor sempat memakai alamat showroom akun sebelumnya.
function recordingManager() {
  const state = {};
  const writes = [];
  const store = {
    patchState(path, value) {
      const [root, role, key] = path.split(".");
      state[root] ??= {};
      if (key === undefined) {
        state[root][role] = value;
      } else {
        state[root][role] ??= {};
        state[root][role][key] = value;
      }
    },
    get: (path, fallback) => path.split(".").reduce((node, part) => node?.[part], state) ?? fallback,
  };
  const cache = { read: () => null, write: (key, data) => { writes.push(`${key}=${data}`); return { data, stale: false }; } };
  const answers = { seller: "showroom-lama", public: "katalog" };
  const pending = [];
  const loader = (role) => () => new Promise((resolve) => pending.push(() => resolve(answers[role])));
  const plans = {
    public: { bootSnapshot: [{ key: "catalog", loader: loader("public") }] },
    seller: { bootSnapshot: [{ key: "showroom", loader: loader("seller") }] },
  };
  const manager = new PreloadManager({ store, cache, plans });
  const flush = async () => { while (pending.length) pending.shift()(); await new Promise((resolve) => setTimeout(resolve, 0)); };
  return { manager, store, writes, answers, pending, flush };
}

test("forgetAccountData: the next page loads the new account's data; public data stays", async () => {
  const { manager, store, answers, pending, flush } = recordingManager();
  manager.ensure("seller", ["showroom"]);
  manager.ensure("public", ["catalog"]);
  await flush();
  assert.equal(store.get("snapshot.seller.showroom.data"), "showroom-lama");

  manager.forgetAccountData();
  assert.equal(store.get("snapshot.seller.showroom.data", null), null, "the old account's data is gone at once");
  assert.equal(store.get("snapshot.public.catalog.data"), "katalog", "public data is the same for every account");

  answers.seller = "showroom-baru";
  manager.ensure("seller", ["showroom"]);
  manager.ensure("public", ["catalog"]);
  assert.equal(pending.length, 1, "only the account data is loaded again");
  await flush();
  assert.equal(store.get("snapshot.seller.showroom.data"), "showroom-baru");
});

test("forgetAccountData: data of the old account still on its way is thrown away", async () => {
  const { manager, store, writes, pending, flush } = recordingManager();
  const old = manager.ensure("seller", ["showroom"]);
  manager.forgetAccountData();
  const late = pending.shift();
  late();
  await old;
  assert.equal(store.get("snapshot.seller.showroom", null), null, "not shown");
  assert.deepEqual(writes, [], "not kept on the device either");
  await flush();
});
