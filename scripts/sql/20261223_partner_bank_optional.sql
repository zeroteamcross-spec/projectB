-- Daftar Mitra tanpa rekening (keputusan pemilik produk 2026-12-23): formulir
-- /mitra/daftar tidak lagi meminta Bank, Nomor rekening, dan Atas nama
-- rekening, supaya pendaftaran lebih cepat. Rekening diisi nanti di Profil
-- Mitra (/mitra/profil).
--
-- NULL berarti rekening belum diisi. Ketiga kolom selalu terisi atau kosong
-- bersama (PartnerService::checkProfile()). Mitra tanpa rekening tetap
-- mendapat komisi, tetapi belum bisa ditransfer (PartnerAdminService).
-- partner_payouts tidak diubah: salinan rekening saat transfer tetap wajib.
--
-- Jalankan SEBELUM kode baru terpasang: kode lama tidak pernah menulis NULL,
-- jadi aman dijalankan lebih dulu.
ALTER TABLE partners
    MODIFY bank_type VARCHAR(100) NULL,
    MODIFY bank_account_number VARCHAR(50) NULL,
    MODIFY bank_account_name VARCHAR(225) NULL;
