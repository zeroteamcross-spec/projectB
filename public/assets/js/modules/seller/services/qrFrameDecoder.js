/**
 * Pembaca QR dari video kamera untuk Scan barcode / Scan Visit.
 *
 * Browser yang punya pemindai QR bawaan (BarcodeDetector: Chrome, Edge,
 * Samsung Internet di Android) memakainya langsung. Browser lain (Firefox,
 * Safari/iPhone) memakai jsQR, yang baru diunduh saat dibutuhkan supaya
 * halaman lain tidak ikut membawanya.
 *
 * decode(video) -> daftar isi QR (string) yang terbaca di bingkai itu.
 */

/** Sisi gambar yang dibaca jsQR: cukup tajam untuk QR di layar HP, tetap ringan. */
const JSQR_SIDE = 480;

export async function createQrFrameDecoder() {
  if (await nativeQrSupported()) {
    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    return {
      kind: "native",
      async decode(video) {
        const codes = await detector.detect(video);
        return Array.isArray(codes) ? codes.map((code) => String(code?.rawValue ?? "")).filter(Boolean) : [];
      },
    };
  }

  const module = await import("jsqr");
  const jsQR = typeof module.default === "function" ? module.default : module;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (typeof jsQR !== "function" || !context) {
    throw new Error("Pemindai QR tidak tersedia.");
  }
  return {
    kind: "jsqr",
    async decode(video) {
      const width = video.videoWidth;
      const height = video.videoHeight;
      if (!width || !height) {
        return [];
      }
      // Bagian tengah berbentuk persegi = yang terlihat di kotak kamera (object-fit: cover).
      const side = Math.min(width, height);
      const size = Math.min(side, JSQR_SIDE);
      if (canvas.width !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      context.drawImage(video, (width - side) / 2, (height - side) / 2, side, side, 0, 0, size, size);
      const image = context.getImageData(0, 0, size, size);
      const found = jsQR(image.data, size, size, { inversionAttempts: "dontInvert" });
      return found?.data ? [found.data] : [];
    },
  };
}

async function nativeQrSupported() {
  if (typeof window === "undefined" || typeof window.BarcodeDetector !== "function") {
    return false;
  }
  try {
    const formats = await window.BarcodeDetector.getSupportedFormats?.();
    return !Array.isArray(formats) || formats.includes("qr_code");
  } catch {
    return false;
  }
}
