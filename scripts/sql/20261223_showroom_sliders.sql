-- Slider Showroom: pemilik showroom membuat slidernya sendiri untuk Beranda
-- pembeli showroom itu (menu showroom "Slider", /seller/sliders). Keputusan
-- pemilik produk 2026-12-23:
-- - tampil hanya di Beranda pembeli (buyer_home); kalau showroom punya
--   slider aktif, slider showroom MENGGANTIKAN slider admin Carlynk di sana;
-- - isiannya sama dengan slider admin (gambar, teks, tombol, template,
--   animasi, jadwal), tanpa pilihan posisi;
-- - hanya pemilik (bukan staf);
-- - fitur paket "Termasuk Slider Showroom" di Master Harga, awalnya tidak
--   dicentang di paket mana pun, disalin ke showroom saat memilih atau
--   mengganti paket (seperti Domain Custom).
-- Lihat app/Modules/Showrooms/Support/PlanCustomSlider.php dan
-- app/Modules/Sliders/Services/ShowroomSliderService.php.

-- NULL = slider admin Carlynk (semua slider yang sudah ada). Terisi = slider
-- milik showroom itu; tidak pernah tampil di halaman admin Slider, landing,
-- atau katalog publik.
ALTER TABLE sliders
    ADD COLUMN showroom_id BIGINT UNSIGNED NULL AFTER id,
    ADD KEY sliders_showroom_active_order_idx (showroom_id, is_active, sort_order),
    ADD CONSTRAINT fk_sliders_showroom
        FOREIGN KEY (showroom_id) REFERENCES showrooms(id)
        ON DELETE CASCADE ON UPDATE CASCADE;

-- Snapshot fitur paket, sama seperti selected_plan_allows_custom_domain,
-- tetapi NULL = TIDAK termasuk (fitur baru; showroom yang belum memilih
-- paket lagi sejak kolom ini ada belum mendapatkannya).
ALTER TABLE showrooms
    ADD COLUMN selected_plan_allows_custom_slider TINYINT(1) NULL AFTER selected_plan_allows_custom_domain;

-- Menu "Slider" di sidebar showroom, grup Showroom, sesudah Showroom Saya.
-- Staf showroom memakai menu bawaannya sendiri (STAFF_LINKS di sidebar.js),
-- jadi menu ini tidak tampil untuk staf. Pola sama dengan
-- 20261222_partner_admin_sidebar_menu.sql. Tidak menambah apa pun bila
-- menunya sudah ada.
SET @master_sidebar_key = 'app.sidebar';
SET @sliders_menu_exists = (
    SELECT COUNT(*)
    FROM master_data
    WHERE master_key = @master_sidebar_key
      AND (
          JSON_SEARCH(data_json, 'one', 'seller.sliders', NULL, '$.items[*].key') IS NOT NULL
          OR JSON_SEARCH(data_json, 'one', '/seller/sliders', NULL, '$.items[*].route') IS NOT NULL
      )
);

UPDATE master_data
SET data_json = JSON_ARRAY_APPEND(
        data_json,
        '$.items',
        JSON_OBJECT(
            'id', 'sidebar_seller_sliders',
            'key', 'seller.sliders',
            'role', 'seller',
            'label', 'Slider',
            'route', '/seller/sliders',
            'icon', 'image',
            'order', 25,
            'parent_key', 'seller.group_showroom',
            'is_parent', false,
            'is_visible', true,
            'is_active', true,
            'meta', JSON_OBJECT(),
            'updated_at', '2026-12-23T00:00:00.000Z'
        )
    ),
    updated_at = NOW()
WHERE master_key = @master_sidebar_key
  AND @sliders_menu_exists = 0;

UPDATE api_versions
SET version_number = version_number + 1,
    updated_at = NOW()
WHERE resource_name = @master_sidebar_key
  AND @sliders_menu_exists = 0;
