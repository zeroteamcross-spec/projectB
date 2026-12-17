-- Add-on paket showroom: tambahan listing mobil dan tambahan marketing aktif
-- (keputusan pemilik produk 2026-12-17, lihat docs/TUGAS_ADDON_MASTER_HARGA.md).
--
-- Pilihan add-on (jumlah 1-20 dan harga per bulan) diatur Admin di Master
-- Harga dan disimpan di master_data "pricing.addons"; paket yang boleh
-- membelinya ditandai di "pricing.plans" (allows_listing_addon,
-- allows_marketing_addon). Tabel di bawah hanya menyimpan add-on yang
-- dimiliki showroom dan pembayarannya.
--
-- Aturan harga: add-on mengikuti masa aktif paket. Dibeli di tengah masa
-- paket = harga per bulan x sisa bulan paket (dibulatkan ke bawah, minimal 1);
-- naik ke pilihan lebih besar = selisih harga per bulan x sisa bulan. Saat
-- paket diperpanjang (atau diganti), add-on ikut tagihan paket dengan harga
-- terbaru x jumlah bulan durasinya, dikurangi sisa bulan add-on yang sudah
-- dibayar. Turun atau berhenti berlaku mulai perpanjangan berikutnya.

-- Add-on milik showroom: paling banyak satu per jenis. Baris yang sudah
-- berhenti dipakai lagi kalau showroom membeli jenis yang sama.
--   period_ends_at: akhir masa yang sudah dibayar (sama dengan
--     subscription_next_due_at paket saat dibayar).
--   renewal_action: keep | change | stop -- rencana untuk perpanjangan
--     berikutnya; change memakai renewal_option_id.
--   billed_*: baris add-on di tagihan paket yang sedang menunggu (diisi saat
--     bukti transfer paket diunggah atau Virtual Account paket dibuat,
--     dikosongkan saat ditolak atau paket diganti). Saat tagihan itu lunas,
--     billed_* menjadi add-on aktif; add-on yang tidak ikut ditagih berhenti.
CREATE TABLE IF NOT EXISTS showroom_addons (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  addon_type VARCHAR(20) NOT NULL,
  addon_option_id VARCHAR(64) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  monthly_price DECIMAL(14,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  period_ends_at DATETIME NULL,
  renewal_action VARCHAR(20) NOT NULL DEFAULT 'keep',
  renewal_option_id VARCHAR(64) NULL,
  billed_option_id VARCHAR(64) NULL,
  billed_quantity SMALLINT UNSIGNED NULL,
  billed_monthly_price DECIMAL(14,2) NULL,
  billed_months SMALLINT UNSIGNED NULL,
  billed_amount DECIMAL(14,2) NULL,
  billed_at DATETIME NULL,
  started_at DATETIME NOT NULL,
  stopped_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_showroom_addons_showroom_type (showroom_id, addon_type),
  KEY idx_showroom_addons_status (status),
  CONSTRAINT fk_showroom_addons_showroom_id FOREIGN KEY (showroom_id) REFERENCES showrooms(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pembayaran add-on di tengah masa paket (beli baru atau naik). Satu baris per
-- pembayaran, termasuk yang ditolak atau dibatalkan, sebagai riwayat.
--   status: pending_payment (Virtual Account dibuat, belum dibayar) |
--     pending_verification (bukti transfer menunggu Admin) | paid |
--     rejected | cancelled | expired (Virtual Account lewat waktu).
--   months/amount: dihitung server saat pembayaran dibuat.
--   period_ends_at: akhir masa paket yang dibayar add-on ini.
CREATE TABLE IF NOT EXISTS showroom_addon_payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  addon_type VARCHAR(20) NOT NULL,
  addon_option_id VARCHAR(64) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  monthly_price DECIMAL(14,2) NOT NULL,
  previous_quantity SMALLINT UNSIGNED NULL,
  previous_monthly_price DECIMAL(14,2) NULL,
  months SMALLINT UNSIGNED NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  period_ends_at DATETIME NOT NULL,
  payment_method VARCHAR(20) NOT NULL,
  status VARCHAR(30) NOT NULL,
  proof_path VARCHAR(255) NULL,
  proof_note VARCHAR(255) NULL,
  proof_submitted_at DATETIME NULL,
  midtrans_order_id VARCHAR(100) NULL,
  midtrans_transaction_id VARCHAR(100) NULL,
  midtrans_payment_data TEXT NULL,
  midtrans_expires_at DATETIME NULL,
  midtrans_paid_at DATETIME NULL,
  decided_at DATETIME NULL,
  decided_by BIGINT UNSIGNED NULL,
  rejected_reason VARCHAR(255) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_showroom_addon_payments_midtrans_order (midtrans_order_id),
  KEY idx_showroom_addon_payments_showroom (showroom_id, created_at),
  KEY idx_showroom_addon_payments_status (status),
  CONSTRAINT fk_showroom_addon_payments_showroom_id FOREIGN KEY (showroom_id) REFERENCES showrooms(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_showroom_addon_payments_decided_by FOREIGN KEY (decided_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Riwayat pembayaran paket ikut mencatat add-on yang ditagih bersama paket.
--   addons_amount: jumlah add-on di tagihan itu (NULL = tanpa add-on).
--   addons_data: JSON baris add-on (jenis, jumlah, harga per bulan, bulan,
--     jumlah bayar).
ALTER TABLE showroom_subscription_payments
  ADD COLUMN addons_amount DECIMAL(14,2) NULL AFTER plan_billing_period,
  ADD COLUMN addons_data TEXT NULL AFTER addons_amount;
