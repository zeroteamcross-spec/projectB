<?php

declare(strict_types=1);

namespace App\Modules\Tasks\Support;

final class TaskCatalog
{
    public const FIRST_TASK_KEY = 'request-001-transaction-access-and-task-page';

    public const FIRST_TASK_TITLE = 'Sembunyikan Akun Akses pada transaksi dan sediakan halaman daftar tugas.';

    public const FIRST_TASK_DESCRIPTION = 'Pada transactions/new?car_id={id}, sembunyikan card Akun akses beserta tombol Masuk dan Daftar Pembeli. Sediakan halaman khusus berisi daftar permintaan dengan tombol Beres yang mengubah status menjadi sip.';

    public const SHOWROOM_INSPECTION_MASTER_TASK_KEY = 'request-002-showroom-inspection-master';

    public const SHOWROOM_INSPECTION_MASTER_TASK_TITLE = 'Buat Master Inspeksi per cabang showroom dan alur salin master.';

    public const SHOWROOM_INSPECTION_MASTER_TASK_DESCRIPTION = 'Tambahkan Master Inspeksi khusus owner untuk setiap cabang showroom, CRUD item dan status aktif, salin master antar-cabang dengan mode gabung tanpa menghapus data tujuan, lalu gunakan master cabang pada alur inspeksi mobil. Master kosong harus memblokir pengisian dan inspeksi lama wajib dibuat ulang.';

    public const NOTIFICATION_PANEL_DENSITY_TASK_KEY = 'request-003-notification-panel-density';

    public const NOTIFICATION_PANEL_DENSITY_TASK_TITLE = 'Rapikan ukuran font dan card pada panel Notifikasi.';

    public const NOTIFICATION_PANEL_DENSITY_TASK_DESCRIPTION = 'Pada panel Notifikasi, kecilkan font yang terlalu besar, padatkan ukuran card, dan rapikan jarak antar elemen agar daftar lebih nyaman dibaca tanpa mengubah fungsi notifikasi, scroll, atau tombol Lihat semua notifikasi. Gunakan gambar referensi yang disimpan di storage/task-references/.';

    public const ADMIN_MASTER_SIDEBAR_INSPECTION_TASK_KEY = 'request-004-admin-master-sidebar-inspection';

    public const ADMIN_MASTER_SIDEBAR_INSPECTION_TASK_TITLE = 'Periksa dan perbaiki menu Master Inspeksi di Master Sidebar Admin.';

    public const ADMIN_MASTER_SIDEBAR_INSPECTION_TASK_DESCRIPTION = 'BUG diperbaiki: Master Inspeksi kini muncul sebagai child Master pada sidebar dan dapat diatur dari Master Sidebar Admin tanpa menghapus fungsi master inspeksi. Perubahan diuji melalui menu Admin setelah deploy. Referensi: Tugas GitIgnore/master-sidebar-inspeksi-reference-2026-10-18.png.';

    public const BUYER_DESKTOP_USER_NAME_TASK_KEY = 'request-005-buyer-desktop-user-name';

    public const BUYER_DESKTOP_USER_NAME_TASK_TITLE = 'Ubah teks Premium Buyer menjadi nama user yang login di Buyer desktop.';

    public const BUYER_DESKTOP_USER_NAME_TASK_DESCRIPTION = 'Buyer desktop kini memakai nama user yang sedang login pada identitas navigasi dan katalog publik yang sudah terautentikasi, dengan fallback User yang aman. Referensi: Tugas GitIgnore/buyer-desktop-reference-2026-10-18.png.';

    public const ADMIN_MASTER_LOCATION_REGENCIES_TASK_KEY = 'request-006-admin-master-location-regencies';

    public const ADMIN_MASTER_LOCATION_REGENCIES_TASK_TITLE = 'Ambil data kota berdasarkan provinsi untuk Master Lokasi Admin.';

    public const ADMIN_MASTER_LOCATION_REGENCIES_TASK_DESCRIPTION = 'Data provinsi dan kota/kabupaten dibuat ulang dari endpoint resmi wilayah.id: 38 provinsi dibaca dari provinces.json dan setiap kode dipanggil melalui GET https://wilayah.id/api/regencies/[PROVINCE_CODE].json. Hasil 514 kota/kabupaten disimpan dengan code, name, province_code, dan province_name di Tugas GitIgnore/kota.json.';

    public const ADMIN_MASTER_LOCATION_POPULATE_TASK_KEY = 'request-007-admin-master-location-populate';

    public const ADMIN_MASTER_LOCATION_POPULATE_TASK_TITLE = 'Isi data Master Location berdasarkan kota.json.';

    public const ADMIN_MASTER_LOCATION_POPULATE_TASK_DESCRIPTION = 'Master Location diisi melalui browser visible pada halaman admin/master-location berdasarkan Tugas GitIgnore/kota.json. Data digabung dengan data yang sudah ada dan setiap penyimpanan divalidasi melalui respons PUT nyata serta tabel UI.';

    public const ADMIN_MASTER_BRAND_MODAL_UI_TASK_KEY = 'request-008-admin-master-brand-modal-ui';

    public const ADMIN_MASTER_BRAND_MODAL_UI_TASK_TITLE = 'Rapikan modal Edit Brand di Master Brand Admin dan buat responsif.';

    public const ADMIN_MASTER_BRAND_MODAL_UI_TASK_DESCRIPTION = 'Modal Edit Brand dirapikan: deskripsi memakai lebar penuh, model memakai grid responsif, tombol aksi dapat membungkus, dan child model tidak menempel pada kontrol lain. Perubahan divalidasi pada viewport desktop dan mobile. Referensi: Tugas GitIgnore/admin-master-brand-modal-reference-2026-10-18.png.';

    public const ADMIN_MASTER_BRAND_POPULATE_TASK_KEY = 'request-009-admin-master-brand-populate';

    public const ADMIN_MASTER_BRAND_POPULATE_TASK_TITLE = 'Tambahkan brand ke Master Brand berdasarkan brand.json.';

    public const ADMIN_MASTER_BRAND_POPULATE_TASK_DESCRIPTION = 'Master Brand diisi melalui browser visible berdasarkan Tugas GitIgnore/brand.json. Brand yang sudah ada dipertahankan, sedangkan brand sumber yang belum ada ditambahkan bersama model nyata dan divalidasi dari tabel UI serta respons PUT.';

    public const ADMIN_SUBSCRIPTIONS_DUE_CARD_UI_TASK_KEY = 'request-010-admin-subscriptions-due-card-ui';

    public const ADMIN_SUBSCRIPTIONS_DUE_CARD_UI_TASK_TITLE = 'Rapikan card subscriptions due dan ubah text link menjadi tombol.';

    public const ADMIN_SUBSCRIPTIONS_DUE_CARD_UI_TASK_DESCRIPTION = 'Card admin/subscriptions-due dirapikan dengan grid responsif, teks panjang dapat membungkus, action group tidak bertumpuk, dan link bukti/riwayat tampil sebagai kontrol bergaya tombol. Referensi: Tugas GitIgnore/admin-subscriptions-due-card-reference-2026-10-18.png.';

    public const ADMIN_SLIDER_ARCHIVE_BUG_TASK_KEY = 'request-011-admin-slider-archive-bug';

    public const ADMIN_SLIDER_ARCHIVE_BUG_TASK_TITLE = 'Perbaiki BUG slider menghilang setelah diarsipkan.';

    public const ADMIN_SLIDER_ARCHIVE_BUG_TASK_DESCRIPTION = 'Pada halaman admin/sliders, perbaiki BUG ketika slider diarsipkan lalu menghilang seolah-olah terhapus. Pastikan aksi arsip hanya mengubah status menjadi arsip, data tetap tersimpan, dapat dibedakan dari hapus permanen, dan alur daftar/restore tetap aman. Implementasi selesai dan sudah diuji di production; tekan Beres setelah Anda memverifikasi hasil. Tidak ada gambar referensi baru yang terlampir.';

    public const ADMIN_DASHBOARD_IMPERSONATION_CARD_TASK_KEY = 'request-012-admin-dashboard-impersonation-card';

    public const ADMIN_DASHBOARD_IMPERSONATION_CARD_TASK_TITLE = 'Sembunyikan card Impersonation pada Dashboard Admin.';

    public const ADMIN_DASHBOARD_IMPERSONATION_CARD_TASK_DESCRIPTION = 'Pada halaman /admin, sembunyikan card quick action Impersonation agar dashboard lebih ringkas. Fungsi impersonation tetap tersedia melalui User Management, dan layout dashboard harus tetap responsif serta rapi pada desktop dan mobile. Referensi: Tugas GitIgnore/admin-dashboard-impersonation-reference-2026-10-19.png.';

    public const ADMIN_MASTER_BRAND_MODELS_TASK_KEY = 'request-013-admin-master-brand-models';

    public const ADMIN_MASTER_BRAND_MODELS_TASK_TITLE = 'Perbaiki penyimpanan banyak model pada Master Brand.';

    public const ADMIN_MASTER_BRAND_MODELS_TASK_DESCRIPTION = 'Pada halaman admin/master-brand, perbaiki BUG ketika beberapa model ditambahkan berturut-turut tetapi yang tersimpan hanya model terakhir. Nilai model/status yang sudah diisi harus dipertahankan saat baris baru ditambahkan atau dihapus, lalu seluruh model dari Tugas GitIgnore/brand.json harus dapat disimpan sebagai array brand.';

    public const ADMIN_SUBSCRIPTION_PAYMENT_METHODS_TASK_KEY = 'request-014-admin-subscription-payment-methods';

    public const ADMIN_SUBSCRIPTION_PAYMENT_METHODS_TASK_TITLE = 'Atur metode pembayaran pendaftaran showroom dari Master Admin.';

    public const ADMIN_SUBSCRIPTION_PAYMENT_METHODS_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, Admin dapat menentukan apakah pembayaran paket showroom memakai transfer manual, Virtual Account otomatis, atau keduanya. Pengaturan berada pada submenu Master yang dinamis melalui Master Sidebar, tersimpan sebagai master data, tampil sesuai pilihan di UI, dan divalidasi ulang di backend tanpa mengubah metode pembayaran transaksi mobil.';

    public const ADMIN_MASTER_PAYMENT_LABELS_TASK_KEY = 'request-015-admin-master-payment-labels';

    public const ADMIN_MASTER_PAYMENT_LABELS_TASK_TITLE = 'Hapus kata saja dari opsi Master Pembayaran.';

    public const ADMIN_MASTER_PAYMENT_LABELS_TASK_DESCRIPTION = 'Pada halaman admin/master-payment, ubah label Transfer Manual saja menjadi Transfer Manual dan Virtual Account otomatis saja menjadi Virtual Account otomatis tanpa mengubah nilai mode, alur pembayaran, atau fungsi penyimpanan. Referensi: Tugas GitIgnore/admin-master-payment-remove-saja-reference-2026-10-19.png.';

    public const SHOWROOM_PAYMENT_BANK_ICONS_TASK_KEY = 'request-016-showroom-payment-bank-icons';

    public const SHOWROOM_PAYMENT_BANK_ICONS_TASK_TITLE = 'Tampilkan icon bank pada pilihan Virtual Account showroom.';

    public const SHOWROOM_PAYMENT_BANK_ICONS_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, tampilkan icon bank yang sudah tersedia di master pada pilihan BCA, BNI, BRI, dan Mandiri di panel Virtual Account. Referensi: Tugas GitIgnore/daftar-showroom-bank-icons-reference-2026-10-19.png.';

    public const ADMIN_SUBSCRIPTION_NOTIFICATION_PAYMENT_TASK_KEY = 'request-017-admin-subscription-notification-payment';

    public const ADMIN_SUBSCRIPTION_NOTIFICATION_PAYMENT_TASK_TITLE = 'Perbaiki notifikasi pembayaran paket yang tidak menampilkan data.';

    public const ADMIN_SUBSCRIPTION_NOTIFICATION_PAYMENT_TASK_DESCRIPTION = 'Pada notifikasi pembayaran paket pendaftaran baru, saat Admin membuka notifikasi, halaman admin/subscriptions-due harus menampilkan pembayaran paket yang dirujuk oleh notifikasi. Perbaiki pemetaan identifier atau filter data tanpa menghilangkan data pembayaran yang valid. Referensi: Tugas GitIgnore/admin-notification-subscription-payment-missing-reference-2026-10-19.png.';

    public const SHOWROOM_REGISTER_DUPLICATE_EMAIL_TASK_KEY = 'request-018-showroom-register-duplicate-email';

    public const SHOWROOM_REGISTER_DUPLICATE_EMAIL_TASK_TITLE = 'Tolak email showroom yang sudah digunakan.';

    public const SHOWROOM_REGISTER_DUPLICATE_EMAIL_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, jika email login sudah dipakai user lain, pendaftaran showroom harus ditolak dan menampilkan teks merah "Email sudah digunakan" tepat di bawah field Email. Validasi wajib tetap dilakukan di backend. Referensi: Tugas GitIgnore/daftar-showroom-email-used-reference-2026-10-19.png.';

    public const ADMIN_SUBSCRIPTIONS_DUE_AUTO_APPROVE_TASK_KEY = 'request-019-admin-subscriptions-due-auto-approve';

    public const ADMIN_SUBSCRIPTIONS_DUE_AUTO_APPROVE_TASK_TITLE = 'Otomatis approve showroom saat pembayaran paket disetujui.';

    public const ADMIN_SUBSCRIPTIONS_DUE_AUTO_APPROVE_TASK_DESCRIPTION = 'Pembayaran manual yang disetujui dari admin/subscriptions-due harus otomatis mengaktifkan owner showroom tanpa approval kedua di admin/approvals. Pembayaran Virtual Account Midtrans yang menerima callback sukses juga harus langsung dikonfirmasi dan mengaktifkan owner untuk pendaftaran pertama. Pembayaran perpanjangan dan transaksi mobil tidak boleh berubah.';

    public const SELLER_INSPECTION_SUMMARY_DRAFT_TASK_KEY = 'request-020-seller-inspection-summary-draft';

    public const SELLER_INSPECTION_SUMMARY_DRAFT_TASK_TITLE = 'Pertahankan Catatan ringkas saat validasi publish inspeksi gagal.';

    public const SELLER_INSPECTION_SUMMARY_DRAFT_TASK_DESCRIPTION = 'Pada halaman seller/inspection, ketika Catatan ringkas sudah diisi valid tetapi publish kemudian gagal karena Keterangan item "Warna Cat" belum tersedia, nilai Catatan ringkas dan draft form tidak boleh hilang saat pesan validasi tampil. Referensi: Tugas GitIgnore/seller-inspection-summary-reset-reference-2026-10-19.png.';

    public const INSPECTION_MASTER_DESCRIPTION_REQUIRED_TASK_KEY = 'request-021-inspection-master-description-required';

    public const INSPECTION_MASTER_DESCRIPTION_REQUIRED_TASK_TITLE = 'Wajibkan Keterangan saat membuat Master Inspeksi.';

    public const INSPECTION_MASTER_DESCRIPTION_REQUIRED_TASK_DESCRIPTION = 'Field Keterangan pada Master Inspeksi showroom dan admin wajib diisi saat membuat atau mengedit item. Backend menolak nilai kosong atau hanya spasi, frontend menandai field wajib, dan copy antar cabang tidak boleh membuat item tanpa keterangan.';

    public const SELLER_INSPECTION_SUMMARY_REOPEN_TASK_KEY = 'request-022-seller-inspection-summary-reopen';

    public const SELLER_INSPECTION_SUMMARY_REOPEN_TASK_TITLE = 'Selidiki Catatan ringkas kosong saat inspeksi dibuka ulang.';

    public const SELLER_INSPECTION_SUMMARY_REOPEN_TASK_DESCRIPTION = 'Pengguna melaporkan Catatan ringkas kosong saat inspeksi dibuka kembali walau sebelumnya diisi dan disimpan. Uji alur simpan, tutup/buka modal, reload, serta halaman inspeksi per mobil; reproduksi pada mobil dan akun terdampak sebelum menentukan perbaikan. Referensi: Tugas GitIgnore/seller-inspection-summary-empty-reference-2026-10-19.png.';

    public const SELLER_AFFILIATE_DETAIL_CLOSE_TASK_KEY = 'request-023-seller-affiliate-detail-close-button';

    public const SELLER_AFFILIATE_DETAIL_CLOSE_TASK_TITLE = 'Tambahkan tombol tutup pada modal Detail Marketing.';

    public const SELLER_AFFILIATE_DETAIL_CLOSE_TASK_DESCRIPTION = 'Pada halaman seller/affiliates?affiliate_id={id}&mode=detail, tambahkan tombol Tutup yang terlihat dan berfungsi pada modal Detail Marketing agar pengguna dapat menutupnya dengan jelas. Pertahankan fungsi Edit, Copy Link, dan Buka Landing. Referensi: Tugas GitIgnore/seller-affiliate-detail-close-button-reference-2026-10-19.png.';

    public const SHOWROOM_REGISTRATION_CARLYNK_BRANDING_TASK_KEY = 'request-024-showroom-registration-carlynk-branding';

    public const SHOWROOM_REGISTRATION_CARLYNK_BRANDING_TASK_TITLE = 'Ubah favicon dan teks web daftar-showroom menjadi Carlynk.';

    public const SHOWROOM_REGISTRATION_CARLYNK_BRANDING_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, sesuaikan favicon dan teks branding web menjadi Carlynk. Pesan ini tidak menyertakan gambar referensi; tambahkan referensi saat tersedia.';

    public const SELLER_AFFILIATE_PAGES_BUYER_DESIGN_TASK_KEY = 'request-025-seller-affiliate-pages-buyer-design';

    public const SELLER_AFFILIATE_PAGES_BUYER_DESIGN_TASK_TITLE = 'Percantik seluruh halaman Marketing agar seragam dengan desain akun Buyer.';

    public const SELLER_AFFILIATE_PAGES_BUYER_DESIGN_TASK_DESCRIPTION = 'Perbarui tampilan seluruh halaman Marketing/Affiliate agar rapi dan konsisten dengan desain akun Buyer, termasuk halaman daftar, detail, tambah/edit, serta halaman marketing terkait. Pertahankan alur dan fungsi bisnis. Pesan ini tidak menyertakan gambar referensi; tambahkan referensi saat tersedia.';

    public const MAIN_LANDING_HEADER_FLASH_TASK_KEY = 'request-026-main-landing-header-flash';

    public const MAIN_LANDING_HEADER_FLASH_TASK_TITLE = 'Hilangkan header yang berkedip sebelum landing page Carlynk tampil.';

    public const MAIN_LANDING_HEADER_FLASH_TASK_DESCRIPTION = 'Pada root domain utama (/), header publik global sempat muncul sebelum landing page mandiri selesai dimuat. Sembunyikan header shell sejak render awal agar tidak berkedip atau bertumpuk dengan navbar landing page. Header katalog pada root custom domain showroom harus tetap berfungsi. Referensi: Tugas GitIgnore/carlynk-root-header-flash-2026-10-19.png.';

    public const MAIN_DOMAIN_TAB_TITLE_TASK_KEY = 'request-027-main-domain-tab-title';

    public const MAIN_DOMAIN_TAB_TITLE_TASK_TITLE = 'Ubah judul tab halaman utama menjadi carlynk.id.';

    public const MAIN_DOMAIN_TAB_TITLE_TASK_DESCRIPTION = 'Pada landing page root domain carlynk.id, tampilkan judul tab browser "carlynk.id" menggantikan "Siata Mobilindo". Perubahan dibatasi ke landing page domain utama; branding judul tab showroom dan custom domain tetap mengikuti konfigurasi showroom. Referensi: Tugas GitIgnore/carlynk-tab-title-reference-2026-10-20.png.';

    public const SHOWROOM_REGISTRATION_NO_AUTOFILL_CHECK_TASK_KEY = 'request-028-showroom-registration-no-autofill-check';

    public const SHOWROOM_REGISTRATION_NO_AUTOFILL_CHECK_TASK_TITLE = 'Hilangkan autofill pada pendaftaran showroom dan tambahkan tombol cek slug.';

    public const SHOWROOM_REGISTRATION_NO_AUTOFILL_CHECK_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, nonaktifkan pengisian otomatis browser di seluruh form pendaftaran agar field Alamat URL Showroom tidak terisi sendiri. Tambahkan tombol hijau bertuliskan "cek" di samping field tersebut. Implementasi fitur menunggu instruksi pengguna. Referensi: Tugas GitIgnore/daftar-showroom-no-autofill-check-2026-10-20.png.';

    public const SELLER_CAR_IMAGES_REMOVE_COVER_EDIT_TASK_KEY = 'request-029-seller-car-images-remove-cover-edit';

    public const SELLER_CAR_IMAGES_REMOVE_COVER_EDIT_TASK_TITLE = 'Hilangkan tombol Cover dan Edit pada halaman foto mobil showroom.';

    public const SELLER_CAR_IMAGES_REMOVE_COVER_EDIT_TASK_DESCRIPTION = 'Pada halaman seller/cars/{id}/images, hilangkan tombol Cover dan Edit dari tampilan. Implementasi menunggu instruksi pengguna. Pesan ini tidak menyertakan gambar referensi.';

    public const SELLER_CAR_IMAGE_UPLOAD_SAVE_BUTTON_TASK_KEY = 'request-030-seller-car-image-upload-save-button';

    public const SELLER_CAR_IMAGE_UPLOAD_SAVE_BUTTON_TASK_TITLE = 'Ubah tombol Tutup menjadi Simpan pada uploader foto mobil.';

    public const SELLER_CAR_IMAGE_UPLOAD_SAVE_BUTTON_TASK_DESCRIPTION = 'Pada halaman seller/cars/{id}/image, ubah tombol Tutup menjadi Simpan dengan latar hijau dan teks putih, sesuai screenshot referensi Tugas GitIgnore/seller-car-image-upload-save-button-2026-10-20.png. Implementasi menunggu instruksi pengguna.';

    public const SELLER_INSPECTION_SAVE_BUTTON_ALIGNMENT_TASK_KEY = 'request-031-seller-inspection-save-button-alignment';

    public const SELLER_INSPECTION_SAVE_BUTTON_ALIGNMENT_TASK_TITLE = 'Pindahkan tombol Simpan Inspeksi ke kanan bawah.';

    public const SELLER_INSPECTION_SAVE_BUTTON_ALIGNMENT_TASK_DESCRIPTION = 'Pada halaman seller/cars/{id}/inspection, pindahkan tombol Simpan Inspeksi dari kiri bawah ke kanan bawah tanpa mengubah alur penyimpanan. Implementasi menunggu instruksi pengguna. Pesan tidak menyertakan gambar referensi.';

    public const SELLER_CARS_YEAR_ONLY_TASK_KEY = 'request-032-seller-cars-year-only';

    public const SELLER_CARS_YEAR_ONLY_TASK_TITLE = 'Tampilkan tahun saja pada halaman seller/cars.';

    public const SELLER_CARS_YEAR_ONLY_TASK_DESCRIPTION = 'Pada halaman seller/cars, permintaan menyebut mengubah tampilan menjadi tahun saja tanpa bulan dan tanggal. Field atau komponen tanggal yang dimaksud perlu dikonfirmasi sebelum implementasi agar perubahan tepat. Implementasi menunggu instruksi pengguna. Pesan tidak menyertakan gambar referensi.';

    public const SELLER_INSPECTION_SELECTED_OPTION_CONTRAST_TASK_KEY = 'request-033-seller-inspection-selected-option-contrast';

    public const SELLER_INSPECTION_SELECTED_OPTION_CONTRAST_TASK_TITLE = 'Perjelas tampilan pilihan inspeksi yang sedang dipilih.';

    public const SELLER_INSPECTION_SELECTED_OPTION_CONTRAST_TASK_DESCRIPTION = 'Pada halaman seller/cars/{id}/inspection, tebalkan dan tingkatkan keterbacaan teks pilihan inspeksi yang aktif. Beri latar berwarna pada pilihan aktif dengan warna yang mengikuti warna status yang sudah digunakan, serta teks putih. Pertahankan pemetaan warna/status yang ada. Implementasi menunggu instruksi pengguna. Pesan tidak menyertakan gambar referensi.';

    public const SELLER_SHOWROOM_HIDE_VIEW_MODE_TASK_KEY = 'request-034-seller-showroom-hide-view-mode';

    public const SELLER_SHOWROOM_HIDE_VIEW_MODE_TASK_TITLE = 'Hapus tombol Mode lihat showroom pada halaman seller/showroom.';

    public const SELLER_SHOWROOM_HIDE_VIEW_MODE_TASK_DESCRIPTION = 'Pada halaman seller/showroom, hapus kontrol "Mode lihat showroom" (ikon mata) yang ditunjukkan pada screenshot Tugas GitIgnore/seller-showroom-hide-mode-control-2026-10-20.png. Implementasi menunggu instruksi pengguna.';

    public const SELLER_CAR_LISTING_SINGLE_CATALOG_PREVIEW_TASK_KEY = 'request-035-seller-car-listing-single-catalog-preview';

    public const SELLER_CAR_LISTING_SINGLE_CATALOG_PREVIEW_TASK_TITLE = 'Tambahkan tombol Live Preview pada setiap listing mobil seller.';

    public const SELLER_CAR_LISTING_SINGLE_CATALOG_PREVIEW_TASK_DESCRIPTION = 'Pada halaman seller/cars, tambahkan tombol "Live Preview" pada setiap listing mobil. Saat ditekan, tampilkan halaman mobil penuh dengan tampilan seperti katalog publik, tetapi hanya untuk mobil pada listing yang dipilih. Ejaan sudah dikoreksi menjadi "Live Preview" sesuai konfirmasi pengguna. Implementasi menunggu instruksi pengguna. Pesan tidak menyertakan gambar referensi.';

    public const SELLER_INSPECTION_MASTER_ITEM_HEADING_TASK_KEY = 'request-036-seller-inspection-master-item-heading';

    public const SELLER_INSPECTION_MASTER_ITEM_HEADING_TASK_TITLE = 'Ubah label Master Paten Aktif menjadi Master Item Inspeksi Aktif.';

    public const SELLER_INSPECTION_MASTER_ITEM_HEADING_TASK_DESCRIPTION = 'Pada halaman seller/inspection, ubah teks "Master Paten Aktif" menjadi "Master Item Inspeksi Aktif" sesuai screenshot Tugas GitIgnore/seller-inspection-master-item-label-2026-10-20.png. Perubahan hanya pada label; fungsi dan data master inspeksi tetap sama. Implementasi menunggu instruksi pengguna.';

    public const CATALOG_LOCATION_FILTER_SHOW_ALL_CITIES_TASK_KEY = 'request-037-catalog-location-filter-show-all-cities';

    public const CATALOG_LOCATION_FILTER_SHOW_ALL_CITIES_TASK_TITLE = 'Tambahkan pencarian lokasi dan tombol Tampilkan Semua Kota pada katalog mobil.';

    public const CATALOG_LOCATION_FILTER_SHOW_ALL_CITIES_TASK_DESCRIPTION = 'Pada filter lokasi di katalog mobil, tambahkan pencarian kota, tampilkan hanya sebagian kota pada kondisi awal, sembunyikan sisanya, dan sediakan tombol "Tampilkan Semua Kota" untuk membuka daftar lengkap. Sesuai screenshot Tugas GitIgnore/catalog-location-filter-show-all-cities-2026-10-20.png. Konfirmasi pengguna: tepat 8 kota ditampilkan pada kondisi awal; kota lainnya tetap tersembunyi sampai "Tampilkan Semua Kota" dipilih. Pencarian/filter kota tetap tersedia. Implementasi sudah selesai secara lokal dan unit test lulus; UAT produksi masih menunggu.';

    public const SELLER_AFFILIATES_PROSPECT_EXPLANATION_TASK_KEY = 'request-038-seller-affiliates-prospect-explanation';

    public const SELLER_AFFILIATES_PROSPECT_EXPLANATION_TASK_TITLE = 'Jelaskan asal, dasar perhitungan, dan cara mendapatkan Prospek di seller/affiliates.';

    public const SELLER_AFFILIATES_PROSPECT_EXPLANATION_TASK_DESCRIPTION = 'Pada halaman seller/affiliates, jelaskan dari sumber data mana angka Prospek berasal, aturan atau kriteria apa yang dihitung, serta bagaimana prospek diperoleh. Jawaban harus ditelusuri dari implementasi dan alur data aplikasi, bukan asumsi. Jangan mengubah perilaku fitur. Pesan tidak menyertakan gambar referensi. Analisis selesai: saat ini tidak ada field/event Prospek yang disimpan atau dihitung. UI membaca nilai lead opsional dan default ke 0; API mengembalikan klik, transaksi, dan komisi. Klik referral bukan Prospek. Definisi atau pelacakan lead baru memerlukan keputusan bisnis terpisah.';

    public const SELLER_MASTER_INSPECTION_SECTION_GROUPING_ORDER_TASK_KEY = 'request-039-seller-master-inspection-section-grouping-order';

    public const SELLER_MASTER_INSPECTION_SECTION_GROUPING_ORDER_TASK_TITLE = 'Kelompokkan dan urutkan item Master Inspeksi berdasarkan section.';

    public const SELLER_MASTER_INSPECTION_SECTION_GROUPING_ORDER_TASK_DESCRIPTION = 'Pada halaman seller/master-inspection, ikat urutan item inspeksi ke section masing-masing dan tampilkan item secara berkelompok berdasarkan section agar lebih mudah dikelola. Implementasi menunggu instruksi pengguna. Pesan tidak menyertakan gambar referensi.';

    public const LANDING_LEGAL_PAGES_SOCIAL_LINKS_TASK_KEY = 'request-040-landing-legal-pages-social-links';

    public const LANDING_LEGAL_PAGES_SOCIAL_LINKS_TASK_TITLE = 'Buat halaman Syarat & Ketentuan dan Kebijakan Privasi pada Landingpage.';

    public const LANDING_LEGAL_PAGES_SOCIAL_LINKS_TASK_DESCRIPTION = 'Pada Landingpage, buat halaman Syarat & Ketentuan dan Kebijakan Privasi, lalu arahkan text link masing-masing ke halaman yang sesuai. Buat tautan Facebook dan Instagram tidak dapat diklik karena akun/tautannya belum tersedia. Implementasi menunggu instruksi pengguna. Pesan tidak menyertakan gambar referensi.';

    public const LANDING_ACTIVE_PACKAGE_PRICING_TASK_KEY = 'request-041-landing-active-package-pricing';

    public const LANDING_ACTIVE_PACKAGE_PRICING_TASK_TITLE = 'Tampilkan harga paket aktif di Landingpage dan pertahankan paket yang dipilih.';

    public const LANDING_ACTIVE_PACKAGE_PRICING_TASK_DESCRIPTION = 'Pada Landingpage, hubungkan text link Harga ke daftar harga paket yang sedang aktif. Buat desain daftar harga yang responsif, kontras dan jelas, selaras dengan tema Landingpage. Tombol pada setiap paket harus menuju pendaftaran sambil mempertahankan pilihan paket agar otomatis terpilih pada formulir. Implementasi menunggu instruksi pengguna. Pesan tidak menyertakan gambar referensi.';

    public const LANDING_SIGNUP_HEADER_FLASH_TASK_KEY = 'request-042-landing-signup-header-flash';

    public const LANDING_SIGNUP_HEADER_FLASH_TASK_TITLE = 'Cari penyebab dan perbaiki glitch header saat klik Daftar di Landingpage.';

    public const LANDING_SIGNUP_HEADER_FLASH_TASK_DESCRIPTION = 'Pada Landingpage, saat tombol Daftar diklik, header global SIATA MOBILINDO sempat muncul sebelum halaman tujuan tampil. Telusuri penyebab glitch tersebut dan perbaiki tanpa merusak tujuan/alur pendaftaran. Screenshot referensi: Tugas GitIgnore/landing-daftar-header-flash-2026-10-20.png. Diagnosis dan implementasi menunggu instruksi pengguna.';

    public const SHOWROOM_REGISTRATION_COPY_PAYMENT_FIELDS_TASK_KEY = 'request-043-showroom-registration-copy-payment-fields';

    public const SHOWROOM_REGISTRATION_COPY_PAYMENT_FIELDS_TASK_TITLE = 'Tambahkan tombol salin untuk Jumlah Transfer dan Nomor Rekening saat daftar showroom.';

    public const SHOWROOM_REGISTRATION_COPY_PAYMENT_FIELDS_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, tambahkan tombol copy untuk nilai Jumlah Transfer dan Nomor Rekening pada informasi pembayaran paket, sesuai screenshot Tugas GitIgnore/daftar-showroom-copy-payment-fields-2026-10-20.png. Masing-masing tombol menyalin nilai field yang sesuai. Implementasi menunggu instruksi pengguna.';

    public const GOOGLE_SELLER_PENDING_APPROVAL_SWITCH_ACCOUNT_ERROR_TASK_KEY = 'request-044-google-pending-approval-switch-account-error';

    public const GOOGLE_SELLER_PENDING_APPROVAL_SWITCH_ACCOUNT_ERROR_TASK_TITLE = 'Perbaiki error saat keluar atau mengganti akun dari persetujuan Google seller.';

    public const GOOGLE_SELLER_PENDING_APPROVAL_SWITCH_ACCOUNT_ERROR_TASK_DESCRIPTION = 'Pada halaman google-login/complete?status=pending_approval&role=seller, klik tombol "Keluar / Gunakan Akun Lain" menampilkan error "Cannot read properties of null (reading \'user\')". Perbaiki alur keluar/ganti akun agar menangani sesi atau user null dengan aman, membersihkan sesi yang benar, dan mengarahkan pengguna ke login tanpa error. Referensi: Tugas GitIgnore/google-pending-approval-switch-account-error-2026-10-20.png. Implementasi menunggu instruksi pengguna.';

    public const BUYER_TRANSACTION_TRANSFER_PROOF_UPLOAD_TASK_KEY = 'request-045-buyer-transaction-transfer-proof-upload';

    public const BUYER_TRANSACTION_TRANSFER_PROOF_UPLOAD_TASK_TITLE = 'Perbaiki upload bukti transfer pada detail transaksi Buyer.';

    public const BUYER_TRANSACTION_TRANSFER_PROOF_UPLOAD_TASK_DESCRIPTION = 'Pada halaman buyer/transactions/{id}, Buyer tidak dapat mengunggah bukti transfer melalui form file (JPG, PNG, atau PDF, maksimal 5 MB) sesuai screenshot Tugas GitIgnore/buyer-transaction-transfer-proof-upload-2026-10-20.png. Telusuri penyebab dan perbaiki agar file valid dapat diunggah serta ditautkan ke transaksi yang sesuai, dengan validasi akses transaksi, tipe, dan ukuran file yang aman. Implementasi menunggu instruksi pengguna.';

    public const BUYER_TRANSACTION_MANUAL_PAYMENT_INSTRUCTIONS_TASK_KEY = 'request-046-buyer-transaction-manual-payment-instructions';

    public const BUYER_TRANSACTION_MANUAL_PAYMENT_INSTRUCTIONS_TASK_TITLE = 'Sesuaikan instruksi transaksi Buyer dengan metode pembayaran yang dipilih.';

    public const BUYER_TRANSACTION_MANUAL_PAYMENT_INSTRUCTIONS_TASK_DESCRIPTION = 'Pada halaman buyer/transactions/{id}, Buyer memilih pembayaran manual, tetapi halaman justru menampilkan instruksi pembayaran otomatis (VA/QRIS/GoPay, batas waktu, dan refresh otomatis) seperti pada screenshot Tugas GitIgnore/buyer-transaction-manual-payment-instructions-2026-10-20.png. Selidiki penyebab dan pastikan instruksi serta status yang tampil sesuai metode pembayaran transaksi; jangan mengubah alur otomatis untuk transaksi yang memang memakai metode otomatis. Implementasi menunggu instruksi pengguna.';

    public const BUYER_NOTIFICATION_BLOCKED_PAGES_TASK_KEY = 'request-047-buyer-notification-blocked-pages';

    public const BUYER_NOTIFICATION_BLOCKED_PAGES_TASK_TITLE = 'Periksa dua halaman yang terblokir saat Buyer memilih Notif.';

    public const BUYER_NOTIFICATION_BLOCKED_PAGES_TASK_DESCRIPTION = 'Pada halaman notifications akun Buyer, ketika memilih halaman "Notif", pengguna melaporkan dua halaman ikut terblokir, padahal seharusnya hanya halaman Notif yang terblokir. Reproduksi perilaku, identifikasi halaman kedua yang terdampak, lalu perbaiki cakupan blokir agar hanya berlaku pada halaman yang dimaksud tanpa mengganggu navigasi Buyer lainnya. Gambar referensi tidak terlampir. Implementasi menunggu instruksi pengguna.';

    public const BUYER_CATALOG_REDIRECT_TO_MAIN_LANDING_TASK_KEY = 'request-048-buyer-catalog-redirects-to-main-landing';

    public const BUYER_CATALOG_REDIRECT_TO_MAIN_LANDING_TASK_TITLE = 'Perbaiki redirect Katalog Buyer yang melewati atau berhenti di landingpage utama.';

    public const BUYER_CATALOG_REDIRECT_TO_MAIN_LANDING_TASK_DESCRIPTION = 'Pada akun Buyer, saat memilih halaman "Katalog", navigasi lebih dulu dilempar ke landingpage utama https://carlynk.id/ sebelum menuju halaman showroom. Lebih parah, dari halaman "Notif" lalu memilih "Katalog", pengguna justru berakhir di https://carlynk.id/. Reproduksi kedua skenario, telusuri penyebab navigasi, dan pastikan Katalog membuka showroom yang benar secara langsung, termasuk saat berpindah dari Notif, tanpa transit atau berakhir di landingpage utama. Gambar referensi tidak terlampir. Implementasi menunggu instruksi pengguna.';

    public const SHOWROOM_MANUAL_OFFLINE_TRANSACTION_CONTINUATION_TASK_KEY = 'request-049-showroom-manual-offline-transaction-continuation';

    public const SHOWROOM_MANUAL_OFFLINE_TRANSACTION_CONTINUATION_TASK_TITLE = 'Izinkan showroom melanjutkan transaksi secara manual untuk pembayaran offline.';

    public const SHOWROOM_MANUAL_OFFLINE_TRANSACTION_CONTINUATION_TASK_DESCRIPTION = 'Owner dapat membuat Buyer dan menetapkan username serta password; Buyer dapat login menggunakan email atau username. Untuk booking offline, owner mencatat nominal pembayaran yang harus sama persis dengan Booking Fee, tanggal pembayaran, dan catatan opsional; Buyer tidak perlu mengunggah bukti pembayaran. Status transaksi mencapai dp_paid saat Booking Fee tercatat lunas, dan pembayaran offline yang masih pending tidak kedaluwarsa otomatis. Owner hanya boleh mengalihkan order online pending menjadi offline setelah pemeriksaan status provider memastikan belum dibayar; bila status masih pending, pembatalan harus dikonfirmasi provider lalu status diperiksa ulang. Status paid atau ambigu, serta kegagalan pemeriksaan, pembatalan, atau verifikasi ulang, wajib menolak konversi (fail closed). Validasi lokal 2026-10-21: php tests/run.php 34 lulus, 0 gagal; 5 file PHP lulus lint dan pemeriksaan whitespace cakupan bersih. Tes menggunakan SQLite dan provider palsu; konkurensi MySQL/InnoDB terisolasi serta UAT produksi belum dilakukan. Task tetap terbuka sampai integrasi dan UAT produksi terverifikasi; jangan ditandai complete/SIP. Gambar referensi tidak terlampir.';

    public const ADMIN_WEB_CONFIGURATION_MENU_TASK_KEY = 'request-050-admin-web-configuration-menu';

    public const ADMIN_WEB_CONFIGURATION_MENU_TASK_TITLE = 'Tambahkan menu Konfigurasi WEB pada akun Admin.';

    public const ADMIN_WEB_CONFIGURATION_MENU_TASK_DESCRIPTION = 'Tambahkan menu bernama "Konfigurasi WEB" pada level akun Admin. Rincian pengaturan yang harus tersedia belum ditentukan; sebelum mengimplementasikan isi/fungsi menu, konfirmasi ruang lingkup kepada pengguna. Permintaan dicatat sebagai backlog saja dan menunggu instruksi "mulai kerjakan semua tugas". Tidak ada gambar referensi yang terlampir.';

    public const SELLER_CARS_LATEST_LOCATION_MASTER_TASK_KEY = 'request-051-seller-cars-latest-location-master';

    public const SELLER_CARS_LATEST_LOCATION_MASTER_TASK_TITLE = 'Gunakan data Master Lokasi terbaru pada form mobil showroom.';

    public const SELLER_CARS_LATEST_LOCATION_MASTER_TASK_DESCRIPTION = 'Pada halaman seller/cars, field Lokasi harus memakai daftar kota aktif dari Master Lokasi terbaru, bukan snapshot/cache lama. Muat ulang Master Lokasi saat route dibuka agar pilihan kota pada form tambah/edit mobil mengikuti data admin terbaru. Label opsi menampilkan nama kota dan provinsi dengan format "Kota, Provinsi" (misalnya "Surabaya, Jawa Timur"), sementara nilai yang disimpan tetap nama kota agar kompatibel dengan listing dan filter katalog. Referensi: Tugas GitIgnore/seller-cars-location-master-data-latest-2026-10-23/seller-cars-location-master-data-reference.png.';

    public const ADMIN_MASTER_BRAND_GLOBAL_CATALOG_TASK_KEY = 'request-052-admin-master-brand-global-catalog';

    public const ADMIN_MASTER_BRAND_GLOBAL_CATALOG_TASK_TITLE = 'Lengkapi Master Brand dari Daftar Brand dan Model Mobil Global.';

    public const ADMIN_MASTER_BRAND_GLOBAL_CATALOG_TASK_DESCRIPTION = 'Pada halaman admin/master-brand, lengkapi brand dan model dari Tugas GitIgnore/Daftar_Brand_Model_Mobil_Global.json melalui UI Master Brand production. Gabungkan model yang belum ada tanpa menghapus atau menimpa data yang sudah ada, lalu verifikasi hasil dari halaman Master Brand dan Daftar Tugas.';

    public const TRANSACTION_PAYMENT_METHOD_MASTER_SETTING_TASK_KEY = 'request-053-transaction-payment-method-master-setting';

    public const TRANSACTION_PAYMENT_METHOD_MASTER_SETTING_TASK_TITLE = 'Ikuti pengaturan Master Pembayaran saat membuat transaksi mobil.';

    public const TRANSACTION_PAYMENT_METHOD_MASTER_SETTING_TASK_DESCRIPTION = 'Pada halaman {slug-showroom}/transactions/new?car_id={id}, pilihan metode pembayaran mengikuti nilai payments.subscription_destination.payment_mode di admin/master-payment: manual hanya transfer manual, midtrans hanya metode otomatis yang didukung, dan both menyediakan keduanya. Backend menolak pilihan yang tidak sesuai. Perubahan berlaku untuk transaksi baru saja; transaksi yang sudah berjalan tidak berubah. Bukti browser: Tugas GitIgnore/transaction-entry-payment-master-setting-2026-10-23.png.';

    public const ADMIN_MASTER_LOCATION_REMOVE_KABUPATEN_TASK_KEY = 'request-054-admin-master-location-remove-kabupaten';

    public const ADMIN_MASTER_LOCATION_REMOVE_KABUPATEN_TASK_TITLE = 'Hilangkan awalan Kabupaten dari nama lokasi di Master Lokasi.';

    public const ADMIN_MASTER_LOCATION_REMOVE_KABUPATEN_TASK_DESCRIPTION = 'Pada halaman admin/master-location, hilangkan awalan "Kabupaten" dari nama dan slug yang ditampilkan untuk seluruh lokasi yang sudah ada. Pertahankan ID, slug tersimpan, data provinsi, dan relasi lokasi. Pastikan tampilan desktop dan mobile serta pencarian tetap berfungsi. Bukti visual awal: Tugas GitIgnore/admin-master-location-kabupaten-before-2026-10-23.png.';

    public const SELLER_AFFILIATES_HIDE_ZERO_PROSPECT_TASK_KEY = 'request-055-seller-affiliates-hide-zero-prospect';

    public const SELLER_AFFILIATES_HIDE_ZERO_PROSPECT_TASK_TITLE = 'Sembunyikan metrik 0 prospek di halaman Marketing.';

    public const SELLER_AFFILIATES_HIDE_ZERO_PROSPECT_TASK_DESCRIPTION = 'Pada halaman seller/affiliates, hilangkan potongan teks "0 prospek" dari ringkasan performa marketing ketika jumlahnya nol; pertahankan klik dan transaksi, dan tampilkan jumlah prospek saat nilainya lebih dari nol. Referensi: Tugas GitIgnore/seller-affiliates-remove-zero-prospek-2026-10-23.png.';

    public const PUBLIC_CATALOG_LOCATION_FILTER_KABUPATEN_TASK_KEY = 'request-056-public-catalog-location-filter-kabupaten';

    public const PUBLIC_CATALOG_LOCATION_FILTER_KABUPATEN_TASK_TITLE = 'Hilangkan awalan Kabupaten dari pilihan lokasi katalog showroom.';

    public const PUBLIC_CATALOG_LOCATION_FILTER_KABUPATEN_TASK_DESCRIPTION = 'Pada katalog publik showroom, filter lokasi masih menampilkan awalan "Kabupaten" karena mengambil city.name mentah dari payload Master Lokasi. Tampilkan label kota tanpa awalan tersebut dan normalisasikan pilihan serta lokasi listing lama saat pencocokan agar filter tetap bekerja. Referensi: Tugas GitIgnore/catalog-showroom-filter-kabupaten-reference-2026-10-23.png.';

    public const TERMS_PAGE_REMOVE_DRAFT_INTRO_TASK_KEY = 'request-057-terms-page-remove-draft-intro';

    public const TERMS_PAGE_REMOVE_DRAFT_INTRO_TASK_TITLE = 'Hapus keterangan draf dari bagian pembuka Syarat & Ketentuan.';

    public const TERMS_PAGE_REMOVE_DRAFT_INTRO_TASK_DESCRIPTION = 'Pada halaman /syarat-ketentuan, hapus label "Draf untuk ditinjau — belum berlaku", ringkasan "Rancangan aturan penggunaan Carlynk untuk showroom, buyer, dan partner marketing.", serta keterangan bahwa tanggal berlaku belum ditetapkan dan dokumen masih memerlukan tinjauan serta persetujuan. Perubahan hanya untuk halaman Syarat & Ketentuan.';

    public const PRIVACY_PAGE_REMOVE_DRAFT_INTRO_TASK_KEY = 'request-058-privacy-page-remove-draft-intro';

    public const PRIVACY_PAGE_REMOVE_DRAFT_INTRO_TASK_TITLE = 'Hapus keterangan draf dari bagian pembuka Kebijakan Privasi.';

    public const PRIVACY_PAGE_REMOVE_DRAFT_INTRO_TASK_DESCRIPTION = 'Pada halaman /kebijakan-privasi, hapus label "Draf untuk ditinjau — belum berlaku", ringkasan "Rancangan penjelasan mengenai data yang digunakan untuk menjalankan akun, katalog, transaksi, dan layanan Carlynk.", serta keterangan bahwa tanggal berlaku belum ditetapkan dan dokumen masih memerlukan tinjauan serta persetujuan.';

    public const SHOWROOM_REGISTRATION_CITY_LABEL_REMOVE_KABUPATEN_TASK_KEY = 'request-059-showroom-registration-city-label-remove-kabupaten';

    public const SHOWROOM_REGISTRATION_CITY_LABEL_REMOVE_KABUPATEN_TASK_TITLE = 'Hilangkan awalan Kabupaten dari pilihan kota saat daftar showroom.';

    public const SHOWROOM_REGISTRATION_CITY_LABEL_REMOVE_KABUPATEN_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, hapus awalan Kabupaten dari label opsi kota pada kolom Kota dan tetap tampilkan nama provinsi setelah koma. Pertahankan nilai kota Master Lokasi yang dikirim saat form didaftarkan agar tidak mengubah data maupun perilaku bisnis. Referensi: Tugas GitIgnore/daftar-showroom-location-remove-kabupaten-reference-2026-10-23.png.';

    public const ADMIN_MASTER_BRAND_HIDE_INTERNAL_LABELS_TASK_KEY = 'request-060-admin-master-brand-hide-internal-labels';

    public const ADMIN_MASTER_BRAND_HIDE_INTERNAL_LABELS_TASK_TITLE = 'Sembunyikan slug dan keterangan teknis pada daftar Master Brand.';

    public const ADMIN_MASTER_BRAND_HIDE_INTERNAL_LABELS_TASK_DESCRIPTION = 'Pada halaman admin/master-brand, hilangkan teks slug yang tampil di bawah nama brand (contoh: "toyota") dari tabel desktop dan kartu mobile, serta teks "models[] disimpan di JSON brand" dari kolom Payload. Perubahan hanya pada tampilan daftar; pertahankan slug dan data model untuk pencarian, form, JSON payload, dan fungsi aplikasi lainnya. Referensi: Tugas GitIgnore/master-brand-hide-slug-json-reference-2026-11-08.png.';

    public const ADMIN_CARS_SHOWROOM_LOCK_ON_EDIT_TASK_KEY = 'request-061-admin-cars-showroom-lock-on-edit';

    public const ADMIN_CARS_SHOWROOM_LOCK_ON_EDIT_TASK_TITLE = 'Tampilkan nama showroom dan kunci pilihan showroom saat edit katalog mobil.';

    public const ADMIN_CARS_SHOWROOM_LOCK_ON_EDIT_TASK_DESCRIPTION = 'Pada halaman admin/cars, tampilkan nama showroom (bukan nama akun pemilik) pada pilihan Showroom. Saat mengedit listing, kunci pilihan Showroom dan pertahankan seller_user_id serta showroom_id dari listing yang dipilih. Saat menambah listing, pilihan showroom tetap dapat diubah. Referensi: Tugas GitIgnore/admin-cars-edit-showroom-owner-reference-2026-11-08.png.';

    public const ADMIN_SETTLEMENTS_HIDE_COMMISSION_LEDGER_BUTTON_TASK_KEY = 'request-062-admin-settlements-hide-commission-ledger-button';

    public const ADMIN_SETTLEMENTS_HIDE_COMMISSION_LEDGER_BUTTON_TASK_TITLE = 'Sembunyikan tombol Ledger Komisi pada halaman Admin Settlements.';

    public const ADMIN_SETTLEMENTS_HIDE_COMMISSION_LEDGER_BUTTON_TASK_DESCRIPTION = 'Pada halaman admin/settlements, sembunyikan tombol "Ledger komisi" yang terlihat di bagian atas halaman. Perubahan hanya menghilangkan tombol dari tampilan Admin Settlements; halaman dan fungsi Ledger Komisi tetap tersedia melalui navigasinya. Referensi: Tugas GitIgnore/admin-settlements-hide-commission-ledger-button-2026-11-08.png.';

    public const SELLER_MASTER_INSPECTION_DRAG_DROP_ORDER_TASK_KEY = 'request-063-seller-master-inspection-drag-drop-order';

    public const SELLER_MASTER_INSPECTION_DRAG_DROP_ORDER_TASK_TITLE = 'Atur urutan item Master Inspeksi dengan drag-and-drop.';

    public const SELLER_MASTER_INSPECTION_DRAG_DROP_ORDER_TASK_DESCRIPTION = 'Pada halaman seller/master-inspection, ganti pengaturan urutan angka di dalam tiap section dengan drag-and-drop. Simpan urutan item pada master cabang untuk dipakai saat item inspeksi ditampilkan. Screenshot: Tugas GitIgnore/seller-master-inspection-drag-drop-order-reference-2026-11-08.png.';

    public const SHOWROOM_LISTING_LOCATION_DEFAULT_TASK_KEY = 'request-064-showroom-listing-location-default';

    public const SHOWROOM_LISTING_LOCATION_DEFAULT_TASK_TITLE = 'Gunakan lokasi showroom sebagai default lokasi listing.';

    public const SHOWROOM_LISTING_LOCATION_DEFAULT_TASK_DESCRIPTION = 'Gunakan Kota yang sudah diisi pada pendaftaran showroom sebagai nilai awal Lokasi saat membuat listing mobil. Untuk pembuatan listing oleh Admin, ikuti kota showroom yang dipilih. Field Lokasi tetap dapat diubah ke kota lain dari Master Lokasi; nilai pada listing yang sudah ada tetap dipertahankan.';

    public const ADMIN_SUBSCRIPTIONS_DUE_RECENT_ACTIVITY_ORDER_TASK_KEY = 'request-065-admin-subscriptions-due-recent-activity-order';

    public const ADMIN_SUBSCRIPTIONS_DUE_RECENT_ACTIVITY_ORDER_TASK_TITLE = 'Urutkan tagihan berulang berdasarkan aktivitas terbaru.';

    public const ADMIN_SUBSCRIPTIONS_DUE_RECENT_ACTIVITY_ORDER_TASK_DESCRIPTION = 'Pada halaman admin/subscriptions-due, urutkan tagihan berdasarkan waktu record terakhir dibuat atau diperbarui: gunakan updated_at jika tersedia, dan created_at sebagai fallback. Jika waktunya sama, tampilkan ID showroom yang lebih besar lebih dahulu.';

    public const ADMIN_SHOWROOM_FILTERS_TASK_KEY = 'request-066-admin-showroom-filters';

    public const ADMIN_SHOWROOM_FILTERS_TASK_TITLE = 'Tambahkan filter showroom pada katalog mobil, transaksi, dan settlement Admin.';

    public const ADMIN_SHOWROOM_FILTERS_TASK_DESCRIPTION = 'Pada halaman admin/cars, admin/transactions, dan admin/settlements, tambahkan filter berdasarkan showroom. Di settlements, tampilkan batch penuh jika setidaknya satu ledger di dalam batch cocok dengan showroom terpilih; jangan mengubah nominal atau isi batch. Saring juga tabel ledger DP berdasarkan showroom.';

    public const TASKS_SPAN_OPEN_BUG_TASK_KEY = 'request-067-tasks-span-open-bug';

    public const TASKS_SPAN_OPEN_BUG_TASK_TITLE = 'Perbaiki kontrol buka kelompok pada halaman Daftar Tugas.';

    public const TASKS_SPAN_OPEN_BUG_TASK_DESCRIPTION = 'Pada halaman /tasks, kontrol untuk membuka/menutup kelompok tugas tidak berfungsi saat diklik karena renderer merujuk pageConfig di luar cakupan. Teruskan konfigurasi halaman ke kartu kelompok dan pertahankan mode writable/read-only. Direproduksi di produksi sebelum perbaikan; tidak ada gambar referensi yang terlampir.';

    public const ADMIN_MASTER_BRAND_ALPHABETICAL_ORDER_TASK_KEY = 'request-068-admin-master-brand-alphabetical-order';

    public const ADMIN_MASTER_BRAND_ALPHABETICAL_ORDER_TASK_TITLE = 'Urutkan brand dan model berdasarkan abjad, lalu sembunyikan master_key pada Master Brand.';

    public const ADMIN_MASTER_BRAND_ALPHABETICAL_ORDER_TASK_DESCRIPTION = 'Pada halaman admin/master-brand, urutkan daftar brand dan model dalam setiap brand secara alfabetis A-Z. Sembunyikan teks "master_key: cars.brands" dari tampilan halaman, tetapi pertahankan master key di data dan API.';

    public const ADMIN_CARS_BOOKING_FEE_EDIT_TASK_KEY = 'request-069-admin-cars-booking-fee-edit';

    public const ADMIN_CARS_BOOKING_FEE_EDIT_TASK_TITLE = 'Pertahankan Nominal Booking Fee saat mengedit listing admin.';

    public const ADMIN_CARS_BOOKING_FEE_EDIT_TASK_DESCRIPTION = 'Pada halaman admin/cars, isi kembali field Nominal Booking Fee dari nilai dp_amount listing yang sedang diedit. Pertahankan validasi dan perilaku penyimpanan yang sudah ada. Referensi: Tugas GitIgnore/admin-cars-booking-fee-edit-bug-2026-11-13.png.';

    public const SHOWROOM_REGISTER_SLUG_CLEAR_MIN_LENGTH_ERROR_TASK_KEY = 'request-070-showroom-slug-clear-min-length-error';

    public const SHOWROOM_REGISTER_SLUG_CLEAR_MIN_LENGTH_ERROR_TASK_TITLE = 'Hilangkan pesan minimum alamat showroom setelah slug valid.';

    public const SHOWROOM_REGISTER_SLUG_CLEAR_MIN_LENGTH_ERROR_TASK_DESCRIPTION = 'Pada halaman daftar-showroom, hapus pesan "Alamat halaman minimal 3 karakter." segera setelah alamat URL Showroom mencapai panjang minimum saat pengguna mengetik. Pertahankan aturan minimum/maksimum slug, validasi server, dan pesan validasi lain. Referensi: Tugas GitIgnore/daftar-showroom-hide-slug-min-length-error-2026-11-15.png.';

    public const ADMIN_SUBSCRIPTIONS_DUE_TABS_TASK_KEY = 'request-071-admin-subscriptions-due-tabs';

    public const ADMIN_SUBSCRIPTIONS_DUE_TABS_TASK_TITLE = 'Pisahkan tagihan berulang dan konfirmasi pembayaran dengan tab.';

    public const ADMIN_SUBSCRIPTIONS_DUE_TABS_TASK_DESCRIPTION = 'Pada halaman admin/subscriptions-due, pisahkan showroom dengan siklus tagihan yang jatuh tempo dari showroom dengan bukti pembayaran berstatus pending_verification ke dalam dua tab: "Tagihan berulang" dan "Butuh konfirmasi". Tampilkan jumlah item pada setiap tab dalam badge bulat berwarna merah dengan teks putih. Pertahankan aksi pembayaran dan aturan bisnis yang sudah ada.';

    public const ADMIN_CARS_LIVE_PREVIEW_BUG_TASK_KEY = 'request-072-admin-cars-live-preview-bug';

    public const ADMIN_CARS_LIVE_PREVIEW_BUG_TASK_TITLE = 'Perbaiki tombol Live Preview pada katalog mobil Admin.';

    public const ADMIN_CARS_LIVE_PREVIEW_BUG_TASK_DESCRIPTION = 'Pada halaman admin/cars, pastikan tombol Live Preview membuka detail katalog untuk listing yang dipilih. Gunakan alur preview yang hanya dapat diakses Admin, sertakan data detail, gambar, dan laporan inspeksi sesuai status listing, dan pastikan retry serta tombol kembali menuju daftar mobil Admin.';

    public const CAR_IMAGES_COVER_BUTTON_TASK_KEY = 'request-073-car-images-cover-button';

    public const CAR_IMAGES_COVER_BUTTON_TASK_TITLE = 'Pulihkan tombol Pilih cover pada galeri gambar mobil.';

    public const CAR_IMAGES_COVER_BUTTON_TASK_DESCRIPTION = 'Pada halaman admin/cars/{id}/images dan seller/cars/{id}/images, tampilkan tombol "Pilih cover" pada gambar yang belum menjadi cover listing. Saat dipilih, gunakan alur set cover yang sudah tersedia, perbarui penanda cover di galeri, dan pertahankan pembatasan akses Admin/seller yang berlaku. Referensi: Tugas GitIgnore/admin-seller-car-images-cover-button-2026-11-16.png.';

    public const ADMIN_CARS_MARK_SOLD_EXTERNAL_COPY_TASK_KEY = 'request-074-admin-cars-mark-sold-external-copy';

    public const ADMIN_CARS_MARK_SOLD_EXTERNAL_COPY_TASK_TITLE = 'Tinjau keterangan dan syarat tombol Tandai Terjual (Luar Sistem).';

    public const ADMIN_CARS_MARK_SOLD_EXTERNAL_COPY_TASK_DESCRIPTION = 'Pada halaman admin/cars, rangkum dan buat ulasan, keterangan dan syarat tombol "Tandai Terjual (Luar Sistem)". Ruang lingkup tampilan/perilaku menunggu konfirmasi pengguna. Referensi: Tugas GitIgnore/admin-cars-mark-sold-external-2026-11-16.png.';

    public const ADMIN_CARS_BULK_SHOWROOM_TRANSFER_TASK_KEY = 'request-075-admin-cars-bulk-showroom-transfer';

    public const ADMIN_CARS_BULK_SHOWROOM_TRANSFER_TASK_TITLE = 'Tambahkan pemindahan mobil massal antar-showroom.';

    public const ADMIN_CARS_BULK_SHOWROOM_TRANSFER_TASK_DESCRIPTION = 'Pada halaman admin/cars, tambahkan checkbox pada setiap baris listing agar beberapa mobil dapat dipilih untuk dipindahkan sekaligus ke showroom lain. Tampilkan aksi massal setelah ada pilihan dan minta konfirmasi dengan ringkasan mobil, showroom asal, serta showroom tujuan; gunakan nama showroom, bukan ID. Sebelum implementasi, konfirmasi apakah satu batch boleh berisi mobil dari beberapa showroom asal dan apakah seluruh mobil dalam batch harus menuju showroom tujuan yang sama. Belum ada gambar referensi.';

    /**
     * Daftar tugas baru 28 Desember 2026 (tugas 001-076 diarsipkan hari itu
     * atas permintaan pemilik produk). Satu baris dari daftar pemilik = satu
     * tugas, urutannya sama: [task_key, judul, keterangan, status pekerjaan
     * bila sudah dikerjakan].
     */
    public const REQUESTS_2026_12_28 = [
        ['request-077-seller-inspection-menu-hidden', 'Menu Inspeksi dihilangkan.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di halaman Master Menu (showroom.carlynk.id/seller/master-menu) setiap showroom bisa mematikan tombol Tampil untuk menyembunyikan menu yang tidak dipakai dari menu samping pemilik dan stafnya, termasuk Inspeksi dan Master Inspeksi. Halamannya tetap ada; Master Menu selalu tampil.', 'done'],
        ['request-078-report-affiliate-sales', 'Menu Report: Report Penjualan dari Affiliate.', 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: di Dashboard showroom kartu hijau sekarang "Penjualan Marketing bulan ini" (hanya penjualan dari link Marketing) dan bisa diklik ke report. Halaman Komisi Marketing punya dua tab, Report Penjualan dan Aturan Komisi. Report berisi nilai penjualan, jumlah terjual, booking, dan komisi, tabel per Marketing, daftar transaksi, saringan periode (Bulan ini, Bulan lalu, 30 hari, Tahun ini, Semua) dan per Marketing, serta tombol Unduh Excel. Terjual dihitung saat pelunasan, booking saat Booking Fee dibayar.', 'done'],
        ['request-079-report-clicks-per-affiliate', 'Menu Report: Per klik per affiliate.', 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: halaman Komisi Marketing punya tab ketiga Report Klik. Klik dihitung sebagai pengunjung unik per hari per Marketing (satu HP yang membuka link berkali-kali di hari yang sama dihitung 1), Halaman = semua halaman yang dibuka. Isinya ringkasan Klik, Halaman, Booking, dan Konversi (paling tinggi 100%), tabel per Marketing, grafik klik per hari, mobil paling banyak diklik, dan klik terbaru. Saringan periode dan Marketing sama dengan Report Penjualan, dan Unduh Excel ikut berisi sheet klik.', 'done'],
        ['request-080-report-booking-fee-paid', 'Menu Report: Yang bayar booking fee.', 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: halaman Komisi Marketing punya tab Booking Fee. Isinya ringkasan nilai Booking Fee yang dibayar, jumlah booking, yang sudah lunas, dan yang diretur atau batal, lalu daftar transaksi lewat Marketing yang sudah membayar Booking Fee: tanggal bayar, pembeli, mobil, Marketing, Booking Fee, harga mobil, dan status sekarang. Saringan periode dan Marketing sama dengan Report Penjualan, dan Unduh Excel ikut berisi sheet Booking Fee.', 'done'],
        ['request-081-report-shared', 'Menu Report: Yang di-share.', 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: halaman Komisi Marketing punya tab Dibagikan, berisi mobil yang dibuka pembeli dari link Marketing. Isinya ringkasan jumlah mobil dibuka, pengunjung (unik per hari), yang membuka form booking, dan booking, lalu daftar per mobil: status mobil, Marketing, pengunjung, halaman dibuka, buka form booking, booking, dan terakhir dibuka. Saringan periode dan Marketing sama dengan Report Penjualan, dan Unduh Excel ikut berisi sheet Dibagikan.', 'done'],
        ['request-082-report-paid-off', 'Menu Report: Yang sudah dilunasi.', 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: halaman Komisi Marketing punya tab Pelunasan, dihitung dari tanggal lunas. Isinya ringkasan nilai pelunasan, jumlah lunas, unit yang sudah diserahkan, dan yang menunggu serah terima, lalu daftar transaksi lunas: tanggal lunas, pembeli, mobil, Marketing, harga mobil, komisi, status sekarang, dan tanggal serah terima. Saringan periode dan Marketing sama dengan Report Penjualan, dan Unduh Excel ikut berisi sheet Pelunasan.', 'done'],
        ['request-083-report-flow-steps', 'Menu Report: Sesuai alur: visit, booking fee, pelunasan cash/DP, pengiriman unit, dan pencairan fee.', 'Permintaan 28 Desember 2026, bagian dari Menu Report. Sudah dikerjakan: halaman Komisi Marketing punya tab Alur dengan 5 langkah: 1. Visit dealer, 2. Booking Fee, 3. Lunas, 4. Unit diserahkan, 5. Komisi cair. Visit berarti pelanggan datang ke dealer, bukan klik link. Fitur Visit Dealer ditambahkan untuk itu: pembeli menjadwalkan kunjungan lewat tombol Visit Dealer di halaman mobil (wajib login Google), pemilik showroom mencatat yang datang di tab Visit Dealer di Data Pelanggan (dengan foto bukti dan catatan, termasuk pelanggan yang datang langsung beserta Marketing-nya), dan Marketing melihat kunjungan pelanggannya di halaman Pelanggan, mendapat notifikasi, serta pesan WA bila dinyalakan di WA Gateway. Tab Alur bisa dilihat per Marketing atau per transaksi, dan Unduh Excel ikut berisi sheet Alur. Kartu Total Visit di Dashboard showroom dan Perjalanan pembeli di Dashboard Marketing juga menghitung kunjungan dealer.', 'done'],
        ['request-084-flow-step-notifications', 'Notif setiap ada alur yang dilalui, misal klik, visit, booking fee, dll.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di halaman WA Gateway (showroom.carlynk.id/seller/wa-gateway) bagian Notifikasi WA, pemilik showroom memilih kejadian yang dikirimi pesan WhatsApp dari nomor WA Gateway showroom: Booking Fee dibayar, bukti transfer Booking Fee dan pelunasan dikirim, pembayaran lunas, unit diserahterimakan, transaksi diretur, pendaftar marketing baru, pendaftaran marketing disetujui, komisi marketing masuk, dan komisi dibayarkan. Tiap kejadian bisa dinyalakan atau dimatikan, dipilih tujuannya (Nomor WA showroom dan/atau Marketing), dan teksnya bisa diubah dengan isian otomatis. Pesan hanya dikirim dari sistem saat kejadiannya terjadi, bukan per klik atau kunjungan. Riwayat kirim menampilkan pesan terkirim, gagal, dan dilewati. Daftar kejadian bisa ditambah bertahap.', 'done'],
        ['request-085-affiliate-form-bank-account', 'Form affiliate: Bank, Norek, dan atas nama.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: Marketing punya rekening komisi (Bank dari Master Bank, Nomor rekening, dan Atas nama rekening). Wajib diisi di halaman Daftar Marketing dan ikut tersimpan saat pendaftar disetujui; pemilik showroom melihatnya saat memeriksa pendaftar. Pemilik showroom bisa mengisi atau mengubahnya di form Tambah/Edit Marketing, dan Marketing sendiri lewat Profil. Kalau salah satu diisi, ketiganya wajib, dan rekening yang sudah tersimpan tidak bisa dikosongkan lagi. Di halaman Settlements admin, rekening tampil di Komisi siap dicairkan, batch menunggu dibayar, dan detail settlement; yang belum mengisi ditandai merah "Rekening belum diisi".', 'done'],
        ['request-086-summary-card-colors', 'Hijau: Listing, Biru: Leads (klik), Orange: Booking, Ungu: Pelunasan, satu warna lagi: Total Komisi Affiliate, satu warna lagi: Total Visit.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di Dashboard pemilik showroom ada 6 kartu Ringkasan Marketing: hijau Listing (mobil tayang), biru Leads (klik, pengunjung unik per hari), orange Booking (Booking Fee dibayar), ungu Pelunasan (nilai Rupiah dan jumlah unit), kuning emas Total Komisi Marketing, dan merah muda Total Visit (semua link yang dibuka pembeli). Semua angka dari link Marketing kecuali Listing. Ada pilihan periode (bawaan Bulan ini) dengan naik/turun dibanding periode sebelumnya, dan setiap kartu bisa diklik ke report-nya. Staf showroom tetap melihat kartu lama.', 'done'],
        ['request-087-summary-infographic-details', 'Di bagian bawah rincian dari data yang di atas (infografis).', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di bawah 6 kartu Dashboard ada grafik geser dengan 6 slide sesuai kartu dan ikut periode yang dipilih: Listing (donat status stok dan merek terbanyak), Leads (grafik area per hari/bulan), Booking (batang Booking dan Pelunasan), Pelunasan (alur Visit, Leads, Booking, sampai Pelunasan), Komisi (garis komisi terkumpul dan porsi per Marketing), dan Visit (kalender warna per hari). Tiap slide punya angka per Marketing dan animasi sendiri; kartu yang slidenya sedang tampil ikut menyala.', 'done'],
        ['request-088-marketing-affiliate', 'Marketing - Affiliate.', 'Permintaan 28 Desember 2026. Ditandai sudah dikerjakan oleh pemilik pada 29 Desember 2026.', 'done'],
        ['request-089-inspection-certificate-upload', 'Upload file sertifikat inspeksi.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di halaman Inspeksi, pemilik showroom memilih versi inspeksi: isi checklist atau Upload file. Di versi Upload file, setiap mobil bisa diberi sampai 10 file sertifikat inspeksi (gambar atau PDF, maksimal 10 MB per file; gambar disimpan sebagai WebP). File langsung tampil di halaman detail mobil pembeli di bawah Deskripsi: gambar bisa dibuka layar penuh dan PDF lewat tombol. Label "Inspeksi tersedia" di katalog muncul bila mobil punya minimal 1 file.', 'done'],
        ['request-090-status-follows-new-report', 'Status disesuaikan dengan report yang baru.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di Dashboard akun Marketing, slide Status sekarang menampilkan posisi pembeli dari link Marketing itu saat ini: Visit dealer (pelanggan yang tercatat datang ke dealer, dengan jumlah yang datang hari ini), Booking Fee (sudah bayar Booking Fee, menunggu pelunasan), dan Pelunasan (sudah lunas, dengan jumlah yang menunggu serah terima). Aturan Booking Fee dan Pelunasan sama dengan Report Penjualan showroom, dan jam data dihitung ikut tampil.', 'done'],
        ['request-091-buyer-journey-new-flow', 'Perjalanan pembeli disesuaikan dengan alur baru.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: kartu Perjalanan pembeli di Dashboard akun Marketing sekarang mengikuti alur baru dalam 5 langkah: Visit dealer, Booking Fee, Pelunasan (dengan rincian Cash dan Kredit (DP)), Pengiriman unit, dan Pencairan fee. Tiap langkah menampilkan jumlah dan persen dari langkah sebelumnya (Pencairan fee dari Pelunasan), paling tinggi 100%. Visit dealer menghitung pelanggan yang datang ke dealer, bukan klik link.', 'done'],
        ['request-092-affiliate-fee-payout-14-workdays', 'Maksimal 14 hari kerja pencairan fee/komisi affiliate sejak pelunasan.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: komisi Marketing tercatat saat transaksi lunas, dengan batas cair paling lambat 14 hari kerja (Senin-Jumat) sejak pelunasan; tanggal merah belum dihitung. Batas cair tampil di halaman Komisi akun Marketing ("Cair paling lambat ..."), di pemberitahuan Komisi Masuk, dan di halaman Settlements admin (diurutkan dari batas terdekat, dengan sisa hari atau "Lewat ... hari").', 'done'],
        ['request-093-customer-names-per-affiliate', 'Data nama pelanggan per akun affiliate.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: akun Marketing punya halaman Pelanggan di menu bawah (menggantikan Profil, yang tetap bisa dibuka dari foto akun). Tab Chat berisi nama pelanggan yang menghubungi lewat link Marketing itu, dengan ringkasan, pencarian, dan tombol Chat WhatsApp; chat yang dialihkan ke WA Showroom hanya menampilkan nomor yang disamarkan dan tanpa tombol Chat. Tab Visit Dealer berisi kunjungan pelanggannya ke dealer (hanya lihat).', 'done'],
        ['request-094-car-type-ev-hybrid', 'Jenis mobil: EV dan Hybrid.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: bahan bakar mobil bisa Bensin, Solar (Diesel), Hybrid, dan Listrik (EV). Untuk mobil listrik, form mobil menampilkan Kapasitas baterai (kWh) dan Jarak sekali isi daya (km) sebagai ganti kapasitas mesin, dan keduanya tampil di detail mobil pembeli. Katalog showroom versi HP punya tombol saring Bensin, Diesel, EV, dan Hybrid (tugas 097).', 'done'],
        ['request-095-information-to-consultation', 'Informasi diganti menjadi Konsultasi.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di halaman detail mobil pembeli, tombol WhatsApp di sebelah Booking Sekarang sekarang bertuliskan Konsultasi (sebelumnya Informasi). Contoh tampilan detail mobil di carlynk.id/produk dan catatan pratinjau mobil milik showroom ikut diganti.', 'done'],
        ['request-096-booking-optional-visit-step', 'Tambah alur visit pilihan saat booking mobil.', 'Permintaan 28 Desember 2026. Ditandai sudah dikerjakan oleh pemilik pada 29 Desember 2026.', 'done'],
        ['request-097-body-type-to-fuel-type', 'Jenis MPV, Citycar diganti menjadi Bahan Bakar: Bensin, Diesel, EV, Hybrid.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di katalog showroom versi HP, tombol jenis mobil (SUV, MPV, Hatchback, City Car, Lainnya) diganti tombol bahan bakar: Semua, Bensin, Diesel, EV, Hybrid. Diesel adalah mobil yang di form tertulis Solar, EV adalah Listrik. Keempat tombol selalu tampil; mobil yang belum diisi bahan bakarnya hanya muncul di Semua. Tombol Muat lebih banyak ikut menyaring bahan bakar, dan halaman Produk ikut memakai tombol bahan bakar.', 'done'],
        ['request-098-car-price-shortcut-filter', 'Shortcut dan filter harga mobil.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di katalog showroom versi HP ada tombol pintas "< 200jt" di ujung baris tombol bahan bakar. Saat ditekan hanya mobil dengan harga di bawah Rp200.000.000 yang tampil (harga yang terlihat di kartu, termasuk harga promo; mobil seharga tepat 200 juta dan mobil tanpa harga tidak ikut). Bisa digabung dengan satu bahan bakar, dimatikan dengan diketuk lagi atau lewat Semua, dan Muat lebih banyak ikut menyaring.', 'done'],
        ['request-099-all-whatsapp-to-showroom', 'Semua WA diarahkan ke WA Showroom.', 'Permintaan 28 Desember 2026. Sudah dikerjakan: di halaman Marketing pemilik showroom ada saklar "Alihkan chat ke Showroom". Bila dinyalakan, chat WhatsApp pembeli dari link Marketing masuk ke nomor WA showroom (bila kosong, nomor pemilik), nomor Marketing tidak ditampilkan ke pembeli, dan chat tetap tercatat milik Marketing tersebut di Data Pelanggan. Saklarnya satu per pemilik showroom dan bawaannya mati.', 'done'],
    ];

    public const SELLER_CARS_BRAND_SEARCH_TASK_KEY = 'request-076-seller-cars-brand-search';

    public const SELLER_CARS_BRAND_SEARCH_TASK_TITLE = 'Tambahkan pencarian pada pilihan Merek Mobil di seller/cars.';

    public const SELLER_CARS_BRAND_SEARCH_TASK_DESCRIPTION = 'Pada form tambah dan edit mobil di halaman seller/cars, ubah field Merek Mobil menjadi pilihan yang dapat dicari dengan mengetik nama. Pencarian hanya memfilter opsi dari Master Brand; nilai tetap harus dipilih dari opsi dan nilai merek lama yang sudah tersimpan tetap ditampilkan. Referensi: Tugas GitIgnore/seller-cars-brand-search-reference-2026-11-16.png. Implementasi sudah selesai.';
}
