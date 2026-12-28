-- Nama menu pilihan showroom (keputusan pemilik produk 2026-12-28): pemilik
-- showroom mengganti nama menu dan nama grup di menu samping dasbornya
-- sendiri lewat halaman Master Menu. Nama itu juga dipakai judul halaman.
-- Setiap showroom bisa berbeda; showroom tanpa baris di sini memakai nama
-- dari Master Sidebar (master_data app.sidebar).
--
-- menu_key = kunci item Master Sidebar peran seller, mis. seller.cars atau
-- seller.group_showroom. Simpan = semua baris showroom itu diganti.
CREATE TABLE showroom_menu_labels (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  menu_key VARCHAR(80) NOT NULL,
  label VARCHAR(40) NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_showroom_menu_labels_showroom_key (showroom_id, menu_key),
  CONSTRAINT fk_showroom_menu_labels_showroom FOREIGN KEY (showroom_id) REFERENCES showrooms (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
