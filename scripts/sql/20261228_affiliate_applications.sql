-- Pendaftaran Marketing mandiri (keputusan pemilik produk 2026-12-28,
-- docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md). Di kode Marketing tetap
-- bernama "affiliate".
--
-- affiliate_applications: satu baris per formulir Daftar Marketing yang
-- dikirim lewat link pendaftaran sebuah showroom. Pemilik showroom
-- (seller_user_id) menyetujui atau menolaknya. Disetujui = akun Marketing
-- dibuat (user_id, affiliate_id terisi) dan password_hash dikosongkan.
-- Ditolak = foto KTP dihapus 30 hari kemudian (ktp_path NULL, ktp_deleted_at
-- terisi). Email yang masih "pending" tidak bisa mendaftar lagi.
--
-- showrooms.is_affiliate_application_open: saklar "Terima pendaftaran
-- Marketing" di menu Marketing. Bawaan 1 = terbuka (keputusan: langsung
-- terbuka, hanya orang yang menerima link yang bisa mendaftar).
--
-- Jalankan SEBELUM kode baru terpasang: kode lama tidak membaca tabel baru,
-- dan kolom showrooms baru punya nilai bawaan.
CREATE TABLE affiliate_applications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  seller_user_id BIGINT UNSIGNED NOT NULL,
  showroom_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(200) NOT NULL,
  address VARCHAR(255) NOT NULL,
  phone_number VARCHAR(25) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NULL,
  ktp_path VARCHAR(255) NULL,
  ktp_deleted_at DATETIME NULL,
  email_verified_at DATETIME NOT NULL,
  consented_at DATETIME NOT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  rejection_reason VARCHAR(255) NULL,
  decided_by_user_id BIGINT UNSIGNED NULL,
  decided_at DATETIME NULL,
  user_id BIGINT UNSIGNED NULL,
  affiliate_id BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  deleted_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_affiliate_applications_seller_status (seller_user_id, status),
  KEY idx_affiliate_applications_email (email),
  KEY idx_affiliate_applications_status_decided (status, decided_at),
  CONSTRAINT fk_affiliate_applications_seller FOREIGN KEY (seller_user_id) REFERENCES users (id),
  CONSTRAINT fk_affiliate_applications_showroom FOREIGN KEY (showroom_id) REFERENCES showrooms (id),
  CONSTRAINT fk_affiliate_applications_decided_by FOREIGN KEY (decided_by_user_id) REFERENCES users (id),
  CONSTRAINT fk_affiliate_applications_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_affiliate_applications_affiliate FOREIGN KEY (affiliate_id) REFERENCES affiliates (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE showrooms
  ADD COLUMN is_affiliate_application_open TINYINT(1) NOT NULL DEFAULT 1;
