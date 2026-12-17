-- Verifikasi email SEBELUM akun dibuat: tombol "Verifikasi" di kolom Email
-- formulir Daftar Showroom (keputusan pemilik produk 2026-12-17).
--
-- Alurnya:
-- 1. POST /api/auth/register/email-verification/send (email): hanya untuk email
--    yang bisa dipakai mendaftar. Kode 6 angka dikirim ke email itu.
-- 2. POST /api/auth/register/email-verification/confirm (email, code): kode
--    cocok -> server memberi token verifikasi (acak 256-bit) ke halaman.
-- 3. POST /api/auth/register membawa email_verification_token: akun langsung
--    tersimpan sebagai terkonfirmasi (users.email_verified_at terisi) dan
--    pendaftar langsung masuk. Token hanya berlaku untuk email yang sama,
--    1 jam, dan sekali pakai.
-- Pendaftaran tanpa token tetap memakai alur lama (email_verification_codes).
--
-- Tabel sendiri, terpisah dari email_verification_codes: di sini belum ada
-- akun, jadi barisnya dikenali dari email, bukan users.id.
--
-- Kode dan token mentah tidak disimpan, hanya hash SHA-256-nya. Satu baris per
-- kode yang dikirim; kode lama yang belum dipakai dicabut (revoked_at) begitu
-- kode baru dikirim. Baris yang lebih tua dari 30 hari dihapus saat kode baru
-- dibuat, supaya email orang yang tidak jadi mendaftar tidak tersimpan lama.

CREATE TABLE IF NOT EXISTS registration_email_codes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL,
  code_hash CHAR(64) NOT NULL,
  attempt_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  verified_at DATETIME NULL,
  token_hash CHAR(64) NULL,
  token_expires_at DATETIME NULL,
  used_at DATETIME NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_registration_email_codes_token (token_hash),
  KEY idx_registration_email_codes_email_created (email, created_at),
  KEY idx_registration_email_codes_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
