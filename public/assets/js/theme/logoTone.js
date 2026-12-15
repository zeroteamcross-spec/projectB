/**
 * Terang atau gelapnya logo showroom yang diunggah.
 *
 * Sebagian showroom mengunggah logo putih di atas latar transparan, dibuat
 * untuk header berwarna. Di atas latar putih (sidebar, header tanpa warna
 * showroom, kartu dashboard) logo seperti itu hilang sama sekali. Tidak ada
 * data yang menandainya, jadi nadanya dibaca dari pikselnya: "light" bila logo
 * punya latar transparan dan hampir semua bagian yang terlihat berwarna terang.
 *
 * Hasilnya disimpan per alamat, karena logo yang sama digambar ulang setiap
 * kali header atau sidebar diperbarui.
 */

const SAMPLE_WIDTH = 64;
const results = new Map();
const pending = new Map();

const LOGO_TONE_STYLE_ID = "pb_logo_tone_style";

/** Nada yang sudah diketahui ("light", "dark"), atau "" bila belum/gagal. */
export function knownLogoTone(url) {
  return results.get(String(url ?? "").trim()) ?? "";
}

/** Membaca nada logo; selalu selesai, "" bila tidak bisa dibaca. */
export function detectLogoTone(url) {
  const src = String(url ?? "").trim();
  if (!src || typeof document === "undefined" || typeof Image === "undefined") {
    return Promise.resolve("");
  }
  if (results.has(src)) {
    return Promise.resolve(results.get(src));
  }
  if (pending.has(src)) {
    return pending.get(src);
  }

  const job = new Promise((resolve) => {
    const image = new Image();
    image.decoding = "async";
    image.addEventListener("load", () => resolve(measureLogoTone(image)), { once: true });
    image.addEventListener("error", () => resolve(""), { once: true });
    image.src = src;
  }).then((tone) => {
    pending.delete(src);
    results.set(src, tone);
    return tone;
  });
  pending.set(src, job);
  return job;
}

/**
 * Menandai <img> logo showroom dengan data-logo-tone begitu nadanya diketahui,
 * dan memasang aturan CSS yang memberi logo terang alas berwarna di atas
 * latar terang (lihat ensureLogoToneStyle).
 */
export function markShowroomLogoTone(image, url) {
  if (!(image instanceof HTMLElement)) {
    return;
  }
  ensureLogoToneStyle();
  const apply = (tone) => {
    if (tone) {
      image.dataset.logoTone = tone;
    }
  };
  const known = knownLogoTone(url);
  if (known) {
    apply(known);
    return;
  }
  detectLogoTone(url).then(apply);
}

function measureLogoTone(image) {
  try {
    const width = SAMPLE_WIDTH;
    const ratio = image.naturalHeight / Math.max(1, image.naturalWidth);
    const height = Math.max(1, Math.min(SAMPLE_WIDTH, Math.round(SAMPLE_WIDTH * ratio)));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return "";
    }
    context.drawImage(image, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;

    let transparent = 0;
    let visible = 0;
    let lightness = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      const alpha = pixels[index + 3];
      if (alpha < 32) {
        transparent += 1;
        continue;
      }
      if (alpha < 160) {
        continue;
      }
      visible += 1;
      lightness += (0.2126 * pixels[index] + 0.7152 * pixels[index + 1] + 0.0722 * pixels[index + 2]) / 255;
    }
    if (!visible) {
      return "";
    }
    const transparentShare = transparent / (width * height);
    return transparentShare > 0.15 && lightness / visible > 0.85 ? "light" : "dark";
  } catch {
    // Logo dari domain lain tidak boleh dibaca kanvas; biarkan apa adanya.
    return "";
  }
}

/**
 * Logo showroom yang terang mendapat alas warna utama aplikasi bila latar di
 * belakangnya terang: header/sidebar dasbor tanpa warna showroom, atau dengan
 * warna showroom yang terang. Di atas warna showroom yang gelap, logo tampil
 * apa adanya seperti yang dirancang showroom-nya. Header publik tidak ikut:
 * warnanya diatur sendiri oleh halaman showroom.
 */
function ensureLogoToneStyle() {
  if (typeof document === "undefined" || document.getElementById(LOGO_TONE_STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = LOGO_TONE_STYLE_ID;
  style.textContent = `
    html:not([data-slr-header="dark"]) [data-ds="shell.app.sidebar"] img[data-brand-logo="showroom"][data-logo-tone="light"],
    html:not([data-slr-header="dark"]) [data-ds="shell.app.header"] img[data-brand-logo="showroom"][data-logo-tone="light"] {
      padding: 4px 8px;
      border-radius: 8px;
      background: var(--pb-brand-primary, #1e81b0);
    }
  `;
  document.head.append(style);
}
