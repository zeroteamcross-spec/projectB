-- Slider Showroom, aturan baru (keputusan pemilik produk 2026-12-23, sore):
-- - setiap showroom boleh punya 1 slider tanpa melihat paketnya, jadi fitur
--   paket "Termasuk Slider Showroom" dihapus;
-- - slider tambahan dibeli lewat Add-on Slider (pricing.addons type
--   "slider"), boleh dibeli semua paket. showroom_addons.addon_type dan
--   showroom_addon_payments.addon_type sudah varchar(20), jadi tidak perlu
--   diubah;
-- - yang dihitung: slider yang belum diarsipkan. Saat batas turun, slider
--   kelebihan diarsipkan otomatis (ShowroomLimitEnforcer).
-- Lihat app/Modules/Showrooms/Support/ShowroomSliderLimit.php.
--
-- Kolom snapshot pagi ini (20261223_showroom_sliders.sql) tidak dipakai
-- lagi. Jalankan SETELAH kode baru terpasang: kode lama masih membacanya.
-- Nilai pricing.plans[].allows_custom_slider yang tersisa di master_data
-- diabaikan dan hilang sendiri saat paket disimpan lagi di Master Harga.
ALTER TABLE showrooms
    DROP COLUMN IF EXISTS selected_plan_allows_custom_slider;
