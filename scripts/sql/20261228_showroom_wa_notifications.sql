-- Notifikasi WA per showroom (tugas 084, keputusan pemilik produk
-- 2026-12-28): pesan WhatsApp dikirim dari nomor WA Gateway showroom saat
-- sistem mencatat kejadian penting (Booking Fee dibayar, pelunasan, serah
-- terima, pendaftar marketing, komisi, ...). Pemilik showroom mengatur
-- sendiri di halaman WA Gateway: kejadian mana yang aktif, tujuannya
-- (nomor WA showroom / marketing), dan teks pesannya. Daftar kejadian ada
-- di kode (WaNotificationCatalog) dan ditambah bertahap.
--
-- Pengaturan: satu baris per showroom per kejadian. Showroom/kejadian tanpa
-- baris = mati (tidak ada pesan). templates_json hanya berisi teks yang
-- diubah pemilik; tujuan tanpa teks memakai teks awal dari kode.
CREATE TABLE showroom_wa_notification_settings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  event_key VARCHAR(80) NOT NULL,
  is_enabled TINYINT(1) NOT NULL DEFAULT 0,
  recipients_json TEXT NULL,
  templates_json MEDIUMTEXT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_showroom_wa_notification_settings_event (showroom_id, event_key),
  CONSTRAINT fk_showroom_wa_notification_settings_showroom FOREIGN KEY (showroom_id) REFERENCES showrooms (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Riwayat kirim: setiap pesan yang dicoba dikirim (sent), gagal (failed),
-- atau dilewati karena nomor tujuan kosong (skipped). Juga pencegah kirim
-- dua kali: kejadian + tujuan + sumber yang sudah "sent" tidak dikirim lagi.
CREATE TABLE showroom_wa_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  event_key VARCHAR(80) NOT NULL,
  recipient_key VARCHAR(30) NOT NULL,
  recipient_phone VARCHAR(20) NULL,
  source_type VARCHAR(40) NOT NULL,
  source_id VARCHAR(80) NOT NULL,
  message_text TEXT NOT NULL,
  status ENUM('sent', 'failed', 'skipped') NOT NULL,
  error_message VARCHAR(255) NULL,
  provider_message_id VARCHAR(191) NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_showroom_wa_messages_showroom_created (showroom_id, created_at),
  KEY idx_showroom_wa_messages_source (showroom_id, event_key, recipient_key, source_type, source_id),
  CONSTRAINT fk_showroom_wa_messages_showroom FOREIGN KEY (showroom_id) REFERENCES showrooms (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
