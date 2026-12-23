import assert from "node:assert/strict";
import test from "node:test";

// Jendela tiruan: host, peta host peran, dan localStorage (showroom terakhir).
const storage = new Map();
globalThis.window = {
  location: { hostname: "carlynk.id", host: "carlynk.id", pathname: "/buyer" },
  __PROJECTB_ROLE_HOSTS__: { default: "carlynk.id", admin: "admin.carlynk.id", seller: "showroom.carlynk.id", affiliate: "marketing.carlynk.id" },
  __PROJECTB_CUSTOM_DOMAIN_SHOWROOM_SLUG__: "",
  localStorage: {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key),
  },
};

const { createRoleGuard, GUEST_BUYER_BLOCKED_ROUTE } = await import("../public/assets/js/core/roleGuard.js");

const LAST_VIEWED = "projectB:public:last-viewed-context";
const guest = createRoleGuard({ auth: { isAuthenticated: () => false, user: () => null, role: () => "public" } });
const buyerRoute = { name: "buyer.dashboard", path: "/buyer", role: "buyer" };
const profileRoute = { name: "profile", path: "/profile", authRequired: true };
const sellerRoute = { name: "seller.dashboard", path: "/seller", role: "seller" };

function setHost(host) {
  window.location.hostname = host;
  window.location.host = host;
}

test("tamu tanpa riwayat showroom: halaman tidak dapat diakses, alamat tetap", () => {
  storage.clear();
  setHost("carlynk.id");
  for (const [route, path] of [[buyerRoute, "/buyer"], [buyerRoute, "/buyer/transactions/96"], [profileRoute, "/profile"], [profileRoute, "/notifications"]]) {
    const access = guest({ route, location: { path, query: {} } });
    assert.equal(access.type, "allow", path);
    assert.equal(access.route, GUEST_BUYER_BLOCKED_ROUTE, path);
    assert.equal(access.route.shell, "public");
    assert.equal(typeof access.route.page.load, "function");
  }
});

test("tamu yang pernah membuka showroom: ke login showroom itu", () => {
  storage.set(LAST_VIEWED, JSON.stringify({ path: "/hakim-mobilindo" }));
  setHost("carlynk.id");
  assert.deepEqual(
    [guest({ route: buyerRoute, location: { path: "/buyer", query: {} } }).path, guest({ route: profileRoute, location: { path: "/profile", query: {} } }).path],
    ["/hakim-mobilindo/login?from=%2Fbuyer", "/hakim-mobilindo/login?from=%2Fprofile"],
  );
  // Tautan marketing "/{showroom}/{marketing}": showroom-nya.
  storage.set(LAST_VIEWED, JSON.stringify({ path: "/hakim-mobilindo/budi" }));
  assert.equal(guest({ route: buyerRoute, location: { path: "/buyer/favorites", query: {} } }).path, "/hakim-mobilindo/login?from=%2Fbuyer%2Ffavorites");
});

test("tautan marketing lama tanpa showroom dianggap belum pernah membuka showroom", () => {
  storage.set(LAST_VIEWED, JSON.stringify({ path: "/af/budi" }));
  setHost("carlynk.id");
  assert.equal(guest({ route: buyerRoute, location: { path: "/buyer", query: {} } }).route, GUEST_BUYER_BLOCKED_ROUTE);
});

test("di luar halaman akun pembeli dan di host khusus peran tidak berubah", () => {
  storage.clear();
  setHost("carlynk.id");
  const seller = guest({ route: sellerRoute, location: { path: "/seller", query: {} } });
  assert.equal(seller.type, "redirect");
  assert.notEqual(seller.route, GUEST_BUYER_BLOCKED_ROUTE);
  setHost("showroom.carlynk.id");
  const onSellerHost = guest({ route: profileRoute, location: { path: "/profile", query: {} } });
  assert.equal(onSellerHost.type, "redirect");
  assert.match(onSellerHost.path, /from=%2Fprofile/);
  setHost("carlynk.id");
});

test("tujuan kembali login showroom hanya halaman akun pembeli", async () => {
  const { isBuyerAccountReturnPath } = await import("../public/assets/js/core/roleGuard.js");
  for (const ok of ["/buyer", "/buyer/transactions/96", "/profile", "/notifications"]) assert.equal(isBuyerAccountReturnPath(ok), true, ok);
  for (const bad of ["", "//evil.example", "https://evil.example/buyer", "/seller", "/admin", "/buyerx", "/profile/x", undefined]) assert.equal(isBuyerAccountReturnPath(bad), false, String(bad));
});

test("pembeli yang sudah login tetap masuk", () => {
  storage.clear();
  const buyer = createRoleGuard({ auth: { isAuthenticated: () => true, user: () => ({ role: "buyer", session_showroom_slug: "hakim-mobilindo" }), role: () => "buyer" } });
  const access = buyer({ route: buyerRoute, location: { path: "/buyer", query: {} } });
  assert.equal(access.type, "allow");
  assert.equal(access.route, buyerRoute);
});
