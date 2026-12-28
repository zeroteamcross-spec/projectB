-- Alur pelunasan (permintaan pemilik produk 2026-12-28, tugas 083/090/091).
--
-- Booking Fee tidak lagi menutup transaksi. Alurnya sekarang:
--   pending_payment -> dp_paid (Booking Fee dibayar, mobil Dipesan)
--   -> paid (pelunasan Cash/Kredit dicatat, mobil Terjual, komisi Marketing
--      tercatat, batas cair 14 hari kerja sejak tanggal pelunasan)
--   -> completed (unit sudah diserahkan ke pembeli).
-- Retur boleh dari dp_paid atau paid, selama unit belum diserahkan.
--
-- Kolom baru di transactions:
-- - completion_method: cara pelunasan, cash = tunai/transfer penuh,
--   credit = kredit (DP pembeli + pencairan leasing).
-- - completion_amount: nominal pelunasan yang diterima showroom.
-- - completion_paid_at: tanggal pelunasan (dasar laporan dan batas cair komisi).
-- - completion_note: catatan pelunasan (mis. nama leasing).
-- - completion_recorded_by: user yang mencatat pelunasan.
-- - delivered_at, delivery_note, delivery_photo_path, delivered_by: serah
--   terima unit. Foto disimpan privat di storage transactions/{id}/delivery.
--
-- Data lama: transaksi yang Booking Fee-nya sudah dibayar (dp_paid, dan satu
-- transaksi lunas lama berstatus paid) dianggap sudah selesai menurut alur
-- lama, jadi dijadikan completed. Mobil tetap Terjual, komisinya tetap.
--
-- Jalankan SEBELUM kode baru terpasang: kode baru membaca kolom ini di setiap
-- transaksi, sedangkan kode lama tidak membacanya.
ALTER TABLE transactions
  ADD COLUMN completion_method ENUM('cash', 'credit') NULL AFTER return_reason,
  ADD COLUMN completion_amount BIGINT NULL AFTER completion_method,
  ADD COLUMN completion_paid_at DATETIME NULL AFTER completion_amount,
  ADD COLUMN completion_note VARCHAR(500) NULL AFTER completion_paid_at,
  ADD COLUMN completion_recorded_by BIGINT UNSIGNED NULL AFTER completion_note,
  ADD COLUMN delivered_at DATETIME NULL AFTER completion_recorded_by,
  ADD COLUMN delivery_note VARCHAR(500) NULL AFTER delivered_at,
  ADD COLUMN delivery_photo_path VARCHAR(255) NULL AFTER delivery_note,
  ADD COLUMN delivered_by BIGINT UNSIGNED NULL AFTER delivery_photo_path,
  ADD KEY idx_transactions_completion_paid_at (completion_paid_at);

UPDATE transactions
SET transaction_status = 'completed',
    remaining_amount = 0,
    completion_paid_at = COALESCE(paid_at, updated_at, created_at),
    completion_note = 'Alur lama: Booking Fee dianggap lunas, diselesaikan otomatis 28 Des 2026.',
    delivered_at = COALESCE(paid_at, updated_at, created_at),
    updated_at = NOW()
WHERE transaction_status IN ('dp_paid', 'paid')
  AND deleted_at IS NULL;
