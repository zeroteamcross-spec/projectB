-- Fitur "Domain Custom" per paket ("Termasuk Domain Custom" di Master
-- Harga). Snapshot persis seperti selected_plan_listing_limit: diisi ulang
-- setiap kali showroom memilih atau mengganti paket
-- (ShowroomService::resolveSelectedPlan()/applyShowroomUpdate()), jadi
-- showroom yang sudah memakai paket tidak ikut berubah saat Master Harga
-- diubah.
--
-- NULL = termasuk (showroom belum memilih paket sejak kolom ini ada; semua
-- paket lama termasuk Domain Custom). 0 = paket tanpa Domain Custom: domain
-- tidak bisa didaftarkan/diverifikasi/diaktifkan, dan domain yang sudah
-- aktif berhenti melayani pengunjung. Lihat
-- app/Modules/Showrooms/Support/PlanCustomDomain.php.
ALTER TABLE showrooms
    ADD COLUMN selected_plan_allows_custom_domain TINYINT(1) NULL AFTER selected_plan_marketing_limit;
