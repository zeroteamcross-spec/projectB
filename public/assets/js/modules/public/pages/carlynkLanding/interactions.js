/**
 * Perilaku landing Carlynk.
 *
 * Markup dipasang sekali oleh lifecycle SPA dan tidak dirender ulang, jadi
 * tidak ada MutationObserver di sini. Setiap pemasang mengembalikan fungsi
 * pembersihnya sendiri supaya pindah rute tidak meninggalkan listener.
 */

import { pasangKorsel } from "./carousel.js";
import { pasangLatarHero } from "./latarHero.js";

export function pasangInteraksi(akar) {
  const pembersih = [
    pasangReveal(akar),
    pasangGambarHero(akar),
    pasangLatarHero(akar),
    pasangMenuFitur(akar),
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

/**
 * Bagian "Menu & Fitur": ponsel 3D dan daftar fitur.
 *
 * - Fitur yang disorot kursor, atau yang sedang lewat di pita sedikit di
 *   bawah tengah layar saat digulir, menentukan layar ponsel. Layar lama
 *   naik dan memudar, layar baru naik dari bawah.
 * - Kursor di atas bagian ini memiringkan ponselnya sedikit.
 * - Kartu fitur masuk dari kiri dan kanan bergantian saat tergulir ke layar;
 *   yang masuk bersamaan diberi jeda berurutan.
 * - Ponselnya berhenti melayang selama bagian ini di luar layar.
 *
 * Pengunjung yang meminta gerak dikurangi tetap mendapat layar yang
 * berganti, hanya tanpa transisi, kemiringan, dan animasi masuk.
 */
function pasangMenuFitur(akar) {
  const bagian = akar.querySelector("[data-menu]");

  if (!bagian) {
    return () => {};
  }

  const pembersih = [];
  const dengar = (sasaran, jenis, fungsi, opsi) => {
    sasaran.addEventListener(jenis, fungsi, opsi);
    pembersih.push(() => sasaran.removeEventListener(jenis, fungsi, opsi));
  };
  const tanpaGerak = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const adaIO = typeof IntersectionObserver === "function";
  const lapisan = new Map(Array.from(bagian.querySelectorAll("[data-layar]"), (el) => [el.dataset.layar, el]));
  const daftar = Array.from(bagian.querySelectorAll("[data-menu-layar]"));
  let layarAktif = bagian.querySelector("[data-layar].is-aktif");
  let itemAktif = bagian.querySelector("[data-menu-layar].is-aktif");

  const ganti = (item) => {
    if (item !== itemAktif) {
      itemAktif?.classList.remove("is-aktif");
      item.classList.add("is-aktif");
      itemAktif = item;
    }

    const baru = lapisan.get(item.dataset.menuLayar);
    if (!baru || baru === layarAktif) {
      return;
    }
    const lama = layarAktif;
    layarAktif = baru;

    if (tanpaGerak || typeof baru.animate !== "function") {
      lama?.classList.remove("is-aktif");
      baru.classList.add("is-aktif");
      return;
    }

    // Saat kursor melintasi beberapa fitur sekaligus, layar yang masih
    // memudar keluar dari pergantian sebelumnya langsung disembunyikan:
    // paling banyak dua layar yang tampil, yang keluar dan yang masuk.
    lapisan.forEach((el) => {
      if (el !== lama && el !== baru && el.classList.contains("is-aktif")) {
        el.getAnimations().forEach((a) => a.cancel());
        el.classList.remove("is-aktif");
      }
    });
    baru.getAnimations().forEach((a) => a.cancel());
    baru.classList.add("is-aktif");
    baru.animate(
      [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
      { duration: 450, delay: 100, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
    );

    if (lama) {
      lama.getAnimations().forEach((a) => a.cancel());
      const keluar = lama.animate(
        [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-12px)" }],
        { duration: 250, easing: "ease-in", fill: "forwards" },
      );
      // Dibatalkan (bukan selesai) bila layar ini dipilih lagi sebelum
      // keluarnya rampung -- onfinish tidak dipanggil untuk itu.
      keluar.onfinish = () => {
        if (lama !== layarAktif) {
          lama.classList.remove("is-aktif");
        }
        keluar.cancel();
      };
    }
  };

  daftar.forEach((item) => dengar(item, "pointerenter", () => ganti(item)));

  if (adaIO) {
    // Pitanya di 55-65% tinggi layar, bukan tepat di tengah: ponsel ikut
    // tergulir naik begitu daftarnya habis, dan dengan pita ini fitur
    // terakhir sudah terpilih selagi ponselnya masih utuh di bawah navbar.
    const tengah = new IntersectionObserver((entri) => {
      entri.forEach((e) => {
        if (e.isIntersecting) {
          ganti(e.target);
        }
      });
    }, { rootMargin: "-55% 0px -35% 0px" });
    daftar.forEach((item) => tengah.observe(item));
    pembersih.push(() => tengah.disconnect());
  }

  // Kartu masuk.
  if (!adaIO || tanpaGerak) {
    daftar.forEach((item) => item.classList.add("ck-menu__item--masuk"));
  } else {
    const masuk = new IntersectionObserver((entri) => {
      let urutan = 0;
      entri.forEach((e) => {
        if (!e.isIntersecting) {
          return;
        }
        e.target.style.setProperty("--ck-tunda", `${urutan++ * 80}ms`);
        e.target.classList.add("ck-menu__item--masuk");
        masuk.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    daftar.forEach((item) => masuk.observe(item));
    pembersih.push(() => masuk.disconnect());
  }

  // Kemiringan mengikuti kursor (bukan layar sentuh).
  const ponsel = bagian.querySelector("[data-menu-ponsel]");
  if (ponsel && !tanpaGerak && window.matchMedia?.("(hover: hover)").matches) {
    let bingkai = 0;
    let x = 0;
    let y = 0;
    const batas = (n) => Math.max(-1, Math.min(1, n));
    const terapkan = () => {
      bingkai = 0;
      const r = ponsel.getBoundingClientRect();
      const nx = batas((x - (r.left + r.width / 2)) / 600);
      const ny = batas((y - (r.top + r.height / 2)) / 500);
      ponsel.style.setProperty("--ck-ry", `${(-18 + nx * 12).toFixed(2)}deg`);
      ponsel.style.setProperty("--ck-rx", `${(7 - ny * 7).toFixed(2)}deg`);
    };
    dengar(bagian, "pointermove", (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!bingkai) {
        bingkai = requestAnimationFrame(terapkan);
      }
    });
    dengar(bagian, "pointerleave", () => {
      cancelAnimationFrame(bingkai);
      bingkai = 0;
      ponsel.style.removeProperty("--ck-ry");
      ponsel.style.removeProperty("--ck-rx");
    });
    pembersih.push(() => cancelAnimationFrame(bingkai));
  }

  if (adaIO) {
    const tampak = new IntersectionObserver(([e]) => {
      bagian.classList.toggle("ck-menu--diam", !e.isIntersecting);
    });
    tampak.observe(bagian);
    pembersih.push(() => tampak.disconnect());
  }

  return () => pembersih.splice(0).forEach((bersihkan) => bersihkan());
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
