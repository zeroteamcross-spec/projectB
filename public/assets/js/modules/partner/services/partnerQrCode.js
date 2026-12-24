import qrcode from "qrcode-generator";

/**
 * QR code link Mitra untuk Tools Mitra (gambar promosi dan unduhan QR).
 * Dibuat di browser dengan pustaka qrcode-generator (MIT), tanpa layanan
 * luar: link Mitra tidak dikirim ke mana pun.
 *
 * Tingkat koreksi M (15%): cukup untuk hasil cetak yang sedikit kotor,
 * dan kotaknya tetap besar untuk link sepanjang carlynk.id/?sub=kode.
 */

/** Matriks QR: size modul per sisi, dark(row, col). */
export function qrMatrix(value) {
  const code = qrcode(0, "M");
  code.addData(String(value ?? ""), "Byte");
  code.make();
  const size = code.getModuleCount();
  return { size, dark: (row, col) => code.isDark(row, col) };
}

/**
 * Menggambar QR di kanvas pada kotak (x, y, sisi). Ruang kosong 4 modul di
 * keempat sisi sudah termasuk di dalam kotak itu, seperti yang diminta
 * standar QR supaya mudah dipindai.
 */
export function drawQr(ctx, value, x, y, side, { dark = "#0b2f33", light = "#ffffff" } = {}) {
  const matrix = qrMatrix(value);
  const quiet = 4;
  const cell = side / (matrix.size + quiet * 2);
  ctx.save();
  ctx.fillStyle = light;
  ctx.fillRect(x, y, side, side);
  ctx.fillStyle = dark;
  // Tepi modul dibulatkan ke piksel: modul bersebelahan berbagi tepi yang
  // sama, jadi tidak ada garis tipis di antaranya dan tidak saling tumpang.
  const edge = (index) => Math.round(index * cell);
  for (let row = 0; row < matrix.size; row += 1) {
    const top = edge(row + quiet);
    const height = edge(row + quiet + 1) - top;
    for (let col = 0; col < matrix.size; col += 1) {
      if (matrix.dark(row, col)) {
        const left = edge(col + quiet);
        ctx.fillRect(Math.round(x) + left, Math.round(y) + top, edge(col + quiet + 1) - left, height);
      }
    }
  }
  ctx.restore();
  return matrix;
}
