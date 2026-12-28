/**
 * Kolom HP: halaman pembeli, halaman showroom, dan akun marketing selalu
 * memakai tampilan HP.
 *
 * Di layar lebar halaman-halaman ini tampil sebagai satu kolom selebar HP
 * (paling lebar MOBILE_FRAME_MAX_WIDTH) di tengah layar, sisi kiri dan
 * kanannya putih kosong. Tata letak desktop halaman-halaman itu tidak dipakai.
 *
 * Selama halaman seperti itu terbuka, <html> berkelas pb-mobile-frame:
 * - kelas Tailwind sm:/md:/lg:/xl:/2xl: hanya berlaku TANPA kelas itu
 *   (tailwind.config.cjs), jadi yang tampil kelas untuk HP;
 * - gaya komponen yang memakai @media sendiri ditulis lewat desktopRules()
 *   dan mobileRules() di bawah;
 * - halaman yang memilih komponen HP atau desktop lewat JavaScript bertanya
 *   ke matchesMobileLayout() / matchesDesktopLayout();
 * - kolomnya sendiri, dan elemen yang menempel di layar (menu bawah, popup,
 *   toast), diatur CSS di public/assets/css/tailwind.src.css.
 */

export const MOBILE_FRAME_CLASS = "pb-mobile-frame";
export const MOBILE_FRAME_MAX_WIDTH = 520;

/** Awalan selektor: hanya berlaku di luar kolom HP. Bobotnya nol. */
export const DESKTOP_SCOPE = `:where(html:not(.${MOBILE_FRAME_CLASS}))`;
/** Awalan selektor: hanya berlaku di dalam kolom HP. Bobotnya nol. */
export const MOBILE_FRAME_SCOPE = `:where(html.${MOBILE_FRAME_CLASS})`;

/**
 * Nama rute halaman showroom (katalog, detail mobil, checkout, login, dan
 * semua bentuk tautan marketing-nya, termasuk alamat lama).
 */
const SHOWROOM_ROUTE_PREFIXES = Object.freeze([
  "public.showroom.",
  "public.showroom-legacy-showrooms.",
  "public.showroom-legacy-s.",
  "public.affiliate.",
  "public.affiliate-legacy-af.",
  "public.affiliate-legacy-a.",
]);

/** Halaman Mitra Carlynk (login, daftar, akun) juga tampil di kolom HP. */
const PARTNER_ROUTE_PREFIX = "partner.";

const BUYER_PUBLIC_ROUTE_NAMES = Object.freeze([
  // Contoh katalog dari landing: tampilannya katalog showroom.
  "public.example-catalog",
  // Detail mobil dan checkout tanpa slug (juga dipakai domain kustom showroom).
  "public.car-detail",
  "public.transaction-entry",
  // Pratinjau mobil di Admin: tampil persis seperti halaman mobil pembeli.
  "admin.car-preview",
  // Login pembeli.
  "auth.login.buyer",
  // Halaman akun pembeli yang dibuka tamu tanpa riwayat showroom.
  "public.buyer-area-blocked",
  "auth.google-login.buyer",
  // Login marketing (password dan Google): akun marketing juga tampil di
  // kolom HP.
  "auth.login.affiliate",
  "auth.google-login.affiliate",
  // Daftar Marketing lewat link pendaftaran showroom.
  "affiliate.signup",
]);

const listeners = new Set();

/**
 * Apakah rute ini memakai kolom HP.
 *
 * @param {object} route
 * @param {string|null} route.name nama rute (app.currentRoute.name)
 * @param {string} route.path
 * @param {string} route.shell "public" atau "app"
 * @param {string} route.role peran yang dipakai shell app untuk rute ini
 * @param {boolean} route.customDomainShowroom sedang di domain kustom showroom
 */
export function isMobileFrameRoute({ name = null, path = "", shell = "public", role = "", customDomainShowroom = false } = {}) {
  if (shell === "app") {
    return (role === "buyer" && isBuyerAccountPath(path))
      || (role === "affiliate_admin" && isAffiliateAccountPath(path));
  }
  const routeName = String(name ?? "");
  if (!routeName) {
    return false;
  }
  // Root domain kustom showroom adalah katalog showroom itu; di carlynk.id
  // root adalah landing untuk pemilik showroom.
  if (routeName === "public.landing-home") {
    return Boolean(customDomainShowroom);
  }
  return BUYER_PUBLIC_ROUTE_NAMES.includes(routeName)
    || routeName.startsWith(PARTNER_ROUTE_PREFIX)
    || SHOWROOM_ROUTE_PREFIXES.some((prefix) => routeName.startsWith(prefix));
}

/** Halaman akun marketing di shell app (sama dengan AppShell.isAffiliateAccountExperiencePath). */
export function isAffiliateAccountPath(path) {
  const value = String(path ?? "");
  return value === "/profile" || value === "/notifications" || value.startsWith("/affiliate");
}

/** Halaman akun pembeli di shell app (sama dengan AppShell.isBuyerExperiencePath). */
export function isBuyerAccountPath(path) {
  const value = String(path ?? "");
  return value === "/profile" || value === "/notifications" || value.startsWith("/buyer");
}

export function isMobileFrameActive() {
  return typeof document !== "undefined"
    && Boolean(document.documentElement?.classList.contains(MOBILE_FRAME_CLASS));
}

export function setMobileFrameActive(active) {
  if (typeof document === "undefined" || !document.documentElement) {
    return;
  }
  const next = Boolean(active);
  if (isMobileFrameActive() === next) {
    return;
  }
  document.documentElement.classList.toggle(MOBILE_FRAME_CLASS, next);
  listeners.forEach((listener) => {
    try {
      listener(next);
    } catch (error) {
      console.error("Mobile frame listener failed.", error);
    }
  });
}

/** Dipanggil setiap kolom HP dinyalakan atau dimatikan. Mengembalikan pelepasnya. */
export function onMobileFrameChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function mediaMatches(query) {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.(query)?.matches);
}

/** Tata letak HP dipakai: kolom HP aktif, atau layarnya memang cocok dengan query HP. */
export function matchesMobileLayout(query) {
  return isMobileFrameActive() || mediaMatches(query);
}

/** Tata letak layar lebar boleh dipakai: kolom HP tidak aktif dan layarnya cocok dengan query. */
export function matchesDesktopLayout(query) {
  return !isMobileFrameActive() && mediaMatches(query);
}

/**
 * Memanggil callback saat lebar layar melewati query atau kolom HP berganti.
 * Mengembalikan pelepasnya.
 */
export function watchLayout(query, callback) {
  const media = typeof window !== "undefined" ? window.matchMedia?.(query) ?? null : null;
  media?.addEventListener?.("change", callback);
  const stopFrame = onMobileFrameChange(callback);
  return () => {
    media?.removeEventListener?.("change", callback);
    stopFrame();
  };
}

/**
 * Aturan CSS untuk layar lebar: hanya berlaku bila query cocok DAN kolom HP
 * tidak aktif. `css` berisi aturan datar (tanpa @media di dalamnya).
 */
export function desktopRules(query, css) {
  return `@media ${query} {\n${scopeSelectors(css, DESKTOP_SCOPE)}\n}`;
}

/**
 * Aturan CSS untuk HP: berlaku bila query cocok ATAU kolom HP aktif. Salinan
 * kedua ditaruh tepat sesudah blok @media-nya, jadi urutannya sama.
 */
export function mobileRules(query, css) {
  return `@media ${query} {\n${css}\n}\n${scopeSelectors(css, MOBILE_FRAME_SCOPE)}`;
}

/**
 * Menambahkan awalan ke setiap selektor dalam daftar aturan datar.
 * Komentar dibuang. Aturan bersarang (mis. @media di dalam) tidak didukung
 * dan dilempar sebagai error, supaya salah tulis ketahuan di uji.
 */
export function scopeSelectors(css, scope) {
  const text = String(css ?? "").replace(/\/\*[\s\S]*?\*\//g, "");
  let output = "";
  let index = 0;
  while (index < text.length) {
    const open = text.indexOf("{", index);
    if (open === -1) {
      if (text.slice(index).trim()) {
        throw new Error(`scopeSelectors: teks tanpa aturan: ${text.slice(index).trim().slice(0, 60)}`);
      }
      output += text.slice(index);
      break;
    }
    const close = text.indexOf("}", open);
    const nested = text.indexOf("{", open + 1);
    if (close === -1 || (nested !== -1 && nested < close)) {
      throw new Error(`scopeSelectors: aturan bersarang atau tidak ditutup: ${text.slice(index, open).trim().slice(0, 60)}`);
    }
    const selectorText = text.slice(index, open);
    if (selectorText.trim().startsWith("@")) {
      throw new Error(`scopeSelectors: at-rule tidak didukung: ${selectorText.trim().slice(0, 60)}`);
    }
    const leading = selectorText.match(/^\s*/)[0];
    output += leading + splitSelectorList(selectorText.trim()).map((selector) => `${scope} ${selector}`).join(", ") + " " + text.slice(open, close + 1);
    index = close + 1;
  }
  return output;
}

/** Memisah "a, b:is(c, d)" menjadi ["a", "b:is(c, d)"]: koma di dalam kurung tidak dihitung. */
function splitSelectorList(selectorText) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const char of selectorText) {
    if (char === "(" || char === "[") depth += 1;
    if (char === ")" || char === "]") depth -= 1;
    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) {
    parts.push(current.trim());
  }
  return parts.filter(Boolean);
}
