/**
 * Menjaga agar tiap peran dibuka dari host yang benar.
 *
 * Petanya datang dari konfigurasi server lewat window.__PROJECTB_ROLE_HOSTS__,
 * bukan dipatok di berkas ini. Sebelumnya dipatok ke garasi-mobil.com, sehingga
 * penjaga ini diam total di domain lain -- termasuk carlynk.id.
 *
 * Bentuk petanya: { default: "carlynk.id", admin: "admin.carlynk.id" }.
 * Peran tanpa host sendiri ikut `default`. Kalau `default` kosong, atau host
 * yang sedang dibuka bukan salah satu host yang terdaftar, penjaga ini tidak
 * melakukan apa pun -- itu yang membuat localhost dan preview tidak terganggu.
 */

import { isBuyerPreviewFrame } from "./buyerPreviewFrame.js";
import { normalizeHost, roleHosts as petaHost } from "./roleHosts.js";

function hostUntukPeran(peta, peran) {
  return peta[peran] || peta.default || null;
}

function hostTerdaftar(peta) {
  return new Set(Object.values(peta));
}

/**
 * `redirected: true` berarti enforceDomainRoute() barusan memanggil
 * locationRef.replace() -- navigasi sungguhan sedang berjalan menuju host
 * lain. locationRef.replace() TIDAK menghentikan eksekusi skrip saat itu
 * juga; kode ini masih terus jalan sampai browser benar-benar berpindah
 * halaman. Pemanggil (app.js) memakai flag ini untuk membatalkan boot SPA
 * sama sekali saat redirect sedang berjalan -- tanpa ini, seluruh app
 * (termasuk halaman login) sempat ter-mount di host yang salah lalu
 * langsung terpotong navigasi, yang terlihat sebagai halaman/form yang
 * berkedip atau muncul dua kali.
 */
export function bindDomainRouteGuard({ locationRef = window.location, windowRef = window } = {}) {
  const redirected = enforceDomainRoute({ locationRef });

  const onNavigate = () => enforceDomainRoute({ locationRef });
  windowRef.addEventListener("popstate", onNavigate);

  return {
    redirected,
    dispose: () => windowRef.removeEventListener("popstate", onNavigate),
  };
}

export function enforceDomainRoute({ locationRef = window.location } = {}) {
  const peta = petaHost();

  if (!peta.default) {
    return false;
  }

  const currentHost = normalizeHost(locationRef.hostname || locationRef.host);

  if (!hostTerdaftar(peta).has(currentHost)) {
    return false;
  }

  const path = currentPath(locationRef);

  if (path === "/admin/tasks") {
    locationRef.replace(`${locationRef.protocol}//${peta.default}/tasks`);
    return true;
  }

  const defaultPath = defaultPathForHost(peta, currentHost);

  if (path === "/" && defaultPath !== null) {
    pindah(locationRef, currentHost, defaultPath);
    return true;
  }

  const hostRole = roleForHost(peta, currentHost);

  if (hostRole && enforceOwnLoginRoute({ locationRef, path, host: currentHost, role: hostRole })) {
    return true;
  }

  // Query dan hash ikut pindah host -- mis. ?from= yang dipasang roleGuard
  // supaya halaman login tahu ke mana kembali sesudah masuk.
  const suffix = `${locationRef.search ?? ""}${locationRef.hash ?? ""}`;
  const target = resolveCrossDomainTarget(`${path}${suffix}`, { locationRef, peta, currentHost });

  if (!target) {
    return false;
  }

  locationRef.replace(target);
  return true;
}

/**
 * Pure resolver -- tidak melakukan redirect sendiri, cuma menghitung ke host
 * mana (kalau ada) `path` seharusnya dibuka. Kembalikan URL tujuan lengkap,
 * atau null kalau host saat ini sudah benar.
 *
 * Dipakai DUA tempat: enforceDomainRoute() di atas (menjaga navigasi lewat
 * back/forward, klik link biasa, atau muat halaman pertama kali) dan
 * navigateTo() di router.js, yang memanggilnya LEBIH DULU sebelum
 * pushState/dispatchEvent(popstate) -- supaya navigasi SPA yang kebetulan
 * menyasar path milik host lain (mis. tombol "Kembali ke Katalog" di
 * halaman login buyer, dipanggil dari subdomain buyer) langsung
 * location.replace() tanpa pernah memicu popstate/Router SPA di host yang
 * salah sama sekali. Itu race yang sebelumnya membuat halaman atau form
 * sempat ter-render sesaat di host yang salah sebelum benar-benar pindah --
 * terlihat sebagai "berkedip" atau "muncul dua kali".
 */
export function resolveCrossDomainTarget(path, {
  locationRef = window.location,
  peta = petaHost(),
  currentHost: host = normalizeHost(locationRef.hostname || locationRef.host),
  inBuyerPreview = isBuyerPreviewFrame(),
} = {}) {
  if (!peta.default || !hostTerdaftar(peta).has(host)) {
    return null;
  }

  const fullPath = path.startsWith("/") ? path : `/${path}`;
  // Rute dicocokkan tanpa query/hash ("/login/seller?from=..." tetap halaman
  // login showroom), lalu query/hash dibawa ke URL tujuan.
  const queryStart = fullPath.search(/[?#]/);
  const normalizedPath = queryStart === -1 ? fullPath : fullPath.slice(0, queryStart);
  const suffix = queryStart === -1 ? "" : fullPath.slice(queryStart);

  if (normalizedPath === "/admin/tasks") {
    return `${locationRef.protocol}//${peta.default}/tasks`;
  }

  const hostRole = roleForHost(peta, host);

  if (hostRole) {
    // Host peran (admin/seller/buyer/affiliate) hanya melayani rute
    // perannya sendiri. Apa pun selain itu -- dashboard peran lain, katalog
    // publik, halaman mobil -- dikembalikan ke host utama, bukan dibiarkan
    // tampil di alamat yang bukan haknya. Pola ini awalnya cuma berlaku untuk
    // admin.carlynk.id; sekarang berlaku sama untuk semua host peran yang
    // sudah dikonfigurasi lewat ROLE_HOST_*.
    if (isOwnPath(hostRole, normalizedPath) || isOwnLoginPath(hostRole, normalizedPath) || isSharedAuthenticatedPath(normalizedPath)) {
      return null;
    }

    // Tampilan pembeli di Katalog seller dimuat dari alamat halaman seller
    // itu sendiri (showroom.carlynk.id), supaya file aplikasi, huruf, dan
    // data tetap yang sudah diunduh halaman seller dipakai ulang. Di dalam
    // bingkai itu halaman publik (halaman showroom, detail mobil) tetap di
    // sini; halaman milik peran tetap dijaga seperti biasa. Bingkai itu
    // sendiri hanya membuka halaman showroom dan detail mobilnya
    // (buyerPreviewAllowsPath) dan tampil sebagai pengunjung belum login.
    if (inBuyerPreview && hostRole === "seller" && !roleForHashPath(normalizedPath)) {
      return null;
    }

    return `${locationRef.protocol}//${peta.default}${normalizedPath}${suffix}`;
  }

  const targetRole = roleForHashPath(normalizedPath);
  const targetHost = targetRole ? hostUntukPeran(peta, targetRole) : null;

  if (!targetHost || targetHost === host) {
    return null;
  }

  return `${locationRef.protocol}//${targetHost}${normalizedPath}${suffix}`;
}

function pindah(locationRef, host, path) {
  locationRef.replace(`${locationRef.protocol}//${host}${path}`);
}

/**
 * Peran (key) yang host-nya adalah host yang sedang dibuka, atau null kalau
 * host ini bukan host khusus peran mana pun (mis. masih di host `default`).
 */
function roleForHost(peta, host) {
  return Object.keys(peta).find((peran) => peran !== "default" && peta[peran] === host) ?? null;
}

/**
 * Prefix path yang dianggap "milik" tiap peran di host khususnya.
 *
 * Affiliate sengaja tidak menyertakan "/login/affiliate" atau
 * "/google-login/affiliate" di sini -- keduanya sudah ditangani sebagai
 * "login path" sendiri lewat isOwnLoginPath(), bukan dashboard.
 */
const ROLE_OWN_PATH_PREFIXES = {
  admin: ["/admin", "/super-admin"],
  seller: ["/seller"],
  buyer: ["/buyer"],
  affiliate: ["/affiliate"],
  mitra: ["/mitra"],
};

function isOwnPath(role, path) {
  return (ROLE_OWN_PATH_PREFIXES[role] ?? []).some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

function isOwnLoginPath(role, path) {
  // Mitra Carlynk hanya punya /login/mitra (Google), tanpa /google-login/mitra.
  if (role === "mitra") {
    return path === "/login/mitra";
  }

  return path === `/login/${role}`
    || path === `/google-login/${role}`
    // Hasil login Google showroom (gagal, belum terdaftar, dst.) tampil di
    // host showroom sendiri, tempat callback Google-nya berjalan.
    || (role === "seller" && path === "/google-login/complete");
}

/**
 * Host peran hanya melayani rute login peran itu sendiri.
 *
 * Peran lain yang mendarat di sini dilempar ke host-nya sendiri, bukan
 * ditahan dengan halaman kosong. Setelah mendarat, jalurnya cocok dengan host
 * tujuan sehingga tidak ada pantulan balik.
 */
function enforceOwnLoginRoute({ locationRef, path, host, role }) {
  if (path.startsWith("/google-login/")) {
    if (isOwnLoginPath(role, path)) {
      return false;
    }

    pindah(locationRef, host, role === "mitra" ? "/login/mitra" : `/google-login/${role}`);
    return true;
  }

  if (path.startsWith("/login/") && path !== `/login/${role}`) {
    pindah(locationRef, host, `/login/${role}`);
    return true;
  }

  return false;
}

function isSharedAuthenticatedPath(path) {
  return path === "/profile"
    || path.startsWith("/profile/")
    || path === "/notifications"
    || path.startsWith("/notifications/");
}

function defaultPathForHost(peta, host) {
  if (peta.admin && host === peta.admin) {
    return "/admin";
  }

  if (peta.seller && host === peta.seller) {
    return "/seller";
  }

  if (peta.affiliate && host === peta.affiliate) {
    return "/login/affiliate";
  }

  if (peta.buyer && host === peta.buyer) {
    return "/buyer";
  }

  // Halaman depan mitra.carlynk.id: penjelasan singkat dan tombol Google.
  if (peta.mitra && host === peta.mitra) {
    return "/login/mitra";
  }

  return null;
}

function roleForHashPath(path) {
  if (path === "/admin" || path.startsWith("/admin/") || path === "/super-admin" || path.startsWith("/super-admin/")) {
    return "admin";
  }

  if (path === "/seller" || path.startsWith("/seller/")) {
    return "seller";
  }

  if (path === "/affiliate" || path.startsWith("/affiliate/") || path === "/login/affiliate") {
    return "affiliate";
  }

  if (path === "/buyer" || path.startsWith("/buyer/")) {
    return "buyer";
  }

  if (path === "/mitra" || path.startsWith("/mitra/") || path === "/login/mitra") {
    return "mitra";
  }

  if (path.startsWith("/google-login/") || path.startsWith("/login/")) {
    return loginRoleForPath(path);
  }

  // Halaman publik (katalog, detail mobil, checkout, auth) sengaja TIDAK
  // dipetakan ke peran mana pun -- semuanya harus tetap di host `default`,
  // dijelajahi tanpa perlu login sama sekali. Sebelum buyer punya host
  // sendiri (app.carlynk.id) memetakannya ke "buyer" di sini tidak berbahaya
  // karena host buyer selalu sama dengan `default`; begitu ROLE_HOST_BUYER
  // diisi, pemetaan itu akan salah mendorong pengunjung publik ke subdomain
  // buyer. Blok pembatas per-host (di atas) yang tetap menjaga
  // app.carlynk.id sendiri tidak menampilkan halaman ini kalau diakses
  // langsung di sana -- dilempar balik ke `default`.
  return null;
}

function loginRoleForPath(path) {
  const slug = path.split("/")[2] || "";

  if (slug === "admin") {
    return "admin";
  }

  if (slug === "seller") {
    return "seller";
  }

  if (slug === "affiliate") {
    return "affiliate";
  }

  if (slug === "buyer") {
    return "buyer";
  }

  if (slug === "mitra") {
    return "mitra";
  }

  return null;
}

function currentPath(locationRef) {
  const raw = String(locationRef.pathname || "/");
  const normalized = `/${raw.replace(/^\/?/, "")}`;

  return normalized === "/" ? "/" : normalized.replace(/\/$/, "");
}
