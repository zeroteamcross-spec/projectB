-- Sosial media showroom (permintaan pemilik produk 2026-12-30): pemilik
-- mengisi akun Instagram, Facebook, YouTube, dan TikTok di Showroom Saya, lalu
-- tombolnya tampil di kartu Info Showroom pada Beranda pembeli.
--
-- Pemilik boleh mengetik nama akun atau link; server selalu menyimpan link
-- https lengkap ke situs jaringan itu (App\Modules\Showrooms\Support\
-- ShowroomSocialLinks). NULL = akun itu tidak diisi dan tombolnya tidak tampil.
--
-- Jalankan SEBELUM kode baru terpasang: kode baru membaca kolom ini setiap kali
-- data showroom dibuka, sedangkan kode lama tidak membacanya.
ALTER TABLE showrooms
  ADD COLUMN instagram_url VARCHAR(255) NULL AFTER tab_title,
  ADD COLUMN facebook_url VARCHAR(255) NULL AFTER instagram_url,
  ADD COLUMN youtube_url VARCHAR(255) NULL AFTER facebook_url,
  ADD COLUMN tiktok_url VARCHAR(255) NULL AFTER youtube_url;
