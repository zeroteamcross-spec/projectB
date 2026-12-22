-- Mitra Carlynk, tahap 1: akun Mitra (docs/RANCANGAN_MITRA_CARLYNK.md).
--
-- Mitra Carlynk adalah orang luar yang menjual langganan Carlynk ke pemilik
-- showroom. Ini BUKAN Marketing: Marketing adalah tenaga penjual milik
-- showroom dan di database bernama affiliate (role affiliate_admin, tabel
-- affiliates). Mitra Carlynk memakai nama partner supaya keduanya tidak
-- tertukar.
--
-- Akun Mitra dibuat sendiri lewat Google di host Mitra (mitra.carlynk.id),
-- tanpa persetujuan admin. Baris users dan partners lahir bersamaan, setelah
-- formulir data diri dan rekening dikirim, jadi setiap user ber-role partner
-- selalu punya satu baris partners.

ALTER TABLE users
    MODIFY COLUMN role ENUM('seller','buyer','affiliate_admin','admin','super_admin','seller_staff','partner') NOT NULL;

-- notifications punya ENUM role sendiri. Mitra mendapat notifikasi komisi
-- (tahap berikutnya), jadi nilainya ditambah sekarang bersama users.role.
ALTER TABLE notifications
    MODIFY COLUMN role ENUM('seller','buyer','affiliate_admin','admin','super_admin','seller_staff','partner') NOT NULL;

-- Data diri dan rekening Mitra, satu baris per akun Mitra.
-- referral_code: kode Mitra di link carlynk.id/?sub={kode}, dipilih Mitra
-- sendiri, huruf kecil/angka/tanda hubung, unik dan tidak berubah.
-- bank_type: slug bank dari Master Bank (payments.banks), sama seperti
-- showrooms.bank_type.
-- status: inactive = dinonaktifkan admin; link-nya tidak lagi mencatat
-- showroom baru, komisi yang sudah tercatat tetap dibayar, dan Mitra tetap
-- bisa masuk untuk melihatnya.
CREATE TABLE IF NOT EXISTS partners (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  referral_code VARCHAR(30) NOT NULL,
  full_name VARCHAR(200) NOT NULL,
  phone_number VARCHAR(25) NOT NULL,
  city_name VARCHAR(100) NOT NULL,
  bank_type VARCHAR(100) NOT NULL,
  bank_account_number VARCHAR(50) NOT NULL,
  bank_account_name VARCHAR(225) NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  total_clicks INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  deleted_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_partners_user_id (user_id),
  UNIQUE KEY uq_partners_referral_code (referral_code),
  KEY idx_partners_status (status),
  KEY idx_partners_deleted_at (deleted_at),
  CONSTRAINT fk_partners_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
