-- Lupa password untuk pemilik showroom (users.role = 'seller'). Pemilik yang
-- lupa password meminta kode 6 angka ke email akunnya
-- (POST /api/auth/password-reset/request), lalu memasukkan kode itu bersama
-- password baru (POST /api/auth/password-reset/confirm).
--
-- Hanya akun pemilik showroom. Pembeli masuk dengan Google, password marketing
-- dan staf diatur oleh pemilik showroom-nya, dan akun admin sengaja tidak
-- diberi jalan ini.
--
-- Tabel sendiri, terpisah dari email_verification_codes: konfirmasi email
-- pendaftaran membaca kode terbuka terakhir milik akun, jadi kode lupa
-- password di tabel yang sama akan mengacaukannya.
--
-- Kode mentah tidak disimpan, hanya hash SHA-256-nya. Satu baris per kode yang
-- dikirim; kode lama dicabut (revoked_at) begitu kode baru dikirim, dan habis
-- dipakai (consumed_at) begitu password baru tersimpan.

CREATE TABLE IF NOT EXISTS password_reset_codes (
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
  KEY idx_password_reset_codes_user_created (user_id, created_at),
  KEY idx_password_reset_codes_expires (expires_at),
  CONSTRAINT fk_password_reset_codes_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
