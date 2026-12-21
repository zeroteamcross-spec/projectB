/**
 * Halaman yang kodenya baru diunduh saat pertama dibuka (A3 audit kecepatan
 * 2026-12-18).
 *
 * Dulu semua halaman publik ikut kode utama aplikasi, sehingga pengunjung
 * katalog showroom juga mengunduh Daftar Showroom, Landing, Produk, dokumen
 * legal, dan seterusnya. Dengan lazyPage(), halaman itu menjadi file sendiri:
 *
 *   const ShowroomRegisterPage = lazyPage(
 *     () => import("./pages/showroomRegisterPage.js"),
 *     "ShowroomRegisterPage",
 *   );
 *   { name: "...", path: "/daftar-showroom", page: ShowroomRegisterPage }
 *
 * Hasilnya fungsi halaman biasa dengan tambahan .load(). Router memanggil
 * load() sebelum halaman lama dilepas (lihat Router.loadRoutePage), jadi
 * begitu kodenya tiba halaman dipasang seperti biasa. Rute yang memanggil
 * halaman lewat fungsi lain, mis. `page: () => LegalDocumentPage("terms")`,
 * menyebut `load: LegalDocumentPage.load` sendiri.
 */
export function lazyPage(loader, exportName) {
  let factory = null;
  let pending = null;

  const load = () => {
    if (factory) {
      return Promise.resolve(factory);
    }

    pending ??= Promise.resolve()
      .then(loader)
      .then((module) => {
        const found = module?.[exportName];
        if (typeof found !== "function") {
          throw new Error(`Halaman ${exportName} tidak ditemukan di modulnya.`);
        }
        factory = found;
        return found;
      })
      .catch((error) => {
        // Boleh dicoba lagi pada navigasi berikutnya.
        pending = null;
        throw error;
      });

    return pending;
  };

  const page = (...args) => {
    if (!factory) {
      throw new Error(`Halaman ${exportName} dipanggil sebelum kodenya dimuat.`);
    }
    return factory(...args);
  };

  page.load = load;
  page.isLoaded = () => Boolean(factory);
  return page;
}

/** Fungsi pemuat kode halaman milik sebuah rute, bila ada. */
export function routePageLoader(route) {
  if (typeof route?.load === "function") {
    return route.load;
  }
  if (typeof route?.page?.load === "function") {
    return route.page.load;
  }
  return null;
}
