-- Konfirmasi email untuk pendaftaran showroom mandiri (POST /api/auth/register
-- role seller). Pendaftar menerima kode 6 angka di email dan baru bisa memilih
-- paket, membayar, dan login setelah kode itu dimasukkan.
--
-- users.email_verified_at:
-- - NULL berarti email belum dikonfirmasi. Hanya pendaftaran showroom mandiri
--   yang menyimpan NULL, dan selalu secara eksplisit.
-- - Jalur pembuatan akun lain (super admin, Google, staf, affiliate, buyer
--   offline) tidak menyebut kolom ini, jadi mendapat DEFAULT CURRENT_TIMESTAMP
--   dan dianggap sudah terkonfirmasi, sama seperti sebelum fitur ini ada.
-- - Baris yang sudah ada ikut terisi DEFAULT itu (waktu migrasi dijalankan):
--   showroom lama tetap dianggap sudah terkonfirmasi. Sengaja tanpa UPDATE
--   terpisah, supaya file ini aman bila dijalankan ulang dan tidak pernah
--   ikut mengonfirmasi pendaftaran yang sedang menunggu kode.

ALTER TABLE users
    ADD COLUMN email_verified_at datetime NULL DEFAULT CURRENT_TIMESTAMP AFTER email;

-- Kode konfirmasi email. Kode mentah tidak disimpan, hanya hash SHA-256-nya.
-- Satu baris per kode yang dikirim; kode lama dicabut (revoked_at) begitu kode
-- baru dikirim, dan habis dipakai (consumed_at) begitu cocok.
CREATE TABLE IF NOT EXISTS email_verification_codes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  email VARCHAR(100) NOT NULL,
  code_hash CHAR(64) NOT NULL,
  attempt_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  consumed_at DATETIME NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_email_verification_codes_user_created (user_id, created_at),
  KEY idx_email_verification_codes_expires (expires_at),
  CONSTRAINT fk_email_verification_codes_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
