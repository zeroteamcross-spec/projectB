/**
 * Perilaku landing Carlynk.
 *
 * Markup dipasang sekali oleh lifecycle SPA dan tidak dirender ulang, jadi
 * tidak ada MutationObserver di sini. Setiap pemasang mengembalikan fungsi
 * pembersihnya sendiri supaya pindah rute tidak meninggalkan listener.
 */

import { pasangKorsel } from "./carousel.js";

export function pasangInteraksi(akar) {
  const pembersih = [
    pasangReveal(akar),
    pasangGambarHero(akar),
    pasangNavMenyusut(akar),
    pasangKorsel(akar),
    pasangTautanAnkor(akar),
  ];

  return () => pembersih.splice(0).forEach((bersihkan) => bersihkan?.());
}

/**
 * Animasi masuk saat elemen tergulir ke layar.
 *
 * Kelas awalnya sudah ditulis di stylesheet, bukan dipasang dari sini, supaya
 * tidak ada kedipan di frame pertama sebelum skrip sempat jalan.
 */
function pasangReveal(akar) {
  const simpul = Array.from(akar.querySelectorAll("[data-reveal]"));

  if (!simpul.length) {
    return () => {};
  }

  // Tanpa IntersectionObserver semuanya langsung ditampilkan. Halaman yang
  // isinya tidak pernah muncul jauh lebih buruk daripada halaman tanpa animasi.
  if (typeof IntersectionObserver !== "function") {
    simpul.forEach((n) => n.classList.add("ck-tampil"));
    return () => {};
  }

  const io = new IntersectionObserver((entri) => {
    entri.forEach((e) => {
      if (!e.isIntersecting) {
        return;
      }
      e.target.style.transitionDelay = `${Math.min(urutanDalamInduk(e.target), 4) * 70}ms`;
      e.target.classList.add("ck-tampil");
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  simpul.forEach((n) => io.observe(n));

  return () => io.disconnect();
}

/**
 * Gambar hero berlapis: ponsel diam dan mobil-mobil yang melayang.
 *
 * Wadahnya baru ditampilkan setelah semua lapisannya siap. Ponsel yang muncul
 * duluan tanpa mobilnya memperlihatkan bekas tambalan di layar, tempat mobil
 * itu semula menutupinya. Kalau ada gambar yang lambat sekali, wadahnya tetap
 * dimunculkan setelah beberapa detik -- hero yang kosong lebih buruk.
 *
 * Selama hero tidak terlihat di layar, gerakannya dihentikan.
 */
function pasangGambarHero(akar) {
  const wadah = akar.querySelector("[data-hero-gambar]");

  if (!wadah) {
    return () => {};
  }

  let aktif = true;
  const tampilkan = () => {
    if (aktif) {
      wadah.classList.add("ck-hero__gambar--siap");
    }
  };
  const lapisan = Array.from(wadah.querySelectorAll("img"));
  Promise.all(lapisan.map((g) => g.decode?.().catch(() => {}))).then(tampilkan);
  const cadangan = setTimeout(tampilkan, 5000);

  let io = null;
  if (typeof IntersectionObserver === "function") {
    io = new IntersectionObserver(([e]) => {
      wadah.classList.toggle("ck-hero__gambar--diam", !e.isIntersecting);
    });
    io.observe(wadah);
  }

  return () => {
    aktif = false;
    clearTimeout(cadangan);
    io?.disconnect();
  };
}

function urutanDalamInduk(simpul) {
  return Array.from(simpul.parentElement?.children ?? []).indexOf(simpul);
}

/**
 * Navbar desain setinggi 161px kalau diskalakan lurus -- itu seperempat layar
 * ponsel. Di sini ia mulai 104px lalu menyusut setelah halaman digulir, jadi
 * kesan pertamanya tetap lapang tanpa memakan ruang baca sepanjang halaman.
 */
function pasangNavMenyusut(akar) {
  const nav = akar.querySelector("[data-nav]");

  if (!nav) {
    return () => {};
  }

  let menunggu = false;

  const perbarui = () => {
    menunggu = false;
    nav.classList.toggle("ck-nav--kecil", window.scrollY > 40);
  };

  const gulir = () => {
    if (menunggu) {
      return;
    }
    menunggu = true;
    requestAnimationFrame(perbarui);
  };

  perbarui();
  window.addEventListener("scroll", gulir, { passive: true });

  return () => window.removeEventListener("scroll", gulir);
}

/**
 * Tautan ke bagian di halaman yang sama (mis. "#fitur").
 *
 * Kalau dibiarkan ke peramban, perubahan hash memicu popstate dan router
 * merender ulang landing dari awal -- gulirnya hilang dan pengunjung tetap di
 * atas. Jadi digulirkan di sini dan URL tidak disentuh.
 */
function pasangTautanAnkor(akar) {
  const klik = (e) => {
    const tautan = e.target.closest?.('a[href^="#"]');
    const id = tautan?.getAttribute("href").slice(1);

    // "#/rute" adalah navigasi SPA, bukan ankor -- itu urusan router.
    if (!id || id.startsWith("/")) {
      return;
    }

    const tujuan = akar.querySelector(`#${CSS.escape(id)}`);
    // "#top" tanpa elemen ber-id itu: kembali ke bagian paling atas halaman.
    if (!tujuan && id === "top") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!tujuan) {
      return;
    }

    e.preventDefault();
    tujuan.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  akar.addEventListener("click", klik);

  return () => akar.removeEventListener("click", klik);
}
