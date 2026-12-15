-- Harga perpanjangan untuk paket yang harga diskonnya hanya berlaku di
-- pembayaran pertama (opsi "Pembayaran pertama" di Master Harga).
--
-- Saat showroom yang belum pernah membayar paket apa pun memilih paket seperti
-- itu, selected_plan_price diisi harga diskon (tagihan pertama) dan kolom ini
-- diisi harga asli. Begitu pembayaran pertama dikonfirmasi -- oleh Admin atau
-- otomatis lewat Midtrans -- harga asli dipindah ke selected_plan_price dan
-- kolom ini dikosongkan (ShowroomRepository::updateSubscriptionConfirmation()),
-- jadi setiap perpanjangan memakai harga asli. Lihat
-- ShowroomService::planPricesFor().
--
-- NULL berarti perpanjangan memakai selected_plan_price apa adanya (paket
-- tanpa diskon, diskon untuk semua pembayaran, atau pembayaran pertama sudah
-- lewat). Showroom yang sudah ada tidak berubah.
ALTER TABLE showrooms
    ADD COLUMN selected_plan_renewal_price DECIMAL(14,2) NULL AFTER selected_plan_price;
