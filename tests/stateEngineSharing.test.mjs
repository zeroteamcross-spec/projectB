import test from "node:test";
import assert from "node:assert/strict";

// emit() mengembalikan fokus kolom isian (utils/focusPreservation.js); di
// node cukup dokumen tanpa elemen aktif.
globalThis.document ??= { activeElement: null };
globalThis.HTMLInputElement ??= class {};
globalThis.HTMLTextAreaElement ??= class {};
const { StateEngine, copyAlongPath, isScopedStatePath } = await import("../public/assets/js/state/stateEngine.js");

// A9 audit kecepatan 2026-12-18: patchState() tidak lagi menyalin seluruh
// data. Hanya nilai baru dan objek di sepanjang jalurnya yang disalin.

function engineWithData() {
  return new StateEngine({
    app: { activeRole: "seller", release: { latestVersion: "a" } },
    snapshot: { seller: { cars: { data: [{ id: 1 }, { id: 2 }] } } },
    working: { sellerCars: { list: { data: [{ id: 1 }] } } },
    modules: { notifications: { items: [], unreadCount: 0 }, public: { catalog: { page: 1 } } },
  });
}

test("patchState copies only the objects along the changed path", () => {
  const engine = engineWithData();
  const before = engine.state;

  engine.patchState("working.sellerCars.list", { data: [{ id: 9 }] });
  const after = engine.state;

  assert.notEqual(after, before);
  assert.notEqual(after.working, before.working);
  assert.notEqual(after.working.sellerCars, before.working.sellerCars);
  // Bagian yang tidak berubah dipakai bersama.
  assert.equal(after.snapshot, before.snapshot);
  assert.equal(after.app, before.app);
  assert.equal(after.modules, before.modules);
  // Versi sebelumnya tetap utuh.
  assert.deepEqual(before.working.sellerCars.list, { data: [{ id: 1 }] });
  assert.deepEqual(engine.get("working.sellerCars.list"), { data: [{ id: 9 }] });
});

test("patchState stores a copy, not the caller's object", () => {
  const engine = engineWithData();
  const value = { data: [{ id: 5 }] };

  engine.patchState("working.sellerTransactions.transactions", value);
  value.data.push({ id: 6 });
  value.extra = true;

  assert.deepEqual(engine.get("working.sellerTransactions.transactions"), { data: [{ id: 5 }] });
});

test("copyAlongPath follows setByPath rules for missing and non-object segments", () => {
  const source = { a: { b: 1 }, list: [1, 2], text: "x" };

  const created = copyAlongPath(source, "x.y.z", 3);
  assert.deepEqual(created.x, { y: { z: 3 } });

  const replaced = copyAlongPath(source, "text.inner", 4);
  assert.deepEqual(replaced.text, { inner: 4 });

  const inArray = copyAlongPath(source, "list.1", 9);
  assert.deepEqual(inArray.list, [1, 9]);
  assert.ok(Array.isArray(inArray.list));
  assert.deepEqual(source.list, [1, 2]);
  assert.deepEqual(source, { a: { b: 1 }, list: [1, 2], text: "x" });
});

test("listeners receive the current data and the action name", () => {
  const engine = engineWithData();
  const calls = [];
  engine.subscribe((state, action) => calls.push([state, action]));

  engine.patchState("app.activeRole", "buyer", "auth:set-context");

  assert.equal(calls.length, 2);
  assert.equal(calls[0][1], "state:init");
  assert.equal(calls[1][1], "auth:set-context");
  assert.equal(calls[1][0], engine.state);
  assert.equal(calls[1][0].app.activeRole, "buyer");
});

test("notification updates reach only listeners that ask for them", () => {
  const engine = engineWithData();
  const page = [];
  const notifications = [];
  engine.subscribe((_, action) => page.push(action));
  engine.subscribe((state, action) => notifications.push([action, state.modules.notifications.unreadCount]), { includeScoped: true });

  engine.patchState("modules.notifications", { items: [], unreadCount: 3 }, "notifications:snapshot");
  engine.patchState("modules.notifications.unreadCount", 4, "notifications:read");
  engine.patchState("modules.public.catalog.page", 2, "public:page");
  engine.patchState("modules", { notifications: { unreadCount: 0 } }, "modules:reset");

  assert.deepEqual(page, ["state:init", "public:page", "modules:reset"]);
  assert.deepEqual(notifications.map(([action]) => action), [
    "state:init",
    "notifications:snapshot",
    "notifications:read",
    "public:page",
    "modules:reset",
  ]);
  assert.deepEqual(notifications[2], ["notifications:read", 4]);

  assert.equal(isScopedStatePath("modules.notifications"), true);
  assert.equal(isScopedStatePath("modules.notifications.items"), true);
  assert.equal(isScopedStatePath("modules.notificationsArchive"), false);
  assert.equal(isScopedStatePath("modules"), false);
  assert.equal(isScopedStatePath(""), false);
});

test("whole-state changes still reach every listener", () => {
  const engine = engineWithData();
  const page = [];
  engine.subscribe((_, action) => page.push(action));

  engine.setState({ app: {} }, "state:set");
  engine.resetState("", "state:reset");

  assert.deepEqual(page, ["state:init", "state:set", "state:reset"]);
});

test("a listener removed during an update is not called afterwards", () => {
  const engine = engineWithData();
  const calls = [];
  let unsubscribeSecond = () => {};
  engine.subscribe((_, action) => {
    calls.push(`first:${action}`);
    if (action === "x") {
      unsubscribeSecond();
    }
  });
  unsubscribeSecond = engine.subscribe((_, action) => calls.push(`second:${action}`));

  engine.patchState("app.a", 1, "x");
  engine.patchState("app.a", 2, "y");

  assert.deepEqual(calls, ["first:state:init", "second:state:init", "first:x", "first:y"]);
});

test("getState still returns a detached copy", () => {
  const engine = engineWithData();
  const copy = engine.getState();
  copy.snapshot.seller.cars.data.push({ id: 3 });

  assert.equal(engine.get("snapshot.seller.cars.data").length, 2);
});
