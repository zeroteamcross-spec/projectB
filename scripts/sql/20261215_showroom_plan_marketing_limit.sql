-- Batas jumlah marketing aktif per paket ("Batasi jumlah marketing" di
-- Master Harga). Snapshot persis seperti selected_plan_listing_limit: diisi
-- ulang setiap kali showroom memilih atau mengganti paket
-- (ShowroomService::resolveSelectedPlan()/applyShowroomUpdate()), jadi
-- showroom yang sudah memakai paket tidak ikut berubah saat Master Harga
-- diubah.
--
-- Marketing terikat ke akun pemilik (affiliates.seller_user_id), bukan ke
-- cabang, jadi batasnya dibaca dari cabang utama -- cabang pertama, sama
-- seperti AffiliateRepository::MAIN_SHOWROOM_JOIN -- dan ditegakkan di
-- AffiliateService saat marketing dibuat aktif atau diaktifkan kembali.
-- Marketing nonaktif tidak dihitung.
--
-- NULL = tanpa batas (paket tanpa batas, atau showroom belum memilih paket
-- sejak kolom ini ada). 0 = paket tanpa marketing aktif.
ALTER TABLE showrooms
    ADD COLUMN selected_plan_marketing_limit INT UNSIGNED NULL AFTER selected_plan_staff_limit;
