-- Data Pelanggan: nama dan nomor WhatsApp yang diisi pengunjung di popup
-- "Chat dengan Showroom" (tombol Pesan di menu bawah katalog), untuk halaman
-- Data Pelanggan di dasbor pemilik showroom.
--
-- Satu baris per nomor pelanggan per nomor WhatsApp tujuan di satu showroom:
-- chat lagi ke nomor yang sama hanya memperbarui baris itu (nama terbaru,
-- waktu chat terakhir, jumlah chat); chat lewat marketing lain (nomor tujuan
-- berbeda) menjadi baris baru. Keputusan pemilik produk 2026-12-15.
--
-- whatsapp_target ditentukan server dari data showroom/marketing, bukan dari
-- kiriman browser. affiliate_id hanya terisi bila chat menuju nomor milik
-- marketing itu sendiri.
--
-- ip_address hanya dipakai untuk membatasi kiriman beruntun dari satu alamat
-- (pembatas spam endpoint publik), tidak ditampilkan ke showroom.

CREATE TABLE IF NOT EXISTS customer_contacts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  affiliate_id BIGINT UNSIGNED NULL,
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  whatsapp_target VARCHAR(20) NOT NULL,
  contact_count INT UNSIGNED NOT NULL DEFAULT 1,
  last_contacted_at DATETIME NOT NULL,
  ip_address VARCHAR(50) NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_customer_contacts_showroom_phone_target (showroom_id, customer_phone, whatsapp_target),
  KEY idx_customer_contacts_showroom_last (showroom_id, last_contacted_at),
  KEY idx_customer_contacts_affiliate (affiliate_id),
  KEY idx_customer_contacts_ip_created (ip_address, created_at),
  CONSTRAINT fk_customer_contacts_showroom
    FOREIGN KEY (showroom_id) REFERENCES showrooms(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_customer_contacts_affiliate
    FOREIGN KEY (affiliate_id) REFERENCES affiliates(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
