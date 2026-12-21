// Memuat data halaman sekali walau halaman digambar ulang berkali-kali
// selagi datanya belum datang (A2 audit kecepatan 2026-12-18).

/**
 * Memulai `load` hanya bila data `key` belum sedang dimuat; hasilnya dipakai
 * (`apply`) hanya bila permintaan itu masih yang berlaku. Gagal: penandanya
 * dilepas, jadi gambar ulang berikutnya mencoba lagi seperti sebelumnya.
 */
export function loadOnce(state, key, load, apply) {
  if (state.loading.has(key)) {
    return;
  }
  const token = {};
  state.loading.set(key, token);
  load().then((data) => {
    if (state.loading.get(key) !== token) {
      return;
    }
    state.loading.delete(key);
    apply(data);
  }, () => {
    if (state.loading.get(key) === token) {
      state.loading.delete(key);
    }
  });
}
