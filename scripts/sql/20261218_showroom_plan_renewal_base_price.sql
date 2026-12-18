-- Diskon perpanjangan untuk promo masa pertama ("Promo masa pertama" di
-- Master Harga): harga normal perpanjangan showroom yang mendapat promo.
--
-- Saat showroom yang belum pernah membayar memilih durasi berpromo,
-- selected_plan_price diisi harga promo, selected_plan_renewal_price dan kolom
-- ini diisi harga normal perpanjangan (harga coret durasi itu). Berbeda dari
-- selected_plan_renewal_price, kolom ini TIDAK dikosongkan setelah pembayaran
-- pertama lunas: setiap tagihan perpanjangan = kolom ini dikurangi diskon
-- perpanjangan yang dibaca dari Master Harga saat tagihan itu dibuat
-- (app/Modules/Showrooms/Support/PromoRenewalPricing.php), jadi Admin bisa
-- mengganti diskonnya kapan pun untuk perpanjangan berikutnya.
--
-- NULL = bukan showroom promo; tagihannya tetap selected_plan_price apa
-- adanya. Showroom yang sudah ada tidak berubah. Kolom ditambahkan hanya
-- kalau belum ada, jadi aman dijalankan ulang.
SET @kolom_ada := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'showrooms'
    AND COLUMN_NAME = 'selected_plan_renewal_base_price'
);
SET @sql := IF(@kolom_ada = 0,
    'ALTER TABLE showrooms ADD COLUMN selected_plan_renewal_base_price DECIMAL(14,2) NULL AFTER selected_plan_renewal_price',
    'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
