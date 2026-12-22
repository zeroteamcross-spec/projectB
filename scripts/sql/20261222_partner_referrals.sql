-- Mitra Carlynk tahap 2: link Mitra (carlynk.id/?sub={kode}) dan showroom
-- bawaan Mitra. Rancangan: docs/RANCANGAN_MITRA_CARLYNK.md. Membutuhkan
-- tabel partners dari 20261222_partner_accounts.sql.

-- Satu baris setiap link Mitra dibuka (POST /api/partner/clicks), hanya
-- untuk kode Mitra yang aktif. Pola yang sama dengan affiliate_click_logs
-- milik Marketing; partners.total_clicks ikut bertambah satu. Browser yang
-- sama tidak dihitung lagi dalam 5 menit untuk kode yang sama.
CREATE TABLE IF NOT EXISTS partner_click_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  partner_id BIGINT UNSIGNED NOT NULL,
  clicked_at DATETIME NOT NULL,
  ip_address VARCHAR(50) NULL,
  user_agent VARCHAR(255) NULL,
  landing_url TEXT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_partner_click_logs_partner_id (partner_id),
  KEY idx_partner_click_logs_clicked_at (clicked_at),
  CONSTRAINT fk_partner_click_logs_partner
    FOREIGN KEY (partner_id) REFERENCES partners(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mitra yang membawa showroom: dikunci saat pemilik menekan "Daftarkan
-- showroom" (keputusan K1), dari kode Mitra yang tersimpan di browser
-- pendaftar. Kode yang tidak dikenal, atau milik Mitra nonaktif, diabaikan
-- (K6), jadi kolom ini NULL. Kodenya disimpan juga apa adanya, seperti
-- transactions.affiliate_referral_code_snapshot. Showroom lama tetap NULL.
ALTER TABLE showrooms
  ADD COLUMN partner_id BIGINT UNSIGNED NULL,
  ADD COLUMN partner_referral_code_snapshot VARCHAR(30) NULL,
  ADD KEY idx_showrooms_partner_id (partner_id),
  ADD CONSTRAINT fk_showrooms_partner
    FOREIGN KEY (partner_id) REFERENCES partners(id)
    ON DELETE SET NULL ON UPDATE CASCADE;
