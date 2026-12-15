-- Menu "Data Pelanggan" di sidebar pemilik showroom, di grup Sales & CRM
-- (seller.group_sales), setelah Transaksi. Sidebar seller dibaca dari master
-- data app.sidebar; SELLER_LINKS di sidebar.js hanya cadangan saat master
-- data kosong. Hanya role seller (pemilik): staf memakai STAFF_LINKS dan
-- tidak pernah melihat menu ini. Pola sama dengan 20260930_staff_sidebar_menu.sql.
SET @master_sidebar_key = 'app.sidebar';
SET @customers_menu_exists = (
    SELECT COUNT(*)
    FROM master_data
    WHERE master_key = @master_sidebar_key
      AND JSON_SEARCH(data_json, 'one', 'seller.customers', NULL, '$.items[*].key') IS NOT NULL
);

UPDATE master_data
SET data_json = JSON_ARRAY_APPEND(
        data_json,
        '$.items',
        JSON_OBJECT(
            'id', 'sidebar_seller_customers',
            'key', 'seller.customers',
            'role', 'seller',
            'label', 'Data Pelanggan',
            'route', '/seller/customers',
            'icon', 'addressBook',
            'order', 65,
            'parent_key', 'seller.group_sales',
            'is_parent', false,
            'is_visible', true,
            'is_active', true,
            'meta', JSON_OBJECT(),
            'updated_at', '2026-12-15T00:00:00.000Z'
        )
    ),
    updated_at = NOW()
WHERE master_key = @master_sidebar_key
  AND @customers_menu_exists = 0;

UPDATE api_versions
SET version_number = version_number + 1,
    updated_at = NOW()
WHERE resource_name = @master_sidebar_key
  AND @customers_menu_exists = 0;
