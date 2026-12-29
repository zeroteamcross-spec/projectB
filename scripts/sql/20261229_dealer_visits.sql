-- Visit Dealer: kunjungan pelanggan ke dealer (tugas 083, keputusan
-- pemilik produk 2026-12-29).
--
-- Dua cara sebuah baris dibuat:
--   source = 'buyer'    pembeli menekan Visit Dealer di halaman mobil (wajib
--                       login Google), mengisi nama, nomor WA, dan rencana
--                       tanggal + jam datang. Marketing diambil dari link yang
--                       dipakai pembeli (aturan sama dengan booking).
--   source = 'showroom' pemilik showroom mencatat pelanggan yang datang
--                       langsung, dan memilih Marketing yang membawanya (atau
--                       tanpa Marketing).
-- Hanya pemilik showroom (bukan staf, bukan Marketing) yang menandai datang,
-- tidak datang, atau menghapus. Marketing hanya melihat kunjungan pelanggannya.
--
-- visit_status:
--   'scheduled' dijadwalkan pembeli, belum datang
--   'visited'   sudah datang (visited_at terisi) -- inilah "Visit" di Report Alur
--               dan kartu Total Visit dashboard
--   'no_show'   ditandai showroom tidak datang
--   'cancelled' dibatalkan pembeli
-- Satu jadwal aktif per pembeli per mobil: menjadwalkan lagi memperbarui baris
-- 'scheduled' yang sama.
--
-- proof_photo_path: foto bukti kunjungan (WebP), privat, hanya untuk pemilik
-- showroom lewat endpoint khusus.
--
-- Jalankan SEBELUM kode baru terpasang.
CREATE TABLE dealer_visits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  car_id BIGINT UNSIGNED NULL,
  affiliate_id BIGINT UNSIGNED NULL,
  buyer_user_id BIGINT UNSIGNED NULL,
  source ENUM('buyer', 'showroom') NOT NULL,
  visit_status ENUM('scheduled', 'visited', 'no_show', 'cancelled') NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(20) NULL,
  scheduled_at DATETIME NULL,
  visited_at DATETIME NULL,
  proof_photo_path VARCHAR(255) NULL,
  note VARCHAR(500) NULL,
  recorded_by_user_id BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  deleted_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_dealer_visits_showroom_visited (showroom_id, visit_status, visited_at),
  KEY idx_dealer_visits_showroom_scheduled (showroom_id, scheduled_at),
  KEY idx_dealer_visits_affiliate (affiliate_id, visited_at),
  KEY idx_dealer_visits_buyer (buyer_user_id, car_id),
  KEY idx_dealer_visits_car (car_id),
  CONSTRAINT fk_dealer_visits_showroom FOREIGN KEY (showroom_id) REFERENCES showrooms (id) ON DELETE CASCADE,
  CONSTRAINT fk_dealer_visits_car FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE SET NULL,
  CONSTRAINT fk_dealer_visits_affiliate FOREIGN KEY (affiliate_id) REFERENCES affiliates (id) ON DELETE SET NULL,
  CONSTRAINT fk_dealer_visits_buyer FOREIGN KEY (buyer_user_id) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT fk_dealer_visits_recorder FOREIGN KEY (recorded_by_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
