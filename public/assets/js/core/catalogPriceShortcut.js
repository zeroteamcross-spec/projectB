/**
 * Tombol pintas harga di baris saring cepat katalog HP (tugas 098,
 * permintaan pemilik 2026-12-28): "< 200jt" menampilkan mobil yang harganya
 * di bawah Rp200.000.000, jadi mobil seharga tepat Rp200.000.000 tidak ikut.
 * Harganya adalah harga yang dilihat pembeli di kartu: harga promo bila ada,
 * selain itu harga cash. Mobil tanpa harga tidak ikut. Filter `price_below`
 * yang sama dijalankan API (CarRepository::buildWhere) untuk halaman
 * berikutnya.
 */
export const CATALOG_PRICE_SHORTCUT = Object.freeze({
  value: 200000000,
  label: "< 200jt",
  title: "di bawah 200 juta",
});
