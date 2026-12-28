-- Pelunasan dibayar pembeli di aplikasi (tahap 2 alur pelunasan, 2026-12-28).
--
-- Pembeli bisa melunasi sisa harga (Cash) sendiri setelah Booking Fee:
-- - lewat Midtrans, hanya Virtual Account bank (QRIS/e-wallet punya batas
--   nominal kecil). Tagihan berlaku 24 jam dan bisa dibatalkan pembeli.
--   Sesi dicatat di transaction_payment_operations (operation_type
--   completion_session, order PELUNASAN-...). Uangnya masuk ke akun Midtrans
--   Carlynk dan diteruskan ke showroom di luar aplikasi.
-- - lewat transfer manual ke rekening showroom, lalu unggah bukti; showroom
--   yang mengonfirmasi atau menolak. Bukti pelunasan disimpan terpisah dari
--   bukti Booking Fee.
-- Showroom tetap bisa mencatat pelunasan sendiri; tagihan VA pembeli yang
-- masih aktif dibatalkan otomatis lebih dulu.
--
-- Kolom baru di transactions:
-- - completion_channel: siapa/lewat apa pelunasan tercatat. showroom =
--   dicatat showroom (Cash/Kredit), manual_transfer = bukti transfer pembeli
--   dikonfirmasi showroom, midtrans = VA Midtrans lunas. NULL pada data lama
--   berarti showroom.
-- - completion_payment_method: metode pembeli (bca_va, bni_va, bri_va,
--   mandiri_va, manual_transfer); NULL bila dicatat showroom.
-- - completion_reference: order Midtrans yang melunasi (PELUNASAN-...).
-- - completion_transfer_*: bukti transfer manual pelunasan dari pembeli.
--
-- Jalankan SEBELUM kode baru terpasang.
ALTER TABLE transactions
  ADD COLUMN completion_channel ENUM('showroom', 'manual_transfer', 'midtrans') NULL AFTER completion_recorded_by,
  ADD COLUMN completion_payment_method VARCHAR(30) NULL AFTER completion_channel,
  ADD COLUMN completion_reference VARCHAR(100) NULL AFTER completion_payment_method,
  ADD COLUMN completion_transfer_proof_path VARCHAR(255) NULL AFTER completion_reference,
  ADD COLUMN completion_transfer_note VARCHAR(500) NULL AFTER completion_transfer_proof_path,
  ADD COLUMN completion_transfer_submitted_at DATETIME NULL AFTER completion_transfer_note,
  ADD COLUMN completion_transfer_rejected_at DATETIME NULL AFTER completion_transfer_submitted_at,
  ADD COLUMN completion_transfer_rejected_reason VARCHAR(500) NULL AFTER completion_transfer_rejected_at;
