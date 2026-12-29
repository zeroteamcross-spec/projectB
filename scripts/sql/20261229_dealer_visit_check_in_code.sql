-- Visit Dealer: kode check-in pembeli (keputusan pemilik produk 2026-12-29).
--
-- Jadwal Visit pembeli tampil di Beranda buyer; mengetuk kartunya membuka QR
-- berisi kode ini, dengan kode yang sama tertulis di bawahnya sebagai
-- cadangan (diketik bila kamera HP showroom tidak bisa memindai, misalnya
-- iPhone). Pemilik showroom (tombol Scan barcode di tab Visit Dealer) dan
-- staf cabangnya (menu Scan Visit) memindai/mengetik kode ini: kunjungan
-- langsung ditandai datang dengan jam saat itu, lalu Marketing-nya diberi
-- tahu (notifikasi + WA, sama dengan Tandai datang).
--
-- check_in_code: 8 karakter dari ACDEFGHJKMNPQRTUVWXY34679 (tanpa huruf/
-- angka yang mirip), unik di seluruh tabel. Diisi saat pembeli menjadwalkan;
-- jadwal lama yang belum punya kode diisi saat pembeli membuka Beranda.
-- NULL untuk kunjungan yang dicatat langsung oleh showroom.
--
-- Jalankan SEBELUM kode baru terpasang.
ALTER TABLE dealer_visits
  ADD COLUMN check_in_code CHAR(8) NULL AFTER note,
  ADD UNIQUE KEY uq_dealer_visits_check_in_code (check_in_code);
