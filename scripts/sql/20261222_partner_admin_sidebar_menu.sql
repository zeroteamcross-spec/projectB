-- Menu "Mitra Carlynk" di sidebar admin, sesudah Settlements. Halamannya
-- /admin/mitra punya tiga tab: Daftar Mitra, Komisi, dan Pencairan.
-- Sidebar admin dibaca dari master data app.sidebar; ADMIN_LINKS di
-- sidebar.js hanya cadangan saat master data kosong. Rancangan:
-- docs/RANCANGAN_MITRA_CARLYNK.md bagian 6. Pola sama dengan
-- 20261215_customer_contacts_sidebar_menu.sql. Tidak menambah apa pun bila
-- menunya sudah ada (mis. sudah ditambahkan lewat Master Sidebar).
SET @master_sidebar_key = 'app.sidebar';
SET @partners_menu_exists = (
    SELECT COUNT(*)
    FROM master_data
    WHERE master_key = @master_sidebar_key
      AND (
          JSON_SEARCH(data_json, 'one', 'admin.partners', NULL, '$.items[*].key') IS NOT NULL
          OR JSON_SEARCH(data_json, 'one', '/admin/mitra', NULL, '$.items[*].route') IS NOT NULL
      )
);

UPDATE master_data
SET data_json = JSON_ARRAY_APPEND(
        data_json,
        '$.items',
        JSON_OBJECT(
            'id', 'sidebar_admin_partners',
            'key', 'admin.partners',
            'role', 'admin',
            'label', 'Mitra Carlynk',
            'route', '/admin/mitra',
            'icon', 'users',
            'order', 55,
            'parent_key', '',
            'is_parent', false,
            'is_visible', true,
            'is_active', true,
            'meta', JSON_OBJECT(),
            'updated_at', '2026-12-22T00:00:00.000Z'
        )
    ),
    updated_at = NOW()
WHERE master_key = @master_sidebar_key
  AND @partners_menu_exists = 0;

UPDATE api_versions
SET version_number = version_number + 1,
    updated_at = NOW()
WHERE resource_name = @master_sidebar_key
  AND @partners_menu_exists = 0;
