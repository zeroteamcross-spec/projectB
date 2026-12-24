-- Tools Mitra (keputusan pemilik produk 2026-12-24, docs/RANCANGAN_MITRA_CARLYNK.md
-- bagian 11): pengaturan materi promosi Mitra Carlynk.
--
-- promo_greeting: sapaan singkat yang Mitra tulis sendiri, tampil di gambar
-- promosi (Status WA, flyer) dan di kotak "Direkomendasikan oleh" di
-- carlynk.id. Hanya teks satu baris, paling banyak 80 karakter, tanpa alamat
-- situs (PartnerService::checkGreeting()). NULL = tanpa sapaan.
--
-- is_phone_public: 1 = nomor WhatsApp Mitra tampil di materi promosi dan di
-- kotak carlynk.id (tombol "Tanya lewat WhatsApp"); 0 = disembunyikan, materi
-- hanya memuat nama, kota, QR, dan link Mitra. Bawaan 1 (keputusan: nomor
-- boleh tampil, Mitra bisa menyembunyikannya).
--
-- Jalankan SEBELUM kode baru terpasang: kode lama membaca partners dengan
-- SELECT * dan menulis kolom yang disebut namanya saja, jadi dua kolom baru
-- dengan nilai bawaan ini aman ditambahkan lebih dulu.
ALTER TABLE partners
    ADD COLUMN promo_greeting VARCHAR(80) NULL AFTER city_name,
    ADD COLUMN is_phone_public TINYINT(1) NOT NULL DEFAULT 1 AFTER promo_greeting;
