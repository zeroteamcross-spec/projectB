-- Rekening komisi Marketing (tugas 085, keputusan pemilik produk
-- 2026-12-29): Bank, Nomor rekening, dan Atas nama rekening tempat admin
-- mentransfer komisi Marketing. Sama seperti rekening showroom dan Mitra:
-- bank disimpan sebagai slug Master Bank (`payments.banks`), nomor rekening
-- angka saja (5-20 angka), atas nama paling panjang 225 karakter.
--
-- affiliates: rekening Marketing. Diisi lewat Daftar Marketing (disalin saat
-- pendaftar disetujui), Profil marketing, atau form Tambah/Edit Marketing
-- pemilik showroom. NULL ketiganya = belum diisi (Marketing lama); sekali
-- tersimpan tidak bisa dikosongkan lagi.
ALTER TABLE affiliates
  ADD COLUMN bank_type VARCHAR(100) NULL AFTER status,
  ADD COLUMN bank_account_number VARCHAR(50) NULL AFTER bank_type,
  ADD COLUMN bank_account_name VARCHAR(225) NULL AFTER bank_account_number;

-- affiliate_applications: rekening yang diisi pendaftar di Daftar Marketing
-- (wajib sejak 2026-12-29). Pendaftaran lama tetap NULL.
ALTER TABLE affiliate_applications
  ADD COLUMN bank_type VARCHAR(100) NULL AFTER email,
  ADD COLUMN bank_account_number VARCHAR(50) NULL AFTER bank_type,
  ADD COLUMN bank_account_name VARCHAR(225) NULL AFTER bank_account_number;
