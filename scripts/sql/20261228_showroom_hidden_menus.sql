-- Menu yang disembunyikan showroom (keputusan pemilik produk 2026-12-28,
-- tugas 077 "Menu Inspeksi dihilangkan"): di halaman Master Menu, pemilik
-- showroom bisa menyembunyikan menu yang tidak dipakai dari menu samping
-- dasbornya (pemilik dan staf showroom itu). Halamannya sendiri tetap ada.
-- Setiap showroom bisa berbeda; showroom tanpa baris di sini menampilkan
-- semua menu dari Master Sidebar (master_data app.sidebar).
--
-- menu_key = kunci item Master Sidebar peran seller, mis. seller.inspection.
-- Master Menu (seller.master_menu) tidak bisa disembunyikan. Simpan di
-- Master Menu = semua baris showroom itu diganti, dalam satu transaksi
-- bersama showroom_menu_labels.
CREATE TABLE showroom_hidden_menus (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  showroom_id BIGINT UNSIGNED NOT NULL,
  menu_key VARCHAR(80) NOT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_showroom_hidden_menus_showroom_key (showroom_id, menu_key),
  CONSTRAINT fk_showroom_hidden_menus_showroom FOREIGN KEY (showroom_id) REFERENCES showrooms (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
