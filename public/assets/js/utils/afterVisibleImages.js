/**
 * Selesai saat gambar yang sedang terlihat di layar di dalam `root` sudah
 * termuat (atau gagal), paling lama `maxWaitMs`. Dipakai untuk menunda
 * pekerjaan latar (memuat detail lebih dulu) supaya tidak berebut jaringan
 * dengan foto yang sedang dilihat pengunjung (audit buyer 2026-12-23, B).
 */
export const VISIBLE_IMAGES_MAX_WAIT_MS = 4000;

export function afterVisibleImages(root, { maxWaitMs = VISIBLE_IMAGES_MAX_WAIT_MS } = {}) {
  if (typeof window === "undefined" || !root?.querySelectorAll) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    let done = false;
    let timer = null;
    const finish = () => {
      if (done) {
        return;
      }
      done = true;
      window.clearTimeout(timer);
      resolve();
    };
    timer = window.setTimeout(finish, maxWaitMs);

    // Satu frame dulu, supaya gambar halaman yang baru dipasang ikut dihitung.
    // Di tab latar frame tidak jalan; batas waktunya yang menyelesaikan.
    const check = () => {
      const viewportHeight = window.innerHeight || 0;
      const pending = [...root.querySelectorAll("img")].filter((image) => {
        if (image.complete) {
          return false;
        }
        const rect = image.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < viewportHeight && rect.width > 0;
      });
      if (!pending.length) {
        finish();
        return;
      }
      let left = pending.length;
      const settle = () => {
        left -= 1;
        if (left <= 0) {
          finish();
        }
      };
      pending.forEach((image) => {
        image.addEventListener("load", settle, { once: true });
        image.addEventListener("error", settle, { once: true });
      });
    };
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(check);
    } else {
      check();
    }
  });
}
