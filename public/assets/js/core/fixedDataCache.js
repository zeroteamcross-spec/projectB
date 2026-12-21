/**
 * Data yang jarang berubah disimpan sementara di browser (A2 audit kecepatan
 * 2026-12-18; batas 5 menit disetujui pemilik 2026-12-21): daftar kota,
 * merek mobil, daftar bank, dan banner publik. Isinya sama untuk semua
 * pengunjung. Harga paket dan rekening tujuan pembayaran sengaja tidak
 * termasuk, jadi selalu diambil baru.
 *
 * Akun admin tidak memakai simpanan ini (lihat setBypass di app.js), supaya
 * perubahan yang baru disimpan langsung terlihat. Pengunjung lain melihat
 * perubahan admin paling lambat FIXED_DATA_TTL_MS kemudian.
 */
export const FIXED_DATA_TTL_MS = 5 * 60 * 1000;

const STORAGE_PREFIX = "projectB:fixed-data:v1:";

const FIXED_PATHS = [
  /^\/api\/master-data\/locations\.cities$/,
  /^\/api\/master-data\/cars\.brands$/,
  /^\/api\/master-data\/payments\.banks$/,
  /^\/api\/sliders$/,
];

export function isFixedDataUrl(url) {
  const path = String(url ?? "").split("?")[0];
  return FIXED_PATHS.some((pattern) => pattern.test(path));
}

export function createFixedDataCache({ storage = defaultStorage, now = () => Date.now(), ttlMs = FIXED_DATA_TTL_MS } = {}) {
  let bypass = () => false;

  const store = () => {
    try {
      return typeof storage === "function" ? storage() : storage;
    } catch {
      return null;
    }
  };

  return {
    /** Fungsi yang mengembalikan true bila simpanan tidak boleh dibaca (akun admin). */
    setBypass(fn) {
      bypass = typeof fn === "function" ? fn : () => false;
    },

    /** Jawaban yang disimpan untuk alamat ini bila belum lewat batas waktunya, selain itu null. */
    read(url) {
      if (!isFixedDataUrl(url) || bypass()) {
        return null;
      }
      try {
        const saved = JSON.parse(store()?.getItem(STORAGE_PREFIX + url) ?? "null");
        if (!saved || typeof saved.text !== "string" || typeof saved.at !== "number") {
          return null;
        }
        const age = now() - saved.at;
        return age >= 0 && age < ttlMs ? { ok: true, status: 200, text: saved.text } : null;
      } catch {
        return null;
      }
    },

    /** Menyimpan jawaban yang berhasil untuk alamat data tetap. */
    write(url, raw) {
      if (!isFixedDataUrl(url) || !raw?.ok || typeof raw.text !== "string" || !raw.text) {
        return;
      }
      try {
        const payload = JSON.parse(raw.text);
        if (payload?.success !== true) {
          return;
        }
        store()?.setItem(STORAGE_PREFIX + url, JSON.stringify({ at: now(), text: raw.text }));
      } catch {
        // Penyimpanan penuh atau tidak tersedia: data cukup diambil dari server.
      }
    },

    /** Dipanggil saat ada perubahan yang dikirim ke alamat ini (mis. admin menyimpan merek). */
    forgetPath(url) {
      const path = String(url ?? "").split("?")[0];
      const target = store();
      if (!target) {
        return;
      }
      try {
        const keys = [];
        for (let index = 0; index < target.length; index += 1) {
          const key = target.key(index);
          if (key?.startsWith(STORAGE_PREFIX)) {
            keys.push(key);
          }
        }
        keys
          .filter((key) => {
            const savedPath = key.slice(STORAGE_PREFIX.length).split("?")[0];
            return savedPath === path || (path.startsWith("/api/admin/sliders") && savedPath === "/api/sliders");
          })
          .forEach((key) => target.removeItem(key));
      } catch {
        // Sama seperti write(): diamkan.
      }
    },
  };
}

function defaultStorage() {
  return typeof window !== "undefined" ? window.localStorage : null;
}

export const fixedDataCache = createFixedDataCache();
