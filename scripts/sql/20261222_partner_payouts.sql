-- Mitra Carlynk tahap 5: pencairan komisi. Rancangan: docs/RANCANGAN_MITRA_CARLYNK.md
-- (keputusan D1, D2, K5, K8). Membutuhkan tabel partners dan
-- partner_commission_ledgers (20261222_partner_accounts.sql,
-- 20261222_partner_commissions.sql; nama berkas ini terurut sesudahnya).

-- Satu baris per transfer komisi ke Mitra. Admin mentransfer lewat bank,
-- lalu menandai "Sudah ditransfer" dan mengunggah bukti. Transfer memuat
-- semua komisi Mitra yang belum ditransfer dan tercatat sebelum Senin
-- 00.00 WIB minggu itu (cutoff_at, yaitu sampai Minggu 23.59), minimal
-- Rp50.000. Rekening tujuan disalin saat transfer, karena Mitra bisa
-- mengubah rekeningnya sesudahnya. Bukti disimpan di penyimpanan privat dan
-- hanya dibuka untuk admin dan Mitra pemiliknya.
CREATE TABLE IF NOT EXISTS partner_payouts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  partner_id BIGINT UNSIGNED NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  ledger_count INT UNSIGNED NOT NULL,
  cutoff_at DATETIME NOT NULL,
  bank_type VARCHAR(100) NOT NULL,
  bank_name VARCHAR(100) NOT NULL,
  bank_account_number VARCHAR(50) NOT NULL,
  bank_account_name VARCHAR(225) NOT NULL,
  proof_path VARCHAR(255) NOT NULL,
  note VARCHAR(255) NULL,
  transferred_at DATETIME NOT NULL,
  transferred_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  KEY idx_partner_payouts_partner_transferred (partner_id, transferred_at),
  KEY idx_partner_payouts_transferred_at (transferred_at),
  CONSTRAINT fk_partner_payouts_partner
    FOREIGN KEY (partner_id) REFERENCES partners(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_partner_payouts_transferred_by
    FOREIGN KEY (transferred_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Komisi yang ikut sebuah transfer menunjuk ke baris transfernya.
ALTER TABLE partner_commission_ledgers
  ADD CONSTRAINT fk_partner_commission_ledgers_payout
    FOREIGN KEY (payout_id) REFERENCES partner_payouts(id)
    ON DELETE RESTRICT ON UPDATE CASCADE;
