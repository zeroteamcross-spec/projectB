/**
 * Header PublicShell disembunyikan selama halaman berdesain landing tampil
 * (landing dan halaman Produk): keduanya membawa navbar sendiri, jadi dua
 * header akan bertumpuk.
 *
 * Satu penanda bersama untuk semua halaman itu. Pindah dari landing ke Produk
 * (atau sebaliknya) melepas halaman lama sebelum halaman baru terpasang. Kalau
 * tiap halaman menyimpan sendiri nilai display header, halaman baru akan
 * mencatat "none" peninggalan halaman lama, lalu mengembalikan "none" itu ke
 * halaman berikutnya -- header shell hilang di katalog. Di sini header baru
 * dikembalikan setelah tidak ada satu pun halaman yang memegangnya.
 */

const pemegang = new Set();
let header = null;
let tampilanAwal = "";

export function sembunyikanHeaderShell(pemilik) {
  const simpul = document.querySelector("#app header");
  if (!simpul) {
    return;
  }
  if (pemegang.size === 0 || header !== simpul) {
    header = simpul;
    tampilanAwal = simpul.style.display === "none" ? "" : simpul.style.display;
  }
  pemegang.add(pemilik);
  simpul.style.display = "none";
}

/**
 * Router melepas halaman lama sebelum halaman tujuan selesai dipasang, jadi
 * pelepasan ditunda sampai akar halaman benar-benar keluar dari DOM: header
 * shell tidak boleh muncul selagi halaman lama masih terlihat.
 */
export function kembalikanHeaderShell(pemilik, akar) {
  const lepas = () => {
    pemegang.delete(pemilik);
    if (pemegang.size === 0 && header) {
      header.style.display = tampilanAwal;
      header = null;
    }
  };

  const wadah = akar?.parentNode;
  if (!akar?.isConnected || !wadah) {
    lepas();
    return;
  }

  const pengamat = new MutationObserver(() => {
    if (akar.isConnected) {
      return;
    }
    pengamat.disconnect();
    lepas();
  });
  pengamat.observe(wadah, { childList: true });
}
