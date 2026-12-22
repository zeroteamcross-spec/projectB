-- Mitra Carlynk tahap 3: komisi. Rancangan: docs/RANCANGAN_MITRA_CARLYNK.md
-- (keputusan B1-B4, K2-K4). Membutuhkan tabel partners dari
-- 20261222_partner_accounts.sql.

-- Komisi Mitra per pilihan harga sebuah paket Master Harga ("Arti 2"):
-- satu pilihan harga dikenali dari id paket (pricing.plans[].id) dan jumlah
-- bulannya (BillingCycle::months(), lihat PlanBillingOptions). Disimpan di
-- luar pricing.plans karena master itu terbuka untuk publik tanpa login.
-- Diisi dari halaman Master Harga, hanya oleh admin. Pilihan harga tanpa
-- baris di sini tidak memberi komisi (K4). Mengubah aturan hanya berlaku
-- untuk pembayaran sesudahnya (B4): komisi yang sudah tercatat menyimpan
-- salinan aturannya sendiri.
CREATE TABLE IF NOT EXISTS partner_commission_rules (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_id VARCHAR(100) NOT NULL,
  billing_months SMALLINT UNSIGNED NOT NULL,
  commission_type ENUM('percent','flat') NOT NULL,
  commission_value DECIMAL(14,2) NOT NULL,
  updated_by BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_partner_commission_rules_plan_months (plan_id, billing_months),
  CONSTRAINT fk_partner_commission_rules_updated_by
    FOREIGN KEY (updated_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Satu baris per komisi Mitra: dibuat otomatis saat pembayaran paket PERTAMA
-- showroom bawaan Mitra lunas (B2), lewat VA/QRIS Midtrans maupun lewat
-- persetujuan admin. Dasar komisi persen = harga paket saja, tanpa add-on
-- (K2). Kunci unik pada subscription_payment_id menahan pencatatan ganda.
-- ledger_status paid_out dan payout_id diisi saat admin mencairkan
-- (tahap 5, tabel partner_payouts).
CREATE TABLE IF NOT EXISTS partner_commission_ledgers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  partner_id BIGINT UNSIGNED NOT NULL,
  showroom_id BIGINT UNSIGNED NOT NULL,
  subscription_payment_id BIGINT UNSIGNED NOT NULL,
  plan_id VARCHAR(100) NULL,
  plan_name VARCHAR(100) NULL,
  plan_billing_period VARCHAR(50) NULL,
  billing_months SMALLINT UNSIGNED NOT NULL,
  base_amount DECIMAL(14,2) NOT NULL,
  commission_type ENUM('percent','flat') NOT NULL,
  commission_value_snapshot DECIMAL(14,2) NOT NULL,
  commission_amount DECIMAL(14,2) NOT NULL,
  ledger_status ENUM('accrued','paid_out') NOT NULL DEFAULT 'accrued',
  payout_id BIGINT UNSIGNED NULL,
  accrued_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_partner_commission_ledgers_payment (subscription_payment_id),
  KEY idx_partner_commission_ledgers_partner_status (partner_id, ledger_status, accrued_at),
  KEY idx_partner_commission_ledgers_showroom_id (showroom_id),
  KEY idx_partner_commission_ledgers_payout_id (payout_id),
  CONSTRAINT fk_partner_commission_ledgers_partner
    FOREIGN KEY (partner_id) REFERENCES partners(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_partner_commission_ledgers_showroom
    FOREIGN KEY (showroom_id) REFERENCES showrooms(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_partner_commission_ledgers_payment
    FOREIGN KEY (subscription_payment_id) REFERENCES showroom_subscription_payments(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
