-- Upload Inspeksi di halaman Inspeksi showroom (permintaan pemilik produk
-- 2026-12-28).
--
-- showrooms.inspection_mode: cara showroom mengisi inspeksi mobilnya.
--   'input'  = checklist dari Master Inspeksi, seperti sebelumnya (bawaan)
--   'upload' = gambar atau PDF hasil inspeksi yang diunggah per mobil
-- Pembeli melihat inspeksi sesuai pilihan ini di bawah Deskripsi pada halaman
-- mobil. Data versi yang tidak dipilih tetap tersimpan, hanya tidak tampil.
--
-- car_inspection_files: file inspeksi versi upload. Paling banyak 10 file per
-- mobil, 10 MB per file. Gambar disimpan sebagai WebP, PDF apa adanya.
-- Langsung tampil untuk pembeli selama iklan mobilnya tayang dan showroomnya
-- memakai versi upload. original_name hanya untuk showroom (tidak dikirim ke
-- pembeli). File dihapus langsung, baris ikut terhapus.
--
-- Jalankan SEBELUM kode baru terpasang: kode baru membaca kolom dan tabel ini
-- di setiap daftar mobil, sedangkan kode lama tidak membacanya.
ALTER TABLE showrooms
  ADD COLUMN inspection_mode ENUM('input', 'upload') NOT NULL DEFAULT 'input';

CREATE TABLE car_inspection_files (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  car_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NULL,
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  mime_type VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_car_inspection_files_car (car_id, sort_order),
  KEY idx_car_inspection_files_user (user_id),
  CONSTRAINT fk_car_inspection_files_car FOREIGN KEY (car_id) REFERENCES cars (id) ON DELETE CASCADE,
  CONSTRAINT fk_car_inspection_files_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
