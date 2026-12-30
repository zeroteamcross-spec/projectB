
# SCHEMA_CANON.md

## 1. Tujuan

Dokumen ini adalah sumber kebenaran schema data untuk `projectB`.

Aturan utama:
- semua schema baru harus mengikuti dokumen ini
- schema lama di `projectA` hanya digunakan sebagai referensi perilaku
- naming lama yang tidak konsisten **tidak boleh** dibawa mentah ke `projectB`
- semua desain baru harus mengutamakan keterbacaan, konsistensi, dan kemudahan migrasi

---

## 2. Konvensi Umum Schema

### 2.1 Naming
- tabel: `snake_case`
- nama tabel: plural
- kolom: `snake_case`
- primary key: `id`
- foreign key: `<entity>_id`

### 2.2 Timestamp
Gunakan:
- `created_at`
- `updated_at`
- `deleted_at`

### 2.3 Soft delete
Gunakan `deleted_at`, bukan:
- `delete`
- `delete_flag`
- `is_deleted`

### 2.4 Status
Status bisnis wajib pakai string enum yang jelas.

Contoh:
- `draft`
- `published`
- `pending`
- `approved`
- `rejected`
- `pending_payment`
- `dp_paid`
- `paid`
- `expired`
- `cancelled`

### 2.5 Boolean
Gunakan:
- `is_active`
- `is_cover`
- `is_approved`

---

## 2.6 Padanan Istilah UI dan Database

Beberapa kolom sengaja memakai penamaan berbeda dari yang dilihat pengguna.
Ini keputusan sadar, bukan kelalaian: penamaan database dipertahankan agar
tidak memecah data dan kode yang sudah ada, sementara UI memakai istilah yang
lazim di pasar.

| Di database | Di UI dan dokumen |
|---|---|
| `cars.dp_amount` | Booking Fee |
| `transactions.dp_amount` | Booking Fee |
| `transactions.payment_type = 'dp'` | Booking Fee |
| `transaction_status = 'dp_paid'` | Menunggu Pelunasan (Booking Fee dibayar) |
| `transaction_status = 'paid'` | Lunas (menunggu serah terima) |
| `transaction_status = 'completed'` | Selesai (unit diserahkan) |
| `cars.listing_status = 'reserved'` | Dipesan |
| `transactions.completion_*` | Pelunasan |
| `transactions.delivered_*`, `delivery_*` | Serah terima unit |
| `transaction_status = 'returned'` | Diretur |
| `showrooms.city_name` | Kota |
| `customer_contacts` | Data Pelanggan |
| `dealer_visits` | Visit Dealer (kunjungan pelanggan ke dealer; "Visit" di Report Alur dan kartu Total Visit) |
| `users.role = 'affiliate_admin'`, `affiliates` | Marketing (tenaga penjual milik showroom) |
| `users.role = 'partner'`, `partners` | Mitra Carlynk (orang luar yang menjual langganan Carlynk) |

Aturan: saat menambah kolom baru untuk konsep yang sudah punya padanan di
atas, ikuti penamaan database yang sudah ada, lalu perbarui tabel ini.

---

## 3. Tabel Canon

Daftar tabel inti untuk `projectB`:

1. `users`
2. `user_auth_tokens`
3. `showrooms`
4. `cars`
5. `car_images`
6. `inspection_templates`
7. `inspection_reports`
8. `inspection_report_items`
9. `transactions`
10. `transaction_payment_logs`
11. `transaction_payment_operations`
12. `affiliates`
13. `affiliate_click_logs`
14. `affiliate_commission_ledgers`
15. `master_data`
16. `api_versions`
17. `admin_impersonation_sessions`
18. `affiliate_commission_rules`
19. `affiliate_settlement_batches`
20. `affiliate_settlement_items`
21. `transaction_fulfillment_checklist_items`
22. `notifications`
23. `sliders`
24. `affiliate_settlement_histories`
25. `user_oauth_identities`
26. `car_favorites`
27. `schema_migrations`
28. `tasks`
29. `email_logs`
30. `email_verification_codes`
31. `customer_contacts`
32. `password_reset_codes`
33. `registration_email_codes`
34. `showroom_addons`
35. `showroom_addon_payments`
36. `partners`
37. `partner_click_logs`
38. `partner_commission_rules`
39. `partner_commission_ledgers`
40. `partner_payouts`
41. `affiliate_applications`
42. `showroom_menu_labels`
43. `showroom_hidden_menus`
44. `car_inspection_files`
45. `showroom_wa_notification_settings`
46. `showroom_wa_messages`
47. `dealer_visits`

Catatan:
- beberapa tabel adalah hasil normalisasi dari struktur lama
- beberapa tabel ditambahkan untuk memperjelas domain dan mengurangi ambiguitas
- `schema_migrations` adalah tabel operasional untuk Migration Manager

---

## 4. Detail Tabel

## 4.1 `users`

Tujuan:
Menyimpan data akun utama untuk semua role.

Field:
- `id` bigint unsigned, PK, auto increment
- `role` enum(`seller`, `buyer`, `affiliate_admin`, `admin`, `super_admin`, `seller_staff`, `partner`) not null
- `name` varchar(200) not null
- `phone_number` varchar(25) null
- `email` varchar(100) null unique
- `email_verified_at` datetime null default CURRENT_TIMESTAMP — kapan email akun dikonfirmasi; `NULL` berarti belum
- `buyer_username` varchar(50) null unique
- `password_hash` varchar(255) not null
- `address` varchar(512) null
- `avatar_url` varchar(255) null — foto profil akun (saat ini diatur pemilik/staf showroom di halaman Profil); path upload `/storage/uploads/users/<id>/avatar/...`, `NULL` berarti memakai inisial nama
- `account_status` enum(`pending`, `active`, `suspended`) not null default `pending`
- `otp_code` varchar(20) null
- `otp_expires_at` datetime null
- `security_key` text null
- `is_approved` tinyint(1) not null default 0
- `home_showroom_id` bigint unsigned null, FK -> `showrooms.id`, ON DELETE SET NULL
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- unique on `email`
- unique on `buyer_username`
- index on `home_showroom_id`

Catatan:
- data showroom dipisahkan dari tabel ini
- `otp_code` dan `security_key` masih dipertahankan untuk kompatibilitas perilaku, tetapi secara domain bisa dipisah lagi nanti
- `email` tetap wajib pada registrasi yang ada dan pada semua role selain Buyer. `NULL` hanya untuk Buyer yang dibuat offline tanpa alamat email; nilai email lama tidak diubah.
- `buyer_username` hanya untuk role `buyer`, boleh `NULL` pada akun lama. Jika diisi, nilainya unik tanpa membedakan huruf besar/kecil, dinormalisasi ke huruf kecil, dan terdiri dari 3-50 karakter `a-z`, `0-9`, titik, garis bawah, atau dash. Buyer harus mempunyai email atau `buyer_username`.
- Login email tetap berlaku untuk semua role. Login memakai `buyer_username` hanya mencari role `buyer`; payload login memilih tepat satu dari `email` atau `buyer_username`. Pembuatan Buyer offline oleh seller akan memakai service transaksi terpisah.
- `home_showroom_id` hanya bermakna untuk role `buyer`. Menyatakan showroom
  mana yang sedang jadi "rumah" buyer ini — diisi saat login lewat
  `#/s/<slug>/login`, dan ditimpa lagi setiap kali buyer login lewat link
  showroom lain. Buyer tetap bebas login ke showroom mana pun bila punya
  link-nya; kolom ini hanya mencatat yang terakhir dipakai, untuk diarahkan
  ke sana lagi saat logout.
- Sejak 2026-12-18 akun buyer terikat per showroom: setiap sesi login hanya
  berlaku di satu showroom (`user_auth_tokens.showroom_id`), lihat
  `app/Modules/Auth/Support/BuyerSessionShowroom.php`. `home_showroom_id` tetap
  satu per akun dan dipakai untuk login tanpa showroom yang dibuka serta
  sebagai showroom sesi untuk sesi lama yang belum menyimpan showroom.
- `email_verified_at` (sejak 2026-12-15, patch `scripts/sql/20261215_email_verification.sql`):
  - hanya pendaftaran showroom mandiri (`POST /api/auth/register` role `seller`) tanpa `email_verification_token` yang menyimpan `NULL`, secara eksplisit. Akun itu tidak bisa login, memilih paket, atau membayar sampai kode 6 angka dari email dimasukkan lewat `POST /api/auth/email-verification/confirm`;
  - pendaftaran showroom mandiri yang membawa `email_verification_token` (tombol "Verifikasi" di formulir, sejak 2026-12-17, lihat `registration_email_codes`) menyimpan waktu pendaftaran di kolom ini: emailnya sudah terbukti sebelum akun dibuat, dan pendaftar langsung masuk;
  - jalur pembuatan akun lain (super admin, Google, staf, affiliate, Buyer offline) tidak menyebut kolom ini, jadi memakai DEFAULT dan dianggap sudah terkonfirmasi. Akun yang sudah ada saat migrasi juga terisi DEFAULT itu, jadi showroom lama tetap dianggap terkonfirmasi;
  - batas konfirmasi 24 jam sejak `created_at`. Lewat dari itu, pendaftaran yang belum dikonfirmasi dan belum membayar dihapus (akun, showroom, kode, token) begitu email atau slug-nya dipakai mendaftar lagi, termasuk lewat Masuk dengan Google;
  - Masuk dengan Google tidak menyambungkan akun ke pendaftaran yang masih menunggu konfirmasi, karena passwordnya dibuat oleh pendaftar yang belum tentu pemilik email.

---

## 4.2 `showrooms`

Tujuan:
Menyimpan profil showroom milik seller.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`
- `slug` varchar(80) not null unique
- `name` varchar(225) not null
- `address` varchar(512) null
- `city_name` varchar(100) null
- `phone_number` varchar(25) null
- `bank_account_number` varchar(50) null
- `bank_type` varchar(100) null
- `bank_account_name` varchar(225) null
- `header_color` varchar(7) null -- warna header showroom format `#rrggbb`; null = warna bawaan
- `instagram_url`, `facebook_url`, `youtube_url`, `tiktok_url` varchar(255) null -- sosial media showroom yang diisi pemilik di Showroom Saya (sejak 2026-12-30, patch `scripts/sql/20261230_showroom_social_links.sql`); selalu link https lengkap ke situs jaringan itu, null = tidak diisi
- `partner_id` bigint unsigned null, FK -> `partners.id` (on delete set null) -- Mitra Carlynk yang membawa showroom ini, dikunci saat pemilik menekan "Daftarkan showroom" (sejak 2026-12-22, patch `scripts/sql/20261222_partner_referrals.sql`)
- `partner_referral_code_snapshot` varchar(30) null -- kode Mitra saat pendaftaran, disimpan apa adanya
- `is_affiliate_application_open` tinyint(1) not null default 1 -- saklar pemilik untuk link pendaftaran Marketing `/affiliate/daftar/{slug}` (sejak 2026-12-28, patch `scripts/sql/20261228_affiliate_applications.sql`); 1 = dibuka
- `inspection_mode` enum(`input`, `upload`) not null default `input` -- versi inspeksi showroom ini (sejak 2026-12-28, patch `scripts/sql/20261228_car_inspection_files.sql`), dipilih pemilik di halaman Inspeksi: `input` = checklist Master Inspeksi (laporan diterbitkan), `upload` = gambar/PDF per mobil di `car_inspection_files`. Pembeli melihat versi yang dipilih di bawah Deskripsi; data versi lain tetap tersimpan. Per cabang
- `is_affiliate_chat_to_showroom` tinyint(1) not null default 0 -- saklar pemilik "Alihkan chat ke Showroom" di menu Marketing (sejak 2026-12-28, patch `scripts/sql/20261228_affiliate_chat_to_showroom.sql`); 1 = pembeli dari link marketing chat ke WhatsApp showroom (`phone_number`, atau nomor pemilik bila kosong), nomor marketing tidak dikirim ke pembeli, dan chat tetap dicatat atas nama marketing di `customer_contacts.affiliate_id`. Dibaca dari showroom utama pemilik
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- unique on `slug`
- unique on `user_id`
- index on `city_name`
- index on `deleted_at`

Catatan:
- satu seller dapat memiliki beberapa showroom/cabang; setiap cabang tetap memiliki `slug` yang unik
- `slug` ditentukan sendiri oleh showroom saat pendaftaran, wajib unik, dan dinormalisasi ke huruf kecil, angka, dan dash; panjang 1-80 karakter (1 huruf boleh), kecuali kata yang dipakai halaman sistem seperti `a`, `s`, dan `af`
- halaman publik showroom menggunakan slug ini dan menampilkan hanya listing milik seller/showroom tersebut
- `city_name` dipilih dari master `locations.cities` dan disimpan sebagai nama kota, bukan id, mengikuti pola `cars.location_name` yang memakai master yang sama
- `city_name` disimpan denormalized supaya nama kota historis tidak ikut berubah saat master kota disunting
- `partner_id` hanya diisi dari kolom tersembunyi `partner_code` di formulir Daftar Showroom (kode link Mitra `carlynk.id/?sub={kode}` yang tersimpan di browser pendaftar), dan hanya bila kodenya milik Mitra `active`. Kode kosong, salah bentuk, tidak dikenal, atau milik Mitra nonaktif diabaikan tanpa pesan dan pendaftaran tetap jalan. Nilai `partner_id` dari isian `showroom` yang dikirim browser selalu dibuang. Showroom yang dibuat admin dan showroom lama tetap `NULL`
- ikon tab (`icon_url`) dan judul tab (`tab_title`) showroom, yang diatur pemilik di Showroom Saya, juga dipakai tab browser akun Marketing (sejak 2026-12-29): `GET /api/affiliate/me` membawa `showroom.icon_url` dan `showroom.tab_title` dari showroom utama pemilik; judul tab = `tab_title`, kosong = `name`; ikon kosong = ikon bawaan aplikasi. Jawaban yang sama membawa `showroom.city_name` untuk kotak Alamat di kartu Showroom Anda (alamat + kota, kota tidak diulang bila sudah ada di alamat). Beranda buyer (`/buyer`, sejak 2026-12-29) menampilkan kartu yang sama paling bawah dengan judul "Info Showroom", tanpa nama pemilik: Telepon = `showrooms.phone_number` (kotak tidak tampil bila kosong) dan Alamat; datanya dari `GET /api/showrooms/slugs/{slug}/validate` atau validasi kode Marketing, yang juga membawa `showroom.city_name`
- sosial media showroom (sejak 2026-12-30): pemilik boleh mengetik nama akun (`@namaakun`) atau link; server (`Support\ShowroomSocialLinks`) menyimpan link https lengkap (`https://www.instagram.com/{akun}`, `https://www.facebook.com/{akun}`, `https://www.youtube.com/@{akun}`, `https://www.tiktok.com/@{akun}`) dan menolak link ke situs lain, link tanpa halaman (hanya domain), dan skema selain http/https. Isian kosong menghapus akun itu. `GET /api/showrooms/slugs/{slug}/validate` dan validasi kode Marketing membawa keempat kolom; kartu Info Showroom di Beranda buyer menampilkan tombol untuk yang terisi saja (urutan Instagram, Facebook, YouTube, TikTok), dibuka di tab baru. Kartu Showroom Anda akun Marketing tidak menampilkannya

---

## 4.3 `user_auth_tokens`

Tujuan:
Menyimpan token remember-me / autologin.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`
- `showroom_id` bigint unsigned, FK -> `showrooms.id`, null, on delete cascade (sejak 2026-12-18, patch `scripts/sql/20261218_buyer_session_showroom.sql`)
- `selector` char(12) not null unique
- `hashed_validator` longtext not null
- `expires_at` datetime not null
- `last_used_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null
- `revoked_at` datetime null

Index:
- index on `user_id`
- index on `expires_at`

Catatan:
- `showroom_id` adalah showroom sesi buyer: showroom yang dibuka saat login, atau `users.home_showroom_id` bila tidak ada. Buyer hanya dianggap login di showroom ini; transaksi, favorit, dan notifikasinya hanya dibaca dan diubah untuk showroom ini (`BuyerSessionShowroom`). Login di showroom lain membuat sesi baru; di perangkat yang sama cookie sesi lama ikut diganti.
- `NULL` untuk role selain buyer. Sesi buyer lama yang masih `NULL` diikat ke `users.home_showroom_id` saat pertama dipakai lagi; bila akun itu tidak punya showroom, atau showroom sesinya sudah dihapus, sesi dicabut dan buyer harus login ulang dari halaman showroom.

---

## 4.4 `cars`

Tujuan:
Menyimpan master listing mobil.

Field:
- `id` bigint unsigned, PK, auto increment
- `seller_user_id` bigint unsigned, FK -> `users.id`
- `showroom_id` bigint unsigned, FK -> `showrooms.id`, null
- `listing_status` enum(`draft`, `published`, `reserved`, `sold`, `archived`) not null default `draft`
- `stock` int not null default 1
- `license_plate_number` varchar(100) null
- `brand_name` varchar(100) not null
- `model_name` varchar(100) not null
- `sub_model_name` varchar(100) null
- `primary_color` varchar(50) null
- `secondary_color` varchar(50) null
- `color_variation` varchar(50) null
- `document_type` enum(`new`, `old`) null
- `registration_date` date null
- `transmission` varchar(50) null
- `fuel_type` enum(`bensin`, `solar`, `hybrid`, `listrik`) null -- wajib saat membuat mobil baru (validasi request), null untuk mobil lama
- `engine_number` varchar(100) null
- `chassis_number` varchar(100) null
- `location_name` varchar(225) null
- `engine_capacity_cc` int null -- selalu null untuk mobil listrik
- `battery_capacity_kwh` decimal(5,1) null -- kapasitas baterai, hanya mobil listrik (migrasi `scripts/sql/20261226_car_battery_specs.sql`)
- `electric_range_km` int null -- jarak sekali isi daya, hanya mobil listrik
- `mileage_km` int null
- `seat_count` int null
- `previous_owner_count` int null
- `has_service_book` tinyint(1) not null default 0
- `key_count` int not null default 1
- `description` text null
- `youtube_url` varchar(300) null
- `price_cash` bigint null
- `price_discount` bigint null
- `price_credit` bigint null
- `dp_amount` bigint null
- `inspection_summary_status` enum(`not_checked`, `partial`, `completed`) not null default `not_checked`
- `published_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on `seller_user_id`
- index on `showroom_id`
- index on `listing_status`
- index on `brand_name`
- index on `model_name`

Catatan:
- `brand_name` dan `model_name` masih disimpan sebagai string agar migrasi lebih ringan
- bila master brand-model sudah stabil, bisa dinormalisasi di fase lanjutan
- `dp_amount` adalah **Booking Fee** yang ditentukan showroom untuk mobil ini. Wajib diisi saat membuat atau menyunting mobil, harus lebih besar dari 0 dan lebih kecil dari `price_cash`
- mobil dengan `dp_amount` kosong tidak bisa ditransaksikan; data lama perlu diisi showroom sebelum bisa dibeli
- nominal transaksi diambil dari kolom ini, bukan dari input buyer

---

## 4.5 `car_images`

Tujuan:
Menyimpan file gambar mobil.

Field:
- `id` bigint unsigned, PK, auto increment
- `car_id` bigint unsigned, FK -> `cars.id`
- `user_id` bigint unsigned, FK -> `users.id`
- `file_path` text not null
- `file_name` varchar(255) null
- `file_size` bigint null
- `mime_type` varchar(100) null
- `sort_order` int not null default 0
- `is_cover` tinyint(1) not null default 0
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on `car_id`
- index on `user_id`
- index on `is_cover`

---

## 4.6 `inspection_templates`

Tujuan:
Master item inspeksi canon. Tabel ini mempertahankan data global admin lama sekaligus menyimpan master yang dikelola owner untuk setiap cabang showroom.

`showroom_id = NULL` berarti master global/admin lama. Baris dengan `showroom_id` terisi adalah master milik cabang tersebut. Master global tetap dipertahankan untuk kompatibilitas dan halaman admin masa mendatang, tetapi tidak lagi menjadi sumber inspeksi mobil showroom.

Owner showroom boleh membuat dan mengubah master pada cabangnya sendiri. Staff hanya membaca master cabang yang ditugaskan dan tidak boleh mengubahnya.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned, FK -> `showrooms.id`, null, ON DELETE CASCADE
- `category_name` varchar(100) not null
- `item_name` varchar(200) not null
- `description` text null
- `sort_order` int not null default 0
- `is_active` tinyint(1) not null default 1
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on (`showroom_id`, `category_name`, `item_name`) untuk scope cabang
- index on `category_name`
- index on `is_active`
- index on `showroom_id`

Catatan:
- pasangan logis item adalah `trim(category_name)` + `trim(item_name)` pada scope yang sama
- service tetap memvalidasi duplikat master global karena `NULL` pada unique composite MySQL/MariaDB tidak saling berbenturan
- operasi salin master dilakukan dengan mode gabung: item yang sudah ada di target dipertahankan, item sumber yang belum ada ditambahkan, dan tidak ada penghapusan

---

## 4.7 `inspection_reports`

Tujuan:
Header laporan inspeksi untuk satu mobil.

Field:
- `id` bigint unsigned, PK, auto increment
- `car_id` bigint unsigned, FK -> `cars.id`
- `inspector_user_id` bigint unsigned, FK -> `users.id`
- `inspection_master_showroom_id` bigint unsigned, FK -> `showrooms.id`, null, ON DELETE SET NULL
- `report_status` enum(`draft`, `completed`, `published`) not null default `draft`
- `summary_notes` text null
- `inspected_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on `car_id`
- index on `inspector_user_id`
- index on `inspection_master_showroom_id`
- index on `report_status`

Catatan:
- null menandai laporan lama yang dibuat sebelum master inspeksi per cabang diterapkan
- laporan baru wajib menyimpan showroom master yang digunakan; bila laporan lama dibuka kembali, service menolak update dan flow harus membuat laporan baru berbasis master cabang

---

## 4.8 `inspection_report_items`

Tujuan:
Detail hasil inspeksi per item.

Field:
- `id` bigint unsigned, PK, auto increment
- `inspection_report_id` bigint unsigned, FK -> `inspection_reports.id`
- `template_id` bigint unsigned, FK -> `inspection_templates.id`
- `item_name_snapshot` varchar(200) not null
- `result_status` enum(`good`, `fair`, `bad`, `not_available`) not null
- `description` text null
- `notes` text null
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- index on `inspection_report_id`
- index on `template_id`

Catatan:
- `template_id` merujuk ke master inspection canon pada `inspection_templates`, termasuk master scoped cabang
- `item_name_snapshot` dan `description` menyimpan snapshot master saat report dibuat/disimpan
- seller hanya mengisi `result_status` dan `notes`
- snapshot nama item disimpan untuk menjaga histori bila master inspection berubah

---

## 4.9 `transactions`

Tujuan:
Menyimpan transaksi pembelian kendaraan.

Field:
- `id` bigint unsigned, PK, auto increment
- `transaction_code` varchar(100) not null unique
- `buyer_user_id` bigint unsigned, FK -> `users.id`
- `seller_user_id` bigint unsigned, FK -> `users.id`
- `car_id` bigint unsigned, FK -> `cars.id`
- `affiliate_id` bigint unsigned, FK -> `affiliates.id`, null
- `affiliate_referral_code_snapshot` varchar(50) null
- `car_price` bigint not null
- `payment_type` enum(`dp`, `full`) not null
- `payment_method` varchar(30) null
- `manual_transfer_proof_path` varchar(255) null
- `manual_transfer_note` varchar(255) null
- `manual_transfer_submitted_at` datetime null
- `manual_transfer_confirmed_at` datetime null
- `manual_transfer_confirmed_by` bigint unsigned null
- `manual_transfer_rejected_at` datetime null
- `manual_transfer_rejected_reason` varchar(500) null
- `dp_amount` bigint null
- `remaining_amount` bigint null
- `transaction_status` enum(`pending_payment`, `dp_paid`, `paid`, `completed`, `expired`, `cancelled`, `returned`) not null default `pending_payment`
- `midtrans_order_id` varchar(100) null
- `midtrans_token` varchar(200) null
- `midtrans_redirect_url` varchar(300) null
- `expires_at` datetime null
- `paid_at` datetime null
- `returned_at` datetime null
- `return_reason` varchar(500) null
- `completion_method` enum(`cash`, `credit`) null
- `completion_amount` bigint null
- `completion_paid_at` datetime null
- `completion_note` varchar(500) null
- `completion_recorded_by` bigint unsigned null
- `completion_channel` enum(`showroom`, `manual_transfer`, `midtrans`) null
- `completion_payment_method` varchar(30) null
- `completion_reference` varchar(100) null
- `completion_transfer_proof_path` varchar(255) null
- `completion_transfer_note` varchar(500) null
- `completion_transfer_submitted_at` datetime null
- `completion_transfer_rejected_at` datetime null
- `completion_transfer_rejected_reason` varchar(500) null
- `delivered_at` datetime null
- `delivery_note` varchar(500) null
- `delivery_photo_path` varchar(255) null
- `delivered_by` bigint unsigned null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- unique on `transaction_code`
- index on `buyer_user_id`
- index on `seller_user_id`
- index on `car_id`
- index on `affiliate_id`
- index on `transaction_status`
- index on `midtrans_order_id`
- index on `completion_paid_at` (`idx_transactions_completion_paid_at`)

Catatan penting:
- ini menggantikan struktur lama yang ambigu pada `id_transaksi`
- PK dan kode transaksi dipisahkan secara tegas
- `dp_amount` disalin dari `cars.dp_amount` saat transaksi dibuat, bukan dari input buyer. Salinan ini menjaga nominal historis tetap utuh bila showroom mengubah Booking Fee mobil di kemudian hari
- sejak 2026-12-18 buyer hanya membaca dan mengubah transaksi showroom sesinya (`user_auth_tokens.showroom_id`, dicocokkan dengan `cars.showroom_id` transaksi itu), dan hanya bisa memesan mobil showroom itu. Transaksi di showroom lain terbuka setelah buyer login di showroom tersebut.
- alur pelunasan sejak 2026-12-28: `pending_payment` -> `dp_paid` (Booking Fee dibayar, mobil `reserved` / Dipesan) -> `paid` (pelunasan dicatat, mobil `sold` / Terjual, komisi Marketing tercatat) -> `completed` (unit diserahkan). Transaksi bayar penuh langsung `paid` saat pembayaran diterima, lalu `completed` saat unit diserahkan
- `payment_method = 'offline_payment'` menandai Booking Fee yang dicatat langsung oleh owner showroom setelah menerima pembayaran offline. Nilai ini tidak memulai sesi Midtrans dan `expires_at` harus `NULL`; transaksi menjadi `dp_paid` setelah nominal yang dicatat sama persis dengan `dp_amount`
- `remaining_amount` = harga mobil dikurangi Booking Fee selama `dp_paid`, dan `0` setelah lunas
- `completion_*` diisi saat showroom (pemilik, staf cabang, atau admin) mencatat pelunasan yang diterima di luar aplikasi: `cash` = tunai/transfer penuh, `credit` = kredit (DP pembeli + pencairan leasing). `completion_paid_at` = tanggal pelunasan (jam 00:00 WIB), tidak boleh setelah hari ini atau sebelum Booking Fee dibayar; dipakai sebagai tanggal deal di laporan dan dasar batas cair komisi. Setiap pencatatan juga ditulis ke `transaction_payment_logs`
- pelunasan dibayar pembeli di aplikasi (sejak 2026-12-28, migrasi `20261228_transaction_completion_payment.sql`), hanya Cash sebesar `remaining_amount`, selama `dp_paid` (termasuk Booking Fee `offline_payment`):
  - Midtrans: hanya Virtual Account (`bca_va`, `bni_va`, `bri_va`, `mandiri_va`), lewat `POST /api/transactions/{id}/complete-payment` (payment_method). Sesi `completion_session` dengan order `PELUNASAN-...`, berlaku 24 jam; selama aktif hanya bank yang sama yang dipakai ulang, bank lain harus membatalkan dulu lewat `POST /api/transactions/{id}/complete-payment/cancel`. Settlement dengan nominal sama persis mengisi `completion_*` (`cash`, `completion_channel = midtrans`, `completion_payment_method` = metode VA, `completion_reference` = order) lalu transaksi `paid`. Pending/batal/kedaluwarsa tidak mengubah transaksi. Uangnya masuk ke akun Midtrans Carlynk dan diteruskan ke showroom di luar aplikasi
  - transfer manual ke rekening showroom (`showrooms.bank_*`): pembeli mengunggah bukti lewat `POST /api/transactions/{id}/completion-transfer/proof` (proof, note) ke `completion_transfer_*` (WebP privat di `transactions/{id}/completion-transfer`, dibuka lewat `GET .../completion-transfer/proof`). Showroom (pemilik, staf cabang, admin) `POST .../completion-transfer/confirm` = pelunasan `cash` dengan `completion_channel = manual_transfer`, atau `POST .../completion-transfer/reject` (reason) = bukti dilepas, pembeli unggah ulang. Bukti tidak bisa dikirim selama tagihan VA aktif, dan tagihan VA tidak bisa dibuat selama bukti menunggu diperiksa
  - showroom tetap boleh mencatat pelunasan sendiri (`completion_channel = showroom`); tagihan VA yang aktif dibatalkan dulu di Midtrans. Bila ternyata sudah dibayar, pencatatan ditolak karena pelunasan sudah tercatat dari Midtrans. Bila pembatalan belum pasti, pencatatan ditolak agar tidak terjadi pembayaran ganda
  - VA pelunasan yang lunas setelah transaksi lunas dari jalur lain (atau berakhir) dicatat sebagai `late_payment_refund_review` untuk ditinjau refund-nya
- `completion_channel` NULL pada data sebelum tahap ini berarti dicatat showroom
- `delivered_at`, `delivery_note`, `delivery_photo_path`, `delivered_by` diisi saat showroom menandai unit sudah diserahkan. Foto opsional, disimpan sebagai WebP privat di `transactions/{id}/delivery` dan hanya dibuka lewat `GET /api/transactions/{id}/delivery/photo` oleh pihak transaksi
- `completed` hanya dicapai dari `paid` lewat "Unit sudah diserahkan" oleh showroom; pembeli tidak lagi menyelesaikan transaksi sendiri
- data lama: transaksi `dp_paid`/`paid` sebelum alur pelunasan dijadikan `completed` oleh migrasi `20261228_transaction_completion_flow.sql`, dengan `completion_paid_at` = `delivered_at` = tanggal bayar lamanya
- `returned_at` dan `return_reason` diisi saat showroom meretur transaksi. Retur boleh dari `dp_paid` atau `paid` (sebelum unit diserahkan), tidak dari `completed`

---

## 4.10 `transaction_payment_logs`

Tujuan:
Menyimpan log pembayaran dan callback provider.

Field:
- `id` bigint unsigned, PK, auto increment
- `transaction_id` bigint unsigned, FK -> `transactions.id`
- `provider_name` varchar(50) not null default `midtrans`
- `provider_order_id` varchar(100) null
- `provider_transaction_id` varchar(100) null
- `payment_method` varchar(50) null
- `transaction_status` varchar(50) null
- `gross_amount` bigint null
- `payload_request_json` longtext null
- `payload_response_json` longtext null
- `payload_callback_json` longtext null
- `logged_at` datetime not null
- `created_at` datetime not null

Index:
- index on `transaction_id`
- index on `provider_order_id`

Catatan:
- log pembayaran manual showroom memakai `provider_name = 'offline'`, `payment_method = 'offline_payment'`, `transaction_status = 'dp_paid'`, dan `gross_amount` sebesar Booking Fee yang diterima
- log pelunasan yang dicatat showroom memakai `provider_name = 'showroom'`, `payment_method = 'completion_cash'` atau `'completion_credit'`, `transaction_status = 'completion_recorded'`, dan `gross_amount` sebesar nominal pelunasan; log ini bukan penanda pembayaran provider
- `payload_request_json` menyimpan waktu pembayaran, catatan opsional, dan `recorded_by_user_id` owner sebagai jejak audit; tidak menyimpan password Buyer atau kredensial login
- sebelum transaksi online pending dialihkan ke offline, setiap order Midtrans yang tercatat wajib diverifikasi; order `pending` dibatalkan lalu statusnya diperiksa ulang. Status sukses, status tidak dikenal, identitas order yang tidak cocok, atau kegagalan provider menolak pengalihan
- callback provider tetap dicatat untuk audit, tetapi tidak boleh mengubah status transaksi yang sudah memiliki `payment_method = 'offline_payment'`

## 4.10.1 `transaction_payment_operations`

Tujuan:
Menyimpan operasi payment-provider sebelum request jaringan dimulai, termasuk sesi Midtrans, pemeriksaan status, pembatalan, dan pengalihan ke pembayaran offline. Baris ini menjadi jurnal/fence yang tahan terhadap retry dan crash di tengah request.

Field:
- `id` bigint unsigned, PK, auto increment
- `transaction_id` bigint unsigned, FK -> `transactions.id`
- `parent_operation_id` bigint unsigned, FK -> `transaction_payment_operations.id`, null
- `operation_key` varchar(100) not null, unik bersama `transaction_id`
- `operation_type` varchar(40) not null (`initial_session`, `completion_session`, `status_check`, `cancel`, `offline_conversion`, `legacy_session`)
- `provider_order_id` varchar(100) null; dibuat dan disimpan sebelum request create-session
- `payment_method` varchar(50) null
- `gross_amount` bigint null
- `idempotency_key` varchar(46) null; dipakai ulang untuk retry request POST dalam masa berlaku provider
- `operation_status` varchar(24) not null (`prepared`, `in_flight`, `completed`, `failed`, `unknown`, `blocked`, `converted`)
- `provider_status` varchar(50) null
- `fence` bigint unsigned not null default 0
- `lease_token` char(36) null
- `lease_expires_at` datetime null
- `first_attempt_at` datetime null
- `request_payload_json`, `response_payload_json`, `error_payload_json` longtext null
- `late_success_at` datetime null; menandai settlement/capture setelah konversi offline
- `created_at` datetime not null
- `updated_at`, `completed_at` datetime null

Index:
- unique (`transaction_id`, `operation_key`)
- index (`provider_order_id`)
- index (`transaction_id`, `operation_type`, `operation_status`)
- index (`parent_operation_id`)

Catatan:
- setiap create-session, GET status, dan POST cancel wajib memiliki baris operasi committed sebelum request provider dimulai; transaksi database tidak boleh terbuka selama request jaringan
- create-session menyimpan order ID dan idempotency key stabil. Retry menggunakan keduanya; hasil ambigu setelah jendela idempotensi provider berakhir tidak boleh mengirim POST ulang dan harus fail closed
- sesi, callback, dan konversi offline diserialisasi melalui lock singkat pada baris transaksi serta lease/fence operasi; response dari lease/fence lama tidak boleh mengubah transaksi
- konversi offline memblokir sesi aktif, memeriksa semua order lama maupun baru, dan baru berhasil bila seluruhnya terminal unpaid, nominal sama persis dengan Booking Fee, tidak ada bukti transfer, dan belum ada pembayaran sukses
- migrasi mengimpor order dari log/kolom transaksi lama. Status lama yang tidak dapat dipastikan tetap `unknown` dan wajib direkonsiliasi sebelum konversi offline
- callback sukses setelah konversi offline tetap dicatat; operasi terkait diberi `late_success_at` dan payload log diberi penanda audit, tanpa mengubah status `offline_payment`/`dp_paid`. Ini hanya untuk order Booking Fee; order pelunasan (`completion_session`) dari transaksi Booking Fee offline diproses normal
- `completion_session` (pelunasan oleh pembeli) hanya dibuat dan diterapkan selama transaksi `dp_paid`; `response_payload_json` menyimpan sesi termasuk `expires_at` (24 jam). Pembatalan oleh pembeli atau oleh pencatatan showroom memakai operasi `cancel` lalu `status_check`

---

## 4.11 `affiliates`

Tujuan:
Menyimpan pengaturan affiliate dan referral.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`
- `seller_user_id` bigint unsigned, FK -> `users.id`
- `referral_code` varchar(50) not null, unik per showroom (`seller_user_id`), bukan di seluruh Carlynk
- `commission_type` enum(`percent`, `flat`) not null
- `commission_percent` decimal(5,2) not null default 0.00
- `commission_flat` decimal(15,2) not null default 0.00
- `total_clicks` int not null default 0
- `total_transactions` int not null default 0
- `total_commission` decimal(15,2) not null default 0.00
- `status` enum(`active`, `inactive`) not null default `active`
- `bank_type` varchar(100) null -- rekening komisi (tugas 085, sejak 2026-12-29): slug bank dari Master Bank (`master_data.payments.banks`)
- `bank_account_number` varchar(50) null -- angka saja, 5-20 angka (nol di depan tetap disimpan)
- `bank_account_name` varchar(225) null -- atas nama rekening, spasi ganda dirapikan
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Catatan rekening komisi (tugas 085, patch `scripts/sql/20261229_affiliate_bank_accounts.sql`):
- NULL ketiganya = belum diisi (Marketing lama). Aturan sama dengan rekening Mitra (`App\Core\Validation\BankAccountInput`): bank dari Master Bank yang aktif (bank tersimpan yang sudah dinonaktifkan tetap diterima), nomor 5-20 angka, atas nama maksimal 225 karakter.
- diisi lewat: Daftar Marketing (wajib, disalin dari `affiliate_applications` saat disetujui), form Tambah/Edit Marketing pemilik showroom (`POST/PATCH /api/seller/affiliates`, opsional: kosong ketiganya boleh, bila salah satu diisi ketiganya wajib; field yang tidak dikirim = rekening tidak diubah), dan Profil marketing (`PATCH /api/affiliate/me/bank-account`, ketiganya wajib; ditolak saat admin login sebagai akun ini).
- sekali tersimpan tidak bisa dikosongkan lagi, hanya diganti.
- jawaban API Marketing (`GET /api/affiliate/me`, `/api/seller/affiliates`) membawa `bank_type`, `bank_account_number`, `bank_account_name`, `has_bank_account`; komisi admin (`GET /api/admin/affiliate-ledgers`) dan settlement membawa yang sama di `affiliate`, untuk ditampilkan di halaman Settlements (Komisi siap dicairkan, batch menunggu dibayar, detail settlement).

Index:
- unique on (`seller_user_id`, `referral_code`): URL marketing cukup unik di satu showroom (`scripts/sql/20261217_affiliate_referral_code_per_showroom.sql`)
- index on `referral_code`: tautan lama `/af/{kode}` tanpa nama showroom dicari dari kodenya dan mengarah ke pemilik kode yang paling lama
- index on `user_id`
- index on `seller_user_id`

---

## 4.12 `affiliate_click_logs`

Tujuan:
Mencatat event klik referral.

Field:
- `id` bigint unsigned, PK, auto increment
- `affiliate_id` bigint unsigned, FK -> `affiliates.id`
- `clicked_at` datetime not null
- `ip_address` varchar(50) null
- `user_agent` text null
- `landing_url` text null
- `created_at` datetime not null

Index:
- index on `affiliate_id`
- index on `clicked_at`

---

## 4.13 `affiliate_commission_ledgers`

Tujuan:
Mencatat mutasi komisi affiliate.

Field:
- `id` bigint unsigned, PK, auto increment
- `affiliate_id` bigint unsigned, FK -> `affiliates.id`
- `affiliate_user_id` bigint unsigned, FK -> `users.id`, null
- `transaction_id` bigint unsigned, FK -> `transactions.id`, null
- `seller_user_id` bigint unsigned, FK -> `users.id`, null
- `showroom_id` bigint unsigned, FK -> `showrooms.id`, null
- `buyer_user_id` bigint unsigned, FK -> `users.id`, null
- `source_type` varchar(80) null
- `source_id` varchar(120) null
- `entry_type` enum(`accrual`, `adjustment`, `payout`) not null
- `rule_source` enum(`global`, `car_override`) null
- `commission_type` enum(`percent`, `flat`) null
- `commission_value_snapshot` decimal(15,2) null
- `base_amount` decimal(15,2) null
- `commission_amount` decimal(15,2) not null
- `amount` decimal(15,2) not null
- `currency` char(3) not null default `IDR`
- `ledger_status` enum(`pending`, `accrued`, `paid_out`, `voided`) null
- `status_reason` varchar(255) null
- `settlement_id` bigint unsigned, FK -> `affiliate_settlement_batches.id`, null
- `finality_event` enum(`paid`) null
- `accrued_at` datetime null
- `pending_at` datetime null
- `paid_out_at` datetime null
- `voided_at` datetime null
- `notes` text null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on `affiliate_id`
- index on `transaction_id`
- index on `seller_user_id`
- index on `showroom_id`
- index on `ledger_status`
- unique on (`transaction_id`, `affiliate_id`, `source_type`, `source_id`)

Catatan:
- `amount` dipertahankan untuk kompatibilitas ringan, dan pada accrual canon nilainya harus sama dengan `commission_amount`
- snapshot historis rule wajib disimpan di ledger agar payout/settlement nanti tidak bergantung pada rule aktif saat ini
- `ledger_status = 'accrued'` dibuat saat transaksi lunas (`paid`), yaitu saat pelunasan dicatat; Booking Fee (`dp_paid`) belum menerbitkan komisi, dan pembatalan sebelum pelunasan tidak menghasilkan komisi. `accrued_at` = tanggal pelunasan (`completion_paid_at`; jam sekarang bila pelunasan hari ini)
- batas cair komisi = 14 hari kerja (Senin-Jumat, tanggal merah belum dihitung) sejak `accrued_at`. Tidak disimpan sebagai kolom; dihitung di API sebagai `payout_due_date` untuk ledger `accrued` dan `pending`

---

## 4.14 `master_data`

Tujuan:
Menyimpan master dinamis berbasis JSON yang tidak cocok dinormalisasi saat ini.

Field:
- `id` bigint unsigned, PK, auto increment
- `master_key` varchar(100) not null
- `data_json` json not null
- `api_version_id` bigint unsigned, FK -> `api_versions.id`, null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on `master_key`
- index on `api_version_id`

Catatan:
- gunakan hanya untuk data referensi dinamis
- jangan gunakan untuk transaksi inti

Isi `master_key = 'pricing.plans'` (Master Harga):
- `data_json.plans[]`: satu paket per item (`name`, `price`, `original_price`, `discount_first_payment_only`, `billing_period`, `features`, batas listing/staff/marketing, `status`). `price` + `billing_period` di tingkat paket adalah HARGA NORMAL paket: acuan dasar, tidak tampil dan tidak dijual selama paket punya opsi harga aktif (lihat `additional_billing_options`). Sejak 2026-12-23 form Master Harga selalu menyimpan harga normal per bulan (`billing_period` `/bulan`); paket lama dengan periode lain tetap terbaca (harga normal per bulan = `price` ÷ jumlah bulan) dan dibuka dalam harga per bulannya (dibulatkan ke rupiah) sampai disimpan lagi.
- `data_json.plans[].recommended_label` (opsional, maks 30 karakter): teks label paket rekomendasi (`is_recommended`). Kosong = label bawaan ("Rekomendasi" di Master Harga dan Langganan, "Paling diminati" di halaman depan dan Daftar Showroom).
- `data_json.plans[].allows_custom_domain` (boolean, opsional): paket termasuk fitur Domain Custom. Tidak ada = termasuk (paket sebelum fitur ini). Disalin ke `showrooms.selected_plan_allows_custom_domain` (TINYINT(1) NULL; NULL = termasuk) saat showroom memilih atau mengganti paket, seperti batas listing. Nilai 0: domain tidak bisa didaftarkan, diverifikasi, atau diaktifkan, dan domain yang sudah aktif berhenti melayani pengunjung (diarahkan ke halaman showroom di carlynk.id). Migrasi: `scripts/sql/20261217_showroom_plan_custom_domain.sql`.
- `data_json.plans[].allows_wa_gateway` (boolean, opsional, sejak 2026-12-28): paket termasuk fitur WA Gateway (pemilik showroom menyambungkan nomor WhatsApp sendiri lewat QR WAHA untuk notifikasi alur transaksi). Tidak ada = TIDAK termasuk (fitur baru). Berbeda dengan Domain Custom, tidak disalin ke `showrooms`: showroom dicocokkan ke paketnya lewat `showrooms.selected_plan_name` setiap kali dibutuhkan, jadi centang berlaku langsung untuk semua showroom di paket itu (`PlanWaGateway`). Sesi WAHA per showroom bernama `showroom-{id}`; status dan nomornya dibaca langsung dari WAHA, tanpa tabel sendiri (`ShowroomWaGatewayService`).
- `data_json.plans[].allows_custom_slider`: tidak dipakai lagi sejak 2026-12-23 sore. Setiap showroom boleh punya 1 slider tanpa melihat paketnya, tambahannya lewat Add-on Slider (`pricing.addons` jenis `slider`); nilai lama diabaikan dan hilang saat paket disimpan lagi. Kolom `showrooms.selected_plan_allows_custom_slider` dihapus (`scripts/sql/20261223_slider_free_limit.sql`).
- `data_json.plans[].description` (opsional, maks 255 karakter): keterangan singkat di kartu paket. `badge` (opsional, maks 30 karakter): badge paket sendiri, tampil di samping label Rekomendasi. `display_order` (bilangan bulat 0–9999, bawaan 0): urutan tampil paket, kecil dulu; untuk urutan yang sama halaman publik mendahulukan harga termurah.
- Harga normal per bulan (harga asli bila paket lama memakai promo pembayaran pertama) menjadi acuan diskon %, harga coret otomatis, dan harga perpanjangan semua opsi harga. Paket tanpa opsi harga aktif (juga paket lama) menjual harga normal itu, dengan kolom lamanya `original_price`, `discount_first_payment_only`, `renewal_discount_percent` (0–100), `billing_label` (maks 50), dan `billing_badge` (maks 30). Form Master Harga menyimpan harga normal tanpa kolom lama itu (dikosongkan) dan semua yang dijual sebagai opsi harga; paket lama tanpa opsi harga dibuka dengan satu opsi berisi harga lamanya, jadi harga yang dibayar showroom tidak berubah.
- `data_json.plans[].additional_billing_options[]` (opsional): OPSI HARGA paket, yang tampil dan dipilih showroom (seperti Opsi Harga Master Paket appdigital). Masing-masing `billing_period` (durasi, mis. `/tahun`; boleh sama dengan durasi harga normal), `label` (maks 50), `badge` (maks 30), `status` (`active`|`inactive`; bawaan `active`), `price_mode` (`nominal`|`percent`; bawaan `nominal`), `discount_percent` (0–100, untuk `percent`: harga = harga normal per bulan × durasi − diskon), `price` (untuk `percent` ikut disimpan, dihitung saat disimpan), `original_price` (harga coret isian, hanya tampilan; null = otomatis, yaitu harga normal × durasi bila lebih tinggi dari harga), `discount_first_payment_only` ("Harga perpanjangan khusus" di bagian Opsi harga perpanjangan; dulu "Promo perpanjangan paket"), `renewal_price_mode` (`percent`|`nominal`; bawaan `percent`), `renewal_discount_percent` (0–100, untuk `percent`: diskon dari harga normal × durasi), `renewal_nominal_price` (rupiah > 0, untuk `nominal`: total harga perpanjangan durasinya; wajib kalau dicentang). Tanpa centang: perpanjangan = harga normal × durasi, dan form menyimpan `percent`, diskon 0, nominal null. Batas dan fitur paket berlaku untuk semua opsinya. Paling banyak 12 opsi harga per paket.
- `data_json.plans[].renewal_billing_options[]` (opsional, sejak 2026-12-28): OPSI HARGA PERPANJANGAN, untuk setiap tagihan setelah pembayaran pertama. Masing-masing `billing_period` (wajib), `label` (maks 50), `badge` (maks 30), `status` (`active`|`inactive`; bawaan `active`), `price_mode` (`normal` = harga normal per bulan × durasi | `percent` + `discount_percent` 0–100 dari harga normal × durasi | `nominal` + `price` rupiah > 0, total untuk durasinya; bawaan `normal`). Paling banyak 12; jumlah bulan kembar: yang pertama dipakai. Bawaannya satu per opsi harga: durasi opsi harga yang tidak ada di daftar ini (juga paket tanpa daftar ini) memakai kolom perpanjangan opsi harganya sendiri (`discount_first_payment_only`, `renewal_*`) dengan status opsi itu. Daftar ini boleh berisi durasi yang hanya untuk perpanjangan. Harga perpanjangan opsi harga mengikuti opsi perpanjangan dengan jumlah bulan yang sama, dan form Master Harga ikut menyalinnya ke kolom perpanjangan opsi harga itu. Showroom yang sudah pernah membayar memilih durasi dari opsi perpanjangan aktif (harga = harga perpanjangannya); opsi perpanjangan `inactive` tidak bisa dipilih lagi, tetapi showroom yang sedang memakainya tetap ditagih harganya. Opsi yang sudah tersimpan hanya dinonaktifkan dari form, dan durasinya yang masih dipakai showroom tidak bisa dihapus (`PricingPlanService`). Aturan bacanya sama di `PlanBillingOptions::renewalOptions()` dan `utils/planBillingOptions.js` `planRenewalOptions()`.
- `data_json.plans[].featured_billing_period` (opsional): durasi opsi utama, yang harganya tampil di kartu paket. Kosong atau tidak cocok dengan opsi aktif = opsi aktif pertama.
- Opsi dibedakan dari jumlah bulannya (`BillingCycle::months()`); opsi dengan jumlah bulan yang sudah ada diabaikan, yang pertama yang dipakai (`PlanBillingOptions`). Opsi `inactive` tidak bisa dipilih showroom baru, tetapi showroom yang sudah memakainya tetap ditagih dan bisa menyimpan ulang paketnya. Begitu juga showroom yang memakai durasi harga normal setelah paketnya diberi opsi harga: harga normal ikut sebagai opsi nonaktif selama tidak ada opsi dengan durasi yang sama.
- Durasi yang dipilih showroom disimpan sebagai salinan di `showrooms.selected_plan_price`, `selected_plan_renewal_price`, `selected_plan_renewal_base_price`, dan `selected_plan_billing_period`.
- Showroom menyimpan nama paket dan periodenya (bukan id), jadi saat Master Harga disimpan (`PUT /api/master-data/pricing.plans`) server menolak menghapus atau mengganti nama paket yang masih dipakai showroom (belum dihapus) mana pun, dan menolak menghapus atau mengganti durasi opsi harga yang masih dipakai; yang bisa dilakukan adalah menonaktifkannya (`PricingPlanService`). Yang dicek hanya paket dan durasi yang ada di Master Harga sebelum disimpan (paket yang sudah lama terhapus tidak menahan penyimpanan), dan showroom lama tanpa periode dianggap memakai durasi harga normal. Jumlah pemakaian dibaca Admin lewat `GET /api/showrooms/plan-usage`.

Harga pembayaran pertama dan perpanjangan (`showrooms.selected_plan_renewal_base_price`, DECIMAL(14,2) NULL, migrasi `scripts/sql/20261218_showroom_plan_renewal_base_price.sql`, sudah dijalankan di prod 2026-12-18). Harga opsi hanya untuk pembayaran pertama showroom yang belum pernah berlangganan; setiap tagihan setelahnya mengikuti Master Harga saat tagihan dibuat:
- harga perpanjangan sebuah opsi (`PlanBillingOptions` `renewal_price`) = harga normal × durasi kalau tidak dicentang "Harga perpanjangan khusus"; kalau dicentang: harga normal × durasi dikurangi `renewal_discount_percent` (`percent`), atau `renewal_nominal_price` (`nominal`). Paket tanpa opsi harga: harga normalnya (paket lama dengan promo pembayaran pertama: harga asli, dikurangi diskon perpanjangan);
- showroom yang belum pernah membayar memilih opsi: `selected_plan_price` = harga opsi, `selected_plan_renewal_price` dan `selected_plan_renewal_base_price` = harga normal × durasi opsi itu. `selected_plan_renewal_price` terisi = pembayaran pertama belum lunas; API mengembalikannya sebagai harga perpanjangan menurut Master Harga sekarang;
- showroom yang sudah pernah membayar memilih opsi (ganti paket atau durasi): `selected_plan_price` langsung = harga perpanjangannya, `selected_plan_renewal_price` NULL;
- setiap tagihan perpanjangan dibaca ulang dari Master Harga (`PromoRenewalPricing`): saat pembayaran dikonfirmasi (siklus berikutnya), saat Master Harga disimpan, dan tepat sebelum showroom mulai membayar. Jadi mengubah harga normal, harga perpanjangan, atau mencabut centangnya berlaku untuk tagihan perpanjangan berikutnya. Tagihan yang sedang diperiksa Admin atau Virtual Account/QRIS yang masih bisa dibayar tidak berubah. Paket atau durasi yang sudah dihapus dari Master Harga: `selected_plan_renewal_base_price`, atau (data lama tanpa kolom itu) `selected_plan_price` apa adanya;
- `selected_plan_renewal_price` dikosongkan setelah pembayaran pertama lunas; `selected_plan_renewal_base_price` tetap sampai showroom mengganti paket atau durasi. Data dari sebelum aturan ini (kolom itu NULL) ikut Master Harga begitu siklusnya pernah dikonfirmasi.

---

## 4.15 `api_versions`

Tujuan:
Menyimpan versi data referensi/API sinkronisasi.

Field:
- `id` bigint unsigned, PK, auto increment
- `resource_name` varchar(100) not null
- `display_name` varchar(100) null
- `version_number` int not null default 1
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on (`resource_name`)

---

## 4.16 `admin_impersonation_sessions`

Tujuan:
Menyimpan sesi act-as-user untuk admin tanpa menghilangkan jejak admin asli.

Field:
- `id` bigint unsigned, PK, auto increment
- `admin_user_id` bigint unsigned, FK -> `users.id`
- `target_user_id` bigint unsigned, FK -> `users.id`
- `selector` char(12) not null unique
- `hashed_validator` longtext not null
- `started_at` datetime not null
- `expires_at` datetime not null
- `last_used_at` datetime null
- `ended_at` datetime null
- `ended_reason` varchar(50) null
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on `selector`
- index on `admin_user_id`
- index on `target_user_id`
- index on `expires_at`

Catatan:
- tabel ini terpisah dari `user_auth_tokens`
- remember-token admin asli tetap dipertahankan
- sesi impersonation hanya aktif bila admin asli masih terautentikasi

---

## 4.17 `affiliate_commission_rules`

Tujuan:
Menyimpan rule komisi affiliate milik seller, baik rule global maupun override per mobil.

Field:
- `id` bigint unsigned, PK, auto increment
- `seller_user_id` bigint unsigned, FK -> `users.id`
- `car_id` bigint unsigned, FK -> `cars.id`, null
- `commission_type` enum(`percent`, `flat`) not null
- `commission_percent` decimal(5,2) not null default 0.00
- `commission_flat` decimal(15,2) not null default 0.00
- `status` enum(`active`, `inactive`) not null default `active`
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on `seller_user_id`
- index on `car_id`
- index on `status`

Catatan:
- `car_id = null` berarti global rule untuk seluruh mobil seller
- `car_id != null` berarti override untuk mobil tertentu
- override per mobil harus menang atas global rule saat rule efektif dihitung

---

## 4.18 `affiliate_settlement_batches`

Tujuan:
Menyimpan batch payout/settlement manual sebagai baseline operasional.

Field:
- `id` bigint unsigned, PK, auto increment
- `settlement_code` varchar(100) unique null
- `affiliate_id` bigint unsigned, FK -> `affiliates.id`
- `affiliate_user_id` bigint unsigned, FK -> `users.id`, null
- `requested_amount` decimal(15,2) not null
- `currency` char(3) not null default `IDR`
- `ledger_count` int not null default 0
- `status` enum(`pending`, `settled`, `cancelled`) not null default `pending`
- `payment_method` varchar(80) null
- `payment_reference` varchar(160) null
- `payment_note` text null
- `proof_file_url` text null
- `period_start` date null
- `period_end` date null
- `requested_by` bigint unsigned, FK -> `users.id`, null
- `approved_by` bigint unsigned, FK -> `users.id`, null
- `paid_by` bigint unsigned, FK -> `users.id`, null
- `cancelled_by` bigint unsigned, FK -> `users.id`, null
- `notes` text null
- `requested_at` datetime not null
- `settled_at` datetime null
- `cancelled_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on `affiliate_id`
- index on `status`
- index on `requested_at`

Catatan:
- batch ini tidak melakukan transfer bank otomatis
- batch hanya menjadi catatan operasional bahwa sekumpulan ledger sedang diproses atau sudah dibayar
- status `settled` wajib punya `proof_file_url` (29 Desember 2026); server menolak `settled` tanpa bukti lewat endpoint mana pun
- `POST /api/admin/affiliate-settlements/{id}/settle` berupa multipart: `proof` wajib (jpeg/png/webp/pdf, maks 5 MB; gambar disimpan sebagai .webp), `payment_reference`, `payment_method`, dan `payment_note` boleh kosong. Berkas disimpan di folder privat `settlements/{id}/` dan dibuka lewat `GET /api/affiliate/settlements/{id}/proof`

---

## 4.19 `affiliate_settlement_items`

Tujuan:
Menghubungkan ledger accrual ke batch settlement tertentu.

Field:
- `id` bigint unsigned, PK, auto increment
- `settlement_batch_id` bigint unsigned, FK -> `affiliate_settlement_batches.id`
- `ledger_id` bigint unsigned, FK -> `affiliate_commission_ledgers.id`
- `amount_snapshot` decimal(15,2) not null
- `created_at` datetime not null

Index:
- index on `settlement_batch_id`
- unique on `ledger_id`

Catatan:
- satu ledger accrual hanya boleh masuk satu batch settlement
- snapshot nominal disimpan agar audit settlement tidak berubah walau ledger utama nanti ikut berkembang

---

## 4.20 `transaction_fulfillment_checklist_items`

Tujuan:
Menyimpan checklist fulfillment pada data historis yang pernah memakai proses serah terima terpisah. Sejak alur pelunasan 2026-12-28, serah terima dicatat di `transactions.delivered_*` dan transaksi tidak memerlukan checklist untuk selesai.

Field:
- `id` bigint unsigned, PK, auto increment
- `transaction_id` bigint unsigned, FK -> `transactions.id`
- `checklist_key` varchar(80) not null
- `label` varchar(200) not null
- `is_required` tinyint(1) not null default 1
- `is_completed` tinyint(1) not null default 0
- `completed_at` datetime null
- `completed_by_user_id` bigint unsigned, FK -> `users.id`, null
- `notes` varchar(500) null
- `sort_order` int not null default 0
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on (`transaction_id`, `checklist_key`)
- index on `transaction_id`
- index on `is_completed`

Catatan:
- item default dibuat oleh service transaksi agar checklist konsisten lintas seller/buyer.
- status `completed` dicapai lewat "Unit sudah diserahkan" (`transactions.delivered_at`), bukan lewat checklist ini.
- settlement tetap mengikuti runbook. Komisi terbit saat transaksi lunas (`paid`), sedangkan `accrued`, `pending`, dan `paid_out` tetap mengatur siklus payout komisi.

## 4.21 `tasks` (operasional task board)

Tujuan:
Menyimpan permintaan pengguna, progres pengerjaan internal, dan konfirmasi akhir pengguna secara terpisah.

Field tambahan/yang relevan:
- `id` bigint unsigned, PK, auto increment
- `task_key` varchar(120) not null unique
- `title` varchar(200) not null
- `description` text null
- `work_status` enum(`pending`, `done`) not null default `pending`; progres implementasi yang ditampilkan sebagai badge
- `status` enum(`open`, `sip`) not null default `open`; konfirmasi pengguna bahwa ia telah memeriksa hasil
- `completed_by_user_id` bigint unsigned, FK -> `users.id`, null; aktor konfirmasi pengguna
- `completed_at` datetime null; waktu konfirmasi pengguna
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Catatan:
- `work_status` tidak boleh mengubah `status`, `completed_by_user_id`, atau `completed_at`
- hanya aksi eksplisit pengguna pada tombol `Beres` yang mengubah `status` menjadi `sip`
- label UI `Sudah Dikerjakan` berasal dari `work_status = 'done'`, bukan dari konfirmasi pengguna

---

## 4.21 `notifications`

Tujuan:
Menyimpan inbox notifikasi per user untuk preload snapshot, popover global, dan halaman daftar notifikasi penuh.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`
- `role` enum(`seller`, `buyer`, `affiliate_admin`, `admin`, `super_admin`, `seller_staff`, `partner`) not null
- `showroom_id` bigint unsigned, FK -> `showrooms.id`, null, on delete set null (sejak 2026-12-18): showroom yang dibahas notifikasi buyer, yaitu showroom transaksinya. Buyer hanya melihat dan menandai dibaca notifikasi showroom sesinya. `NULL` untuk role lain (tidak dibatasi showroom)
- `type` varchar(80) not null
- `title` varchar(160) not null
- `body` varchar(600) not null
- `data_json` longtext null
- `link_url` varchar(300) null
- `icon_key` varchar(60) null
- `priority` enum(`low`, `normal`, `high`) not null default `normal`
- `source_type` varchar(80) null
- `source_id` varchar(120) null
- `actor_user_id` bigint unsigned, FK -> `users.id`, null
- `is_read` tinyint(1) not null default 0
- `read_at` datetime null
- `expires_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on (`user_id`, `role`, `created_at`, `id`)
- index on (`user_id`, `role`, `is_read`)
- index on `type`
- index on (`source_type`, `source_id`)
- index on `actor_user_id`
- unique on (`user_id`, `role`, `type`, `source_type`, `source_id`) for event idempotency
- index on (`user_id`, `role`, `showroom_id`, `created_at`)

Catatan:
- endpoint notifikasi user normal wajib scope ke `user_id` dan `role` dari auth context, bukan dari input client.
- role affiliate mengikuti canon user role yaitu `affiliate_admin`, bukan label UI `affiliate`.
- `data_json` disimpan sebagai longtext JSON agar konsisten dengan payload log existing dan tetap kompatibel dengan environment MySQL/MariaDB yang belum seragam.
- `source_type` dan `source_id` dipakai untuk idempotency event trigger. Event notification wajib mengisi keduanya agar unique index mencegah duplicate pada retry/webhook paralel.

---

## 4.22 `sliders`

Tujuan:
Menyimpan konten banner/slider yang dikelola admin dan ditampilkan pada public catalog hero atau buyer dashboard hero berdasarkan `position_key`, serta Slider Showroom: slider milik satu showroom (`showroom_id` terisi) yang dikelola pemilik showroom itu.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned, FK -> `showrooms.id` (ON DELETE CASCADE), null -- null = slider Carlynk (admin); terisi = Slider Showroom
- `code` varchar(80) not null unique
- `title` varchar(180) not null
- `subtitle` varchar(220) null
- `body_text` text null
- `html_content` text null
- `image_url` text null
- `image_alt` varchar(180) null
- `cta_text` varchar(80) null
- `cta_url` varchar(300) null
- `position_key` varchar(80) not null default `landing_hero`
- `template_key` varchar(80) not null default `elegant_gradient`
- `animation_key` varchar(40) not null default `fade`
- `sort_order` int not null default 0
- `is_active` tinyint(1) not null default 1
- `start_at` datetime null
- `end_at` datetime null
- `created_by` bigint unsigned, FK -> `users.id`, null
- `updated_by` bigint unsigned, FK -> `users.id`, null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null
- `archived_at` datetime null -- diarsipkan (bisa dipulihkan); migrasi `scripts/sql/20261018_slider_archive_lifecycle.sql`

Index:
- unique on `code`
- index on (`position_key`, `is_active`, `sort_order`)
- index on (`showroom_id`, `is_active`, `sort_order`)
- index on `archived_at`
- index on `template_key`
- index on (`start_at`, `end_at`)
- index on `created_by`
- index on `updated_by`

Enum-like values:
- `position_key`: `landing_hero`, `buyer_home`, `public_home`
- `template_key`: `elegant_gradient`, `glassmorphism`, `minimal_product`, `full_image`, `shape_triangle`, `shape_circle`, `shape_slant`, `shape_arch`, `shape_wave` (lima terakhir: desain bentuk slider showroom sejak 2026-12-23; tiga pertama tidak lagi ditawarkan ke pemilik showroom, slider lama tetap tampil)
- `animation_key`: `fade`, `slide`, `zoom`, `rise`, `none`

Catatan:
- `html_content` tidak menerima HTML custom dari admin pada MVP. Tampilan HTML berasal dari template predefined frontend berdasarkan `template_key`.
- Endpoint publik hanya mengembalikan slider aktif, belum soft-deleted, dan lolos jadwal tampil.
- `start_at` dan `end_at` null diperlakukan sebagai open-ended schedule.
- Slider Showroom (`showroom_id` terisi): `position_key` selalu `buyer_home`; `code` dibuat otomatis (`showroom-{id}-{judul}`). Menu admin Slider dan endpoint publik tanpa `showroom` hanya membaca slider Carlynk (`showroom_id IS NULL`).
- Endpoint pemilik (hanya pemilik showroom, bukan staf): `GET|POST /api/showrooms/{showroom_id}/mine/sliders`, `PUT|DELETE /api/showrooms/{showroom_id}/mine/sliders/{slider_id}` (DELETE = arsipkan), `POST .../{slider_id}/toggle`, `POST .../{slider_id}/restore`, `POST .../reorder` (`items[]`: `id`, `sort_order`), `POST .../upload-image` (field `image`). Daftar dan urutan juga mengembalikan `limit` (`max`, `used`, `free`, `addon_quantity`, `remaining`). Batas slider = 1 gratis + `quantity` Add-on Slider aktif (`showroom_addons.addon_type = slider`); yang dihitung slider belum diarsipkan (tayang maupun nonaktif). Tambah dan pulihkan ditolak bila batasnya terpakai (`errors.slider`).
- Endpoint publik `GET /api/sliders?position=buyer_home&showroom={slug}`: slider showroom itu yang aktif, belum diarsipkan, dan lolos jadwal, urut `sort_order` lalu id terbaru; kosong bila showroom tidak aktif atau pemiliknya belum disetujui. Beranda pembeli memakai paling banyak 5 slider ini; bila kosong, slider Carlynk seperti biasa.

---

## 4.23 `affiliate_settlement_histories`

Tujuan:
Mencatat history status batch settlement affiliate untuk audit finance baseline.

Field:
- `id` bigint unsigned, PK, auto increment
- `settlement_id` bigint unsigned, FK -> `affiliate_settlement_batches.id`
- `from_status` varchar(30) null
- `to_status` varchar(30) not null
- `note` text null
- `actor_user_id` bigint unsigned, FK -> `users.id`, null
- `created_at` datetime not null

Index:
- index on `settlement_id`
- index on `actor_user_id`

Catatan:
- history dibuat saat create settlement, settle, dan cancel.
- settlement `cancelled` mengembalikan ledger ke `accrued`, bukan `voided`.

---

## 4.24 `user_oauth_identities`

Tujuan:
Menyimpan identity OAuth eksternal tanpa menambah kolom provider ke tabel `users`.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`
- `provider` varchar(50) not null
- `provider_user_id` varchar(191) not null
- `provider_email` varchar(100) not null
- `provider_name` varchar(200) null
- `avatar_url` text null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- unique on (`provider`, `provider_user_id`)
- unique on (`user_id`, `provider`)
- index on `user_id`
- index on (`provider`, `provider_email`)

Catatan:
- provider awal: `google`.
- satu akun Google hanya boleh terhubung ke satu user/role.
- role tetap berasal dari `users.role`, bukan dari provider atau input frontend.

---

## 4.25 `car_favorites`

Tujuan:
Menyimpan mobil yang difavoritkan buyer. Menjadi sumber data grid favorit pada home buyer.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`
- `car_id` bigint unsigned, FK -> `cars.id`
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- unique on (`user_id`, `car_id`)
- index on (`user_id`, `deleted_at`)
- index on `car_id`

Catatan:
- hanya role `buyer` yang boleh menulis ke tabel ini.
- un-favorit memakai soft delete `deleted_at`, bukan hapus baris, agar unique key tetap menahan duplikat saat mobil yang sama difavoritkan ulang.
- favorit ulang mengosongkan kembali `deleted_at` pada baris yang sama.
- endpoint favorit wajib scope ke `user_id` dari auth context, bukan dari input client.
- sejak 2026-12-18 favorit juga dibatasi ke showroom sesi buyer (`user_auth_tokens.showroom_id`) lewat `cars.showroom_id`: daftar hanya memuat mobil showroom itu, dan menambah atau menghapus favorit mobil showroom lain ditolak. Tabel ini tidak menyimpan showroom sendiri.

---

## 4.26 `tasks`

Tujuan:
Menyimpan daftar tugas atau permintaan kerja yang dapat ditandai selesai oleh admin.

Field:
- `id` bigint unsigned, PK, auto increment
- `task_key` varchar(120) not null unique
- `title` varchar(200) not null
- `description` text null
- `status` enum(`open`, `sip`) not null default `open`
- `requested_by_user_id` bigint unsigned, FK -> `users.id`, null
- `completed_by_user_id` bigint unsigned, FK -> `users.id`, null
- `completed_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- unique on `task_key`
- index on (`status`, `created_at`, `id`)
- index on `requested_by_user_id`
- index on `completed_by_user_id`

Catatan:
- status `open` berarti tugas belum ditandai selesai; status `sip` berarti tombol `Beres` sudah diklik.
- tugas tidak dihapus dari histori; bila perlu disembunyikan gunakan `deleted_at`.
- endpoint tugas hanya boleh diakses role `admin` dan `super_admin`.

---

## 4.27 `email_logs`

Tujuan:
Mencatat setiap email yang dikirim sistem lewat SMTP beserta hasilnya, supaya kegagalan kirim bisa dipantau dan dikirim ulang tanpa menggagalkan alur bisnis pemicunya.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`, null, ON DELETE SET NULL
- `recipient_email` varchar(100) not null
- `template_key` varchar(80) not null
- `subject` varchar(200) not null
- `status` enum(`pending`, `sent`, `failed`) not null default `pending`
- `attempt_count` smallint unsigned not null default 0
- `error_message` varchar(500) null
- `source_type` varchar(80) null
- `source_id` varchar(120) null
- `last_attempt_at` datetime null
- `sent_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on (`status`, `created_at`, `id`)
- index on `user_id`
- index on `template_key`
- index on (`source_type`, `source_id`)

Catatan:
- baris dibuat `pending` sebelum dikirim, lalu menjadi `sent` (mengisi `sent_at`) atau `failed` (mengisi `error_message`). `attempt_count` dan `last_attempt_at` bertambah pada setiap percobaan.
- isi email (body) tidak disimpan; cukup `template_key` + `subject` + sumber pemicu.
- `template_key` yang dipakai:
  - `showroom_registration_received` (pemilik showroom; `source_type` = `user_registration`, `source_id` = `users.id`). Untuk pendaftaran mandiri dikirim setelah email dikonfirmasi; untuk akun buatan super admin dikirim saat akun dibuat;
  - `showroom_email_verification_code` (kode konfirmasi email pendaftaran showroom; `source_type` = `email_verification_code`, `source_id` = `email_verification_codes.id`). Kodenya hanya ada di isi email, tidak di `subject`.
  - `password_reset_code` (kode lupa password pemilik showroom; `source_type` = `password_reset_code`, `source_id` = `password_reset_codes.id`). Kodenya hanya ada di isi email, tidak di `subject`.
  - `registration_email_code` (kode dari tombol "Verifikasi" email di formulir Daftar Showroom, sebelum akun ada; `user_id` null, `source_type` = `registration_email_code`, `source_id` = `registration_email_codes.id`). Kodenya hanya ada di isi email, tidak di `subject`, dan isinya tidak memuat teks apa pun dari formulir.
- jika SMTP belum dikonfigurasi (`MAIL_HOST` / `MAIL_FROM_ADDRESS` kosong), percobaan tetap dicatat sebagai `failed` dengan alasannya.
- kegagalan kirim maupun kegagalan menulis log tidak boleh menggagalkan alur bisnis pemicu; kegagalan menulis log jatuh ke `error_log`.
- patch: `scripts/sql/20261207_email_logs.sql`.

---

## 4.28 `email_verification_codes`

Tujuan:
Menyimpan kode 6 angka yang dikirim untuk mengonfirmasi email pendaftaran showroom mandiri (lihat `users.email_verified_at`).

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`, not null, ON DELETE CASCADE
- `email` varchar(100) not null — alamat tujuan kode ini dikirim
- `code_hash` char(64) not null — SHA-256 dari kode yang digabung dengan id akunnya; kode mentah tidak disimpan
- `attempt_count` smallint unsigned not null default 0
- `expires_at` datetime not null
- `consumed_at` datetime null — kode cocok dan sudah dipakai
- `revoked_at` datetime null — dicabut karena kode baru dikirim
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- index on (`user_id`, `created_at`)
- index on `expires_at`

Catatan:
- satu baris per kode yang dikirim. Kode baru mencabut semua kode yang masih terbuka milik akun yang sama.
- kode berlaku 30 menit (tidak pernah melewati batas pendaftaran 24 jam), boleh dicoba 5 kali, dan percobaan dipesan dengan satu UPDATE sebelum kode dibandingkan supaya permintaan bersamaan tidak melewati batasnya.
- kirim ulang paling cepat 60 detik sekali, dan paling banyak 10 kode per pendaftaran.
- endpoint: `POST /api/auth/email-verification/confirm` (email, password, code; berhasil = sesi login), `/resend` (email, password), `/change-email` (email, password, new_email). Ketiganya memakai batas percobaan password yang sama dengan login.
- tidak memakai `deleted_at`: baris ikut terhapus bersama akunnya.
- patch: `scripts/sql/20261215_email_verification.sql`.

---

## 4.29 `customer_contacts`

Tujuan:
Menyimpan nama dan nomor WhatsApp yang diisi pengunjung di popup "Chat dengan Showroom" (tombol Pesan di menu bawah katalog). Di UI disebut **Data Pelanggan** dan hanya terlihat oleh pemilik showroom.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned, FK -> `showrooms.id`, not null, ON DELETE CASCADE — showroom yang katalognya dibuka
- `affiliate_id` bigint unsigned, FK -> `affiliates.id`, null, ON DELETE SET NULL — marketing yang membawa pembeli; null = chat langsung ke nomor showroom. Terisi walau `whatsapp_target` nomor showroom bila pemilik menyalakan `showrooms.is_affiliate_chat_to_showroom`, dan chat ulang langsung ke nomor showroom tidak menghapusnya
- `customer_name` varchar(100) not null — nama terakhir yang diisi
- `customer_phone` varchar(20) not null — nomor WhatsApp pelanggan, angka saja dalam format 62... (0812... dan +62 812... dianggap sama)
- `whatsapp_target` varchar(20) not null — nomor WhatsApp tujuan chat (nomor marketing atau showroom), format 62..., ditentukan server
- `contact_count` int unsigned not null default 1 — berapa kali nomor ini chat ke tujuan yang sama
- `last_contacted_at` datetime not null
- `ip_address` varchar(50) null — alamat pengirim saat baris dibuat, hanya untuk membatasi spam; tidak dikirim ke showroom
- `created_at` datetime not null — chat pertama
- `updated_at` datetime null

Index:
- unique on (`showroom_id`, `customer_phone`, `whatsapp_target`)
- index on (`showroom_id`, `last_contacted_at`)
- index on `affiliate_id`
- index on (`ip_address`, `created_at`)

Catatan:
- satu baris per nomor pelanggan per nomor tujuan di satu showroom (keputusan pemilik produk 2026-12-15): chat lagi ke tujuan yang sama hanya memperbarui nama, waktu terakhir, dan jumlah chat; chat lewat marketing lain menjadi baris baru.
- `affiliate_id` hanya terisi bila marketing aktif, menjual untuk pemilik showroom yang sama, dan punya nomor sendiri. Tanpa itu chat masuk ke nomor showroom dan dicatat sebagai chat ke showroom.
- paling banyak 20 baris baru per alamat IP per showroom dalam satu jam (HTTP 429); chat ulang ke baris yang sudah ada tidak dibatasi.
- popup selalu muncul dan sudah terisi nama dan nomor terakhir yang diisi di browser itu (tetap bisa diubah); setiap chat yang dibuka dicatat.
- endpoint: `POST /api/customer-contacts` (publik: customer_name, customer_phone, showroom_slug, referral_code opsional) dan `GET /api/showrooms/{showroom_id}/mine/customer-contacts` (pemilik showroom; staf ditolak). Daftar dikirim utuh, maksimal 2000 baris terbaru, pagination di frontend.
- halaman Pelanggan akun Marketing (sejak 2026-12-29, tugas 093): `GET /api/affiliate/me/customer-contacts` (role `affiliate_admin` saja) mengirim baris dengan `affiliate_id` milik Marketing itu, di semua cabang pemiliknya, maksimal 2000 terbaru. Tanpa `whatsapp_target`, `ip_address`, dan data Marketing lain; membawa `showroom_id`/`showroom_name`. Nomor mengikuti saklar "Alihkan chat ke Showroom" di showroom utama pemilik (keputusan pemilik produk 2026-12-29): saat saklar mati ("Chat ke WA masing-masing marketing"), baris yang `whatsapp_target`-nya bukan nomor showroom itu (`showrooms.phone_number`) atau nomor pemilik membawa `customer_phone` utuh dan `is_chat_target = true`, juga chat lama ke nomor lama Marketing; saat saklar menyala (dan showroom punya nomor) atau chatnya masuk ke nomor showroom, baris membawa `customer_phone = null` dan `is_chat_target = false`: nomornya tidak dikirim sama sekali, juga tidak versi samaran (samaran `customer_phone_masked` dihapus 2026-12-29). Halaman Pelanggan menampilkan baris itu tanpa nomor, dengan catatan "Chat akan dikelola oleh Admin Showroom, Anda tetap mendapatkan komisi penuh saat transaksi berhasil."
- tidak memakai `deleted_at`: baris ikut terhapus bersama showroom-nya.
- patch: `scripts/sql/20261215_customer_contacts.sql`; menu sidebar `seller.customers`: `scripts/sql/20261215_customer_contacts_sidebar_menu.sql`.

---

## 4.30 `password_reset_codes`

Tujuan:
Menyimpan kode 6 angka yang dikirim ke email pemilik showroom (`users.role` = `seller`) yang lupa password. Kode itu ditukar dengan password baru.

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned, FK -> `users.id`, not null, ON DELETE CASCADE
- `email` varchar(100) not null — alamat akun saat kode dikirim (kode selalu dikirim ke email yang tersimpan di akun, bukan ke teks yang diketik)
- `code_hash` char(64) not null — SHA-256 dari kode yang digabung dengan id akunnya (awalan berbeda dari `email_verification_codes`); kode mentah tidak disimpan
- `attempt_count` smallint unsigned not null default 0
- `expires_at` datetime not null
- `consumed_at` datetime null — kode cocok dan password baru sudah tersimpan
- `revoked_at` datetime null — dicabut karena kode baru dikirim
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- index on (`user_id`, `created_at`)
- index on `expires_at`

Catatan:
- hanya role `seller`. Buyer masuk dengan Google, password marketing (`affiliate_admin`) dan staf (`seller_staff`) diatur pemilik showroom, dan akun `admin` / `super_admin` sengaja tidak diberi jalan ini.
- tabel terpisah dari `email_verification_codes`, supaya kode lupa password tidak terbaca sebagai kode konfirmasi pendaftaran.
- satu baris per kode yang dikirim. Kode baru mencabut semua kode yang masih terbuka milik akun yang sama.
- kode berlaku 30 menit, boleh dicoba 5 kali, dan percobaan dipesan dengan satu UPDATE sebelum kode dibandingkan supaya permintaan bersamaan tidak melewati batasnya.
- kirim ulang paling cepat 60 detik sekali, dan paling banyak 5 kode per akun dalam 24 jam. Keduanya diterapkan diam-diam (tanpa pesan berbeda), dan kode terakhir tetap berlaku.
- tidak membocorkan email mana yang terdaftar: meminta kode selalu dijawab sama, email dikirim setelah respons selesai, dan semua kode yang ditolak mendapat pesan yang sama.
- kode benar: `users.password_hash` diganti (`password_hash(..., PASSWORD_DEFAULT)`), kode ditandai `consumed_at`, semua baris `user_auth_tokens` akun itu dicabut, dan jeda login akun itu dihapus. Tidak ada login otomatis, dan `users.email_verified_at` tidak diubah.
- endpoint: `POST /api/auth/password-reset/request` (email) dan `POST /api/auth/password-reset/confirm` (email, code, new_password, new_password_confirmation). Keduanya publik dan dibatasi per alamat IP (`REMOTE_ADDR`).
- tidak memakai `deleted_at`: baris ikut terhapus bersama akunnya.
- patch: `scripts/sql/20261216_password_reset_codes.sql`.

---

## 4.31 `registration_email_codes`

Tujuan:
Menyimpan kode 6 angka dari tombol "Verifikasi" di kolom Email formulir Daftar Showroom (keputusan pemilik produk 2026-12-17). Email diverifikasi sebelum akunnya dibuat; kode yang cocok menerbitkan token yang dibawa `POST /api/auth/register`.

Field:
- `id` bigint unsigned, PK, auto increment
- `email` varchar(100) not null — alamat tujuan, huruf kecil (belum ada akun, jadi baris dikenali dari email)
- `code_hash` char(64) not null — SHA-256 dari kode yang digabung dengan emailnya; kode mentah tidak disimpan
- `attempt_count` smallint unsigned not null default 0
- `expires_at` datetime not null — batas kode (30 menit)
- `verified_at` datetime null — kode cocok dan token terbit
- `token_hash` char(64) null, unique — SHA-256 dari token verifikasi (acak 256-bit); token mentah hanya dikirim sekali ke halaman
- `token_expires_at` datetime null — batas token (1 jam)
- `used_at` datetime null — token sudah dipakai untuk satu pendaftaran
- `revoked_at` datetime null — dicabut karena kode baru dikirim sebelum kode ini cocok
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on `token_hash`
- index on (`email`, `created_at`)
- index on `created_at`

Catatan:
- kode hanya dikirim untuk email yang bisa dipakai mendaftar (jawaban yang sama dengan `POST /api/auth/register/email-availability`).
- kode berlaku 30 menit, boleh dicoba 5 kali (percobaan dipesan dengan satu UPDATE sebelum kode dibandingkan), kirim ulang paling cepat 60 detik, dan satu email paling banyak menerima 5 kode dalam 24 jam. Kode baru mencabut kode yang belum cocok untuk email yang sama.
- token hanya berlaku untuk email yang sama, 1 jam, dan sekali pakai. Pemakaiannya (`used_at`) terjadi di dalam transaksi pendaftaran, jadi pendaftaran yang gagal tidak menghabiskan token. Pendaftaran dengan token: `users.email_verified_at` terisi, tidak ada baris `email_verification_codes`, dan pendaftar langsung mendapat sesi.
- pendaftaran tanpa token tetap memakai alur `email_verification_codes` (kode dikirim setelah mendaftar), jadi tidak ada jalan mendaftar tanpa membuktikan email.
- endpoint: `POST /api/auth/register/email-verification/send` (email) dan `POST /api/auth/register/email-verification/confirm` (email, code; berhasil = `verification_token`). Keduanya publik dan dibatasi per alamat IP (`REMOTE_ADDR`): 10 permintaan kode dan 20 percobaan kode per 15 menit.
- baris yang lebih tua dari 30 hari dihapus setiap kali kode baru dibuat, supaya email orang yang tidak jadi mendaftar tidak tersimpan lama. Tidak memakai `deleted_at`.
- patch: `scripts/sql/20261217_registration_email_codes.sql`.

## 4.32 `showroom_addons`

Tujuan:
Add-on paket milik showroom (keputusan pemilik produk 2026-12-17, `docs/TUGAS_ADDON_MASTER_HARGA.md`): **Add-on Listing** menambah batas listing mobil, **Add-on Marketing** menambah batas marketing aktif. Paling banyak satu baris per showroom per jenis; baris yang sudah berhenti dipakai lagi saat jenis yang sama dibeli lagi.

Pilihan add-on (jumlah 1–20 dan harga per bulan) diatur Admin di Master Harga, disimpan di `master_data` kunci `pricing.addons` (`{schema: "admin.master.pricing_addons.v1", type: "pricing_addons", addons: [{id, type: listing|marketing|slider, quantity, monthly_price, status: active|inactive}]}`). Paket yang boleh membeli ditandai di `pricing.plans` dengan `allows_listing_addon` dan `allows_marketing_addon`. **Add-on Slider** (`slider`, sejak 2026-12-23) menambah batas Slider Showroom (1 slider gratis per showroom) dan boleh dibeli semua paket, tanpa centang.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned not null, FK ke `showrooms.id` (cascade)
- `addon_type` varchar(20) not null — `listing` | `marketing` | `slider`
- `addon_option_id` varchar(64) not null — id pilihan di `pricing.addons`
- `quantity` smallint unsigned not null — tambahan batas (1–20)
- `monthly_price` decimal(14,2) not null — harga per bulan yang dibayar untuk masa sekarang
- `status` varchar(20) not null default `active` — `active` | `stopped`
- `period_ends_at` datetime null — akhir masa yang sudah dibayar (sama dengan `showrooms.subscription_next_due_at` saat dibayar)
- `renewal_action` varchar(20) not null default `keep` — rencana perpanjangan berikutnya: `keep` | `change` (turun) | `stop`
- `renewal_option_id` varchar(64) null — pilihan yang lebih kecil untuk `change`
- `billed_option_id`, `billed_quantity`, `billed_monthly_price`, `billed_months`, `billed_amount`, `billed_at` null — baris add-on yang dibekukan di tagihan paket yang sedang dibayar
- `started_at` datetime not null
- `stopped_at` datetime null
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on (`showroom_id`, `addon_type`)
- index on `status`

Catatan:
- batas slider = 1 (gratis, semua paket) + `quantity` Add-on Slider aktif, per showroom; Add-on Slider bisa dibeli semua paket.
- batas yang berlaku = batas paket + `quantity` add-on aktif. Paket tanpa batas (`selected_plan_listing_limit` / `selected_plan_marketing_limit` NULL) tidak terpengaruh add-on dan tidak bisa membelinya. Add-on marketing dihitung dari showroom utama akun, sama seperti batas marketing paket.
- tagihan perpanjangan paket (dan tagihan pertama setelah ganti paket) ikut menagih setiap add-on aktif yang tidak dijadwalkan berhenti: harga terbaru di Master Harga × (bulan durasi paket − sisa bulan penuh `period_ends_at`). Saat bukti transfer paket diunggah atau Virtual Account/QRIS paket dibuat, baris itu dibekukan ke kolom `billed_*`; saat tagihan lunas, baris `billed_*` menjadi add-on aktif sampai `subscription_next_due_at` yang baru dan add-on aktif lain berhenti (dihapus Admin, dinonaktifkan, tidak dibolehkan paket, atau dijadwalkan berhenti).
- total tagihan paket = `showrooms.selected_plan_price` + jumlah `billed_amount`. Riwayatnya dicatat di `showroom_subscription_payments.addons_amount` dan `addons_data` (JSON baris add-on).
- tidak memakai `deleted_at`: add-on yang berhenti tetap tercatat dengan `status = stopped`.
- patch: `scripts/sql/20261218_showroom_addons.sql`.

## 4.33 `showroom_addon_payments`

Tujuan:
Pembayaran add-on di tengah masa paket (beli baru atau naik ke pilihan yang lebih besar), termasuk yang ditolak atau dibatalkan, sebagai riwayat. Beli baru = harga per bulan × sisa bulan penuh paket (dibulatkan ke bawah, paling sedikit 1); naik = selisih harga per bulan × sisa bulan.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned not null, FK ke `showrooms.id` (cascade)
- `addon_type` varchar(20) not null — `listing` | `marketing` | `slider`
- `addon_option_id` varchar(64) not null
- `quantity` smallint unsigned not null
- `monthly_price` decimal(14,2) not null
- `previous_quantity`, `previous_monthly_price` null — terisi untuk naik
- `months` smallint unsigned not null — bulan yang dibayar
- `amount` decimal(14,2) not null — dihitung server
- `period_ends_at` datetime not null — akhir masa yang dibayar
- `payment_method` varchar(20) not null — `manual` | `midtrans` | `free` (pilihan Rp 0)
- `status` varchar(30) not null — `pending_payment` (VA/QRIS belum dibayar) | `pending_verification` (bukti menunggu Admin) | `paid` | `rejected` | `cancelled` (diganti VA/QRIS baru) | `expired`
- `proof_path`, `proof_note`, `proof_submitted_at` null — transfer manual
- `midtrans_order_id` varchar(100) null, unique — diawali `SUBSCR-ADDON-`, jadi callback Midtrans masuk ke jalur tagihan paket lalu diteruskan ke add-on
- `midtrans_transaction_id`, `midtrans_payment_data` (JSON, termasuk `amount`), `midtrans_expires_at`, `midtrans_paid_at` null
- `decided_at` datetime null
- `decided_by` bigint unsigned null, FK ke `users.id` (set null) — NULL untuk pembayaran otomatis Midtrans
- `rejected_reason` varchar(255) null
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on `midtrans_order_id`
- index on (`showroom_id`, `created_at`)
- index on `status`

Catatan:
- add-on hanya bisa dibeli saat paket lunas dan belum jatuh tempo. Selama ada pembayaran add-on yang berjalan, paket tidak bisa diganti.
- satu pembayaran yang berjalan per showroom. VA/QRIS baru membatalkan VA/QRIS add-on yang belum dibayar; bukti transfer ditolak selama VA/QRIS masih bisa dibayar, dan sebaliknya.
- perubahan status memakai satu UPDATE bersyarat status lama, jadi konfirmasi Admin dan callback Midtrans yang bersamaan tidak sama-sama berhasil. Callback lunas juga diterima untuk `expired`/`cancelled` (uangnya sudah masuk) tetapi tidak menurunkan add-on yang sudah lebih besar.
- notifikasi: `addon_proof_submitted` (ke Admin), `addon_payment_confirmed` dan `addon_payment_rejected` (ke pemilik), `source_type = showroom_addon_payment`.
- email arahan pembayaran ke pemilik saat akan membayar (paket dan add-on): nomor VA (`subscription_va_created`, `addon_va_created`), gambar kode QRIS (`subscription_qris_created`, `addon_qris_created`), dan rekening tujuan + total saat transfer manual dipilih (`subscription_manual_instructions`, `addon_manual_instructions`; lewat `POST /api/showrooms/me/subscription/manual/instructions`, `POST /api/showrooms/{id}/mine/subscription/manual/instructions`, dan endpoint add-on di atas). Satu kali per tagihan lewat `email_logs` (template_key + source_id).
- batas turun (add-on turun/berhenti saat perpanjangan, atau ganti ke paket dengan batas lebih kecil): saat tagihan paket lunas, kelebihan mobil showroom diarsipkan (`listing_status = archived`; draf dulu, lalu `sold`/`view_sold`, lalu yang tayang; terbaru dulu; mobil `reserved` atau dengan transaksi `pending_payment`/`refund_requested`/`refund_review_required` tidak ikut) kelebihan marketing aktif dinonaktifkan (`affiliates.status = inactive`, akun `suspended`; terbaru dulu), dan kelebihan slider showroom diarsipkan (`sliders.archived_at`; yang nonaktif dulu, lalu dari urutan paling bawah: `sort_order` terbesar, lalu id terlama). Mobil arsip yang dimunculkan lagi ikut dihitung ke batas. Notifikasi ke pemilik: `subscription_limit_reduced`. Tanpa kolom baru.
- endpoint pemilik: `GET /api/showrooms/me/addons`, `POST /api/showrooms/me/addons/payments/proof` (addon_option_id, proof, note), `POST /api/showrooms/me/addons/payments/midtrans/charge` (addon_option_id, bank: bca|bni|bri|mandiri|qris), `POST /api/showrooms/me/addons/payments/manual/instructions` (addon_option_id; kirim arahan transfer manual ke email, tanpa membuat pembayaran), `PATCH /api/showrooms/me/addons/{type}/renewal` (action keep|change|stop, addon_option_id). Endpoint Admin: `GET /api/showrooms/addon-payments/pending`, `POST /api/showrooms/addon-payments/{payment_id}/confirm`, `POST /api/showrooms/addon-payments/{payment_id}/reject` (reason). Bukti: `GET /api/showrooms/addon-payments/{payment_id}/proof` (pemilik atau Admin).
- patch: `scripts/sql/20261218_showroom_addons.sql`.

---

## 4.34 `partners`

Tujuan:
Data diri dan rekening Mitra Carlynk: orang luar yang menjual langganan Carlynk ke pemilik showroom dan mendapat komisi dari pembayaran pertama showroom bawaannya (`docs/RANCANGAN_MITRA_CARLYNK.md`). Bukan Marketing showroom (`affiliates`).

Field:
- `id` bigint unsigned, PK, auto increment
- `user_id` bigint unsigned not null, unique, FK ke `users.id` (cascade) — akun ber-`role = 'partner'`
- `referral_code` varchar(30) not null, unique — kode di link `carlynk.id/?sub={kode}`; dipilih Mitra, 3-30 karakter huruf kecil/angka/tanda hubung, diawali dan diakhiri huruf atau angka, tidak berubah. Unik juga terhadap Mitra yang sudah dihapus
- `full_name` varchar(200) not null
- `phone_number` varchar(25) not null — nomor WhatsApp, angka saja, awalan 0 disimpan sebagai 62
- `city_name` varchar(100) not null — dari Master Lokasi
- `promo_greeting` varchar(80) null — Tools Mitra: sapaan singkat Mitra di gambar promosi dan kotak "Direkomendasikan oleh" di carlynk.id; satu baris, paling banyak 80 huruf, tanpa alamat situs; `NULL` = tanpa sapaan (sejak 2026-12-24)
- `is_phone_public` tinyint(1) not null default 1 — Tools Mitra: 1 = nomor WhatsApp tampil di gambar promosi dan kotak carlynk.id, 0 = disembunyikan (sejak 2026-12-24)
- `bank_type` varchar(100) null — slug bank aktif dari Master Bank (`payments.banks`), sama seperti `showrooms.bank_type`
- `bank_account_number` varchar(50) null — angka saja, 5-20 angka
- `bank_account_name` varchar(225) null
- rekening (3 kolom di atas) null semua = belum diisi: Daftar Mitra tidak memintanya sejak 2026-12-23, diisi nanti di Profil Mitra (lengkap ketiganya, dan yang sudah tersimpan tidak bisa dikosongkan lagi). Komisi Mitra tanpa rekening tetap tercatat tetapi belum bisa ditransfer (`scripts/sql/20261223_partner_bank_optional.sql`)
- `status` enum(`active`, `inactive`) not null default `active` — `inactive` = dinonaktifkan admin: link tidak lagi mencatat showroom baru, komisi yang sudah tercatat tetap dibayar, Mitra tetap bisa masuk
- `total_clicks` int unsigned not null default 0
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- unique on `user_id`
- unique on `referral_code`
- index on `status`
- index on `deleted_at`

Catatan:
- akun Mitra dibuat sendiri tanpa persetujuan admin: login Google di host Mitra (`ROLE_HOST_MITRA`, mis. mitra.carlynk.id), lalu formulir data diri. Email Google baru belum dibuatkan akun; data Google-nya dibawa cookie bertanda tangan `partner_signup` (host-only, 60 menit) ke formulir, dan `users` + `user_oauth_identities` + `partners` dibuat dalam satu transaksi saat formulir dikirim (`users.account_status = 'active'`, `is_approved = 1`). Jadi setiap user ber-role `partner` punya tepat satu baris `partners`.
- satu email hanya untuk satu akun: email Google yang sudah dipakai peran lain ditolak (`google_reason = partner_email_taken`). Pemilik showroom atau marketing yang ingin menjadi Mitra memakai email lain.
- endpoint: `GET /api/auth/google/partner-signup` (email dan nama dari cookie pendaftaran, atau `null`), `POST /api/auth/google/partner-signup` (full_name, phone_number, city_name, referral_code; tanpa rekening, isian bank yang terkirim diabaikan; membuat akun lalu memasang cookie sesi), `GET /api/partner/me` (data Mitra yang login; rekening null dan `has_bank_account` false bila belum diisi), `PATCH /api/partner/me` (halaman Profil: full_name, phone_number, city_name, bank_type, bank_account_number, bank_account_name; rekening boleh kosong ketiganya selama belum pernah diisi; `referral_code` tidak bisa diubah; bank tersimpan yang sudah nonaktif di Master Bank tetap diterima), `GET /api/partner/me/summary` (klik, showroom mendaftar, showroom sudah bayar, jumlah komisi, perkiraan pencairan Senin berikutnya), `GET /api/partner/me/stats` (grafik Beranda: `daily[]` 30 hari sampai hari ini `{date, clicks, registered, paid}` dari `partner_click_logs.clicked_at`, tanggal daftar showroom, dan tanggal lunas bayar pertama; `monthly[]` 6 bulan sampai bulan ini `{month, accrued, paid_out, count}` menurut bulan `accrued_at` dan status sekarang; `recent_showrooms[]` dan `recent_commissions[]` 3 terbaru, bentuknya sama dengan dua endpoint di bawah), `GET /api/partner/me/showrooms` (showroom bawaan: nama, kota, tanggal daftar, status bayar, komisi; tanpa kontak pemilik), `GET /api/partner/me/commissions` (jumlah komisi, perkiraan pencairan, dan baris `partner_commission_ledgers`). Daftar showroom dan komisi paling banyak 500 baris terbaru.
- Tools Mitra (sejak 2026-12-24, `docs/RANCANGAN_MITRA_CARLYNK.md` bagian 11): `GET /api/partner/me` juga menjawab `promo_greeting` dan `is_phone_public`; `PATCH /api/partner/me/promo` (`promo_greeting`, `is_phone_public`; isian yang tidak dikirim tidak berubah); `GET /api/partner/me/commission-rates` (paket aktif berurutan seperti kartu harga carlynk.id, setiap pilihan harga aktif dengan `price` = harga pembayaran pertama dan `commission_amount` dihitung seperti saat komisi dicatat, `null` bila tanpa aturan); publik `GET /api/partner/promo/{referral_code}` (hanya Mitra `active`: `full_name`, `city_name`, `promo_greeting`, dan `whatsapp_number` hanya bila `is_phone_public = 1`; tanpa email, rekening, dan angka; dibatasi 60 per 10 menit per alamat IP; kode lain dijawab 404).
- notifikasi Mitra (`notifications.role = 'partner'`): `partner_showroom_registered` saat showroom baru mendaftar lewat link Mitra (`source_type = 'partner_showroom'`, `source_id` = id showroom, ikon `showroom`), `partner_commission_accrued` (lihat 4.37), dan `partner_payout_transferred` (lihat 4.38).
- patch: `scripts/sql/20261222_partner_accounts.sql` (juga menambah `partner` ke `users.role` dan `notifications.role`), `scripts/sql/20261224_partner_promo_settings.sql` (`promo_greeting`, `is_phone_public`).

---

## 4.35 `partner_click_logs`

Tujuan:
Mencatat setiap pembukaan link Mitra Carlynk (`carlynk.id/?sub={kode}`). Pola yang sama dengan `affiliate_click_logs` milik Marketing.

Field:
- `id` bigint unsigned, PK, auto increment
- `partner_id` bigint unsigned not null, FK -> `partners.id` (cascade)
- `clicked_at` datetime not null
- `ip_address` varchar(50) null -- REMOTE_ADDR pengirim
- `user_agent` varchar(255) null -- dipotong 255 karakter
- `landing_url` text null -- alamat halaman yang dibuka, maksimal 2000 karakter
- `created_at` datetime not null

Index:
- index on `partner_id`
- index on `clicked_at`

Catatan:
- endpoint publik `POST /api/partner/clicks` (`referral_code`, `landing_url`), dibatasi 30 per 10 menit per alamat IP. Setiap baris baru juga menambah `partners.total_clicks` dalam transaksi yang sama.
- hanya kode milik Mitra `active` yang dicatat; kode lain dijawab 404 dan browser tidak menyimpannya, jadi link Mitra yang dibuka sebelumnya tetap berlaku.
- browser menyimpan kode terakhir di `localStorage` (`carlynk:partner-referral`) tanpa batas waktu, dan tidak mengirim ulang kode yang sama dalam 5 menit (`sessionStorage`).
- patch: `scripts/sql/20261222_partner_referrals.sql`.

---

## 4.36 `partner_commission_rules`

Tujuan:
Besar komisi Mitra Carlynk untuk setiap pilihan harga sebuah paket Master Harga. Diisi admin di halaman Master Harga, bagian "Komisi Mitra Carlynk" pada formulir paket.

Field:
- `id` bigint unsigned, PK, auto increment
- `plan_id` varchar(100) not null -- `pricing.plans[].id` (mis. `plan_pro`); tidak berubah walau nama paket diganti
- `billing_months` smallint unsigned not null -- jumlah bulan pilihan harga (`BillingCycle::months()`: `/bulan` = 1, `/6 bulan` = 6, `/tahun` = 12)
- `commission_type` enum(`percent`, `flat`) not null -- `percent` = persen dari harga paket yang dibayar, `flat` = rupiah tetap
- `commission_value` decimal(14,2) not null -- `percent`: lebih dari 0 sampai 100, paling banyak 2 desimal; `flat`: rupiah bulat lebih dari 0 sampai 1.000.000.000
- `updated_by` bigint unsigned, FK -> `users.id`, null, on delete set null -- admin yang terakhir menyimpan
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on (`plan_id`, `billing_months`)

Catatan:
- disimpan di luar master `pricing.plans`, karena `GET /api/master-data/pricing.plans` terbuka untuk publik.
- pilihan harga tanpa baris di sini tidak memberi komisi. Jenis atau nilai yang dikosongkan menghapus barisnya.
- mengubah komisi hanya berlaku untuk pembayaran sesudahnya; komisi yang sudah tercatat memakai salinan di `partner_commission_ledgers`.
- `billing_months` harus milik salah satu pilihan harga paket itu, termasuk yang nonaktif (`PlanBillingOptions::all($plan, true)`), supaya komisi untuk showroom yang masih memakai pilihan lama tetap bisa diatur.
- endpoint admin (role `admin`/`super_admin`): `GET /api/admin/partner-commission-rules` (semua komisi), `PUT /api/admin/partner-commission-rules/{plan_id}` (`rules`: daftar `{billing_months, commission_type, commission_value}`; durasi yang tidak dikirim tidak diubah; menjawab komisi paket itu). Halaman Master Harga menyimpan komisi sesudah paketnya tersimpan.
- patch: `scripts/sql/20261222_partner_commissions.sql`.

---

## 4.37 `partner_commission_ledgers`

Tujuan:
Satu baris per komisi Mitra Carlynk. Dibuat otomatis saat pembayaran paket pertama showroom bawaan Mitra (`showrooms.partner_id`) lunas, baik lewat Midtrans maupun lewat persetujuan admin atas bukti transfer.

Field:
- `id` bigint unsigned, PK, auto increment
- `partner_id` bigint unsigned not null, FK -> `partners.id` (restrict)
- `showroom_id` bigint unsigned not null, FK -> `showrooms.id` (cascade)
- `subscription_payment_id` bigint unsigned not null, unique, FK -> `showroom_subscription_payments.id` (cascade) -- pembayaran yang menghasilkan komisi
- `plan_id` varchar(100) null -- salinan `pricing.plans[].id` saat dibayar
- `plan_name` varchar(100) null
- `plan_billing_period` varchar(50) null
- `billing_months` smallint unsigned not null
- `base_amount` decimal(14,2) not null -- harga paket yang dibayar (`showrooms.selected_plan_price`), tanpa add-on
- `commission_type` enum(`percent`, `flat`) not null -- salinan aturan
- `commission_value_snapshot` decimal(14,2) not null -- salinan aturan
- `commission_amount` decimal(14,2) not null -- `percent`: `base_amount` x persen, dibulatkan ke rupiah; `flat`: nilai aturan
- `ledger_status` enum(`accrued`, `paid_out`) not null default `accrued` -- `paid_out` saat admin menandai transfernya
- `payout_id` bigint unsigned null, FK -> `partner_payouts.id` (restrict) -- transfer yang memuat komisi ini; FK dari `scripts/sql/20261222_partner_payouts.sql`
- `accrued_at` datetime not null -- waktu pembayaran dinyatakan lunas
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on `subscription_payment_id`
- index on (`partner_id`, `ledger_status`, `accrued_at`)
- index on `showroom_id`
- index on `payout_id`

Catatan:
- hanya pembayaran paket pertama: bila showroom sudah punya pembayaran `paid` lain di `showroom_subscription_payments`, tidak ada komisi. Tidak ada komisi juga bila harga paket Rp0, paket tidak lagi ada di Master Harga, atau pilihan harganya tidak punya baris di `partner_commission_rules`.
- Mitra yang sudah `inactive` tetap mendapat komisi dari showroom yang tercatat sebelum dinonaktifkan, karena Mitra dikunci saat showroom mendaftar.
- pencatatan komisi tidak pernah menggagalkan pembayaran: galatnya hanya ditulis ke log server.
- setiap baris baru mengirim notifikasi `partner_commission_accrued` ke akun Mitra (`role = 'partner'`, `source_type = 'partner_commission_ledger'`, `source_id` = id baris ini).
- tanpa masa tahan dan tanpa pengembalian: komisi yang tercatat langsung masuk saldo pencairan Senin berikutnya.
- patch: `scripts/sql/20261222_partner_commissions.sql`.

## 4.38 `partner_payouts`

Tujuan:
Satu baris per transfer komisi dari admin ke seorang Mitra Carlynk (menu admin Mitra Carlynk > Pencairan). Admin mentransfer lewat bank, lalu menandai "Sudah ditransfer" dan mengunggah bukti.

Field:
- `id` bigint unsigned, PK, auto increment
- `partner_id` bigint unsigned not null, FK -> `partners.id` (restrict)
- `amount` decimal(14,2) not null -- jumlah `commission_amount` komisi yang ikut transfer ini
- `ledger_count` int unsigned not null -- jumlah komisi yang ikut
- `cutoff_at` datetime not null -- Senin 00.00 WIB minggu itu: komisi dengan `accrued_at` sebelum waktu ini (sampai Minggu 23.59) yang ikut
- `bank_type` varchar(100) not null -- salinan `partners.bank_type` (slug Master Bank) saat transfer
- `bank_name` varchar(100) not null -- nama bank dari Master Bank saat transfer
- `bank_account_number` varchar(50) not null -- salinan saat transfer
- `bank_account_name` varchar(225) not null -- salinan saat transfer
- `proof_path` varchar(255) not null -- bukti transfer di penyimpanan privat (`partner-payouts/{partner_id}/...`); gambar disimpan sebagai WebP
- `note` varchar(255) null -- catatan admin untuk Mitra
- `transferred_at` datetime not null -- saat admin menandai sudah ditransfer
- `transferred_by` bigint unsigned null, FK -> `users.id` (set null) -- admin yang menandai
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- index on (`partner_id`, `transferred_at`)
- index on `transferred_at`

Catatan:
- minimal Rp50.000 per transfer. Mitra dengan komisi di bawah itu menunggu Senin berikutnya; sisanya terbawa.
- transfer menunjuk semua komisi `accrued` Mitra itu sebelum `cutoff_at`; baris komisinya dikunci (MySQL `FOR UPDATE`) dan diubah ke `paid_out` dengan `payout_id` dalam satu transaksi. Admin mengirim jumlah yang dilihatnya (`expected_amount`); bila jumlah di server berbeda, transfer ditolak dan bukti yang terunggah dihapus lagi.
- rekening disalin karena Mitra bisa mengubah rekeningnya sesudah transfer.
- bukti hanya dibuka lewat `GET /api/partner-payouts/{id}/proof` untuk admin dan Mitra penerimanya; alamat langsung `/storage/uploads/partner-payouts/...` dijawab 404.
- setelah tercatat: notifikasi `partner_payout_transferred` ke akun Mitra (`source_type = 'partner_payout'`, `source_id` = id baris ini) dan email "Komisi Mitra Carlynk sudah ditransfer" (`email_logs.template_key = 'partner_payout_transferred'`), satu kali per transfer.
- endpoint admin (peran admin/super_admin dicek di service):
  - `GET /api/admin/partners` (`search`, `status`), `GET /api/admin/partners/{id}`, `PATCH /api/admin/partners/{id}/status` (`active`/`inactive`)
  - `GET /api/admin/partner-commissions` (`search`, `status`, `partner_id`)
  - `GET /api/admin/partner-payouts/pending` -> `cutoff_at`, `period_end`, `minimum`, `ready[]`, `missing_bank_account[]` (komisi sudah mencapai minimum tetapi Mitra belum mengisi rekening; `POST /api/admin/partner-payouts` untuk Mitra ini ditolak 422), `below_minimum[]`
  - `GET /api/admin/partner-payouts` (riwayat), `POST /api/admin/partner-payouts` (multipart: `partner_id`, `expected_amount`, `proof` jpg/png/webp/pdf maks. 5 MB, `note`)
  - semua daftar paling banyak 500 baris.
- Mitra melihat transfernya di `GET /api/partner/me/commissions` (`payouts[]`, dengan `period_end` dan `proof_url`).
- detail user admin (`GET /api/users/{id}`, hanya untuk admin) membawa `showroom.partner` (`id`, `full_name`, `referral_code`, `status`) untuk tulisan "Dibawa oleh Mitra".
- patch: `scripts/sql/20261222_partner_payouts.sql` (terurut sesudah `20261222_partner_commissions.sql`).

---

## 4.39 `affiliate_applications`

Tujuan:
Pendaftaran Marketing mandiri. Calon Marketing mengisi formulir di link pendaftaran showroom (`marketing.carlynk.id/affiliate/daftar/{slug}`), lalu pemilik showroom menyetujui atau menolaknya di menu Marketing. Rancangan: `docs/RANCANGAN_MARKETING_DAFTAR_MANDIRI.md`.

Field:
- `id` bigint unsigned, PK, auto increment
- `seller_user_id` bigint unsigned not null, FK -> `users.id` -- pemilik showroom yang memutuskan
- `showroom_id` bigint unsigned not null, FK -> `showrooms.id` -- showroom dari link pendaftaran
- `name` varchar(200) not null
- `address` varchar(255) not null -- disalin ke `users.address` saat disetujui
- `phone_number` varchar(25) not null -- nomor WA
- `email` varchar(100) not null -- huruf kecil; sudah diverifikasi dengan kode 6 angka (`registration_email_codes`)
- `bank_type` varchar(100) null -- rekening komisi (tugas 085): slug Master Bank; wajib untuk pendaftaran sejak 2026-12-29, NULL untuk pendaftaran lama. Disalin ke `affiliates` saat disetujui
- `bank_account_number` varchar(50) null -- angka saja, 5-20 angka
- `bank_account_name` varchar(225) null -- atas nama rekening
- `password_hash` varchar(255) null -- kata sandi pilihan pendaftar; dipindah ke `users.password_hash` saat disetujui lalu dikosongkan
- `ktp_path` varchar(255) null -- foto KTP di penyimpanan privat (`affiliate-applications/{id}/...`), disimpan sebagai WebP
- `ktp_deleted_at` datetime null -- saat foto KTP pendaftar yang ditolak dihapus otomatis
- `email_verified_at` datetime not null
- `consented_at` datetime not null -- saat pendaftar mencentang persetujuan pemakaian data dan KTP
- `status` enum('pending','approved','rejected') not null default 'pending'
- `rejection_reason` varchar(255) null -- dikirim ke email pendaftar
- `decided_by_user_id` bigint unsigned null, FK -> `users.id`
- `decided_at` datetime null
- `user_id` bigint unsigned null, FK -> `users.id` -- akun Marketing yang dibuat saat disetujui
- `affiliate_id` bigint unsigned null, FK -> `affiliates.id` -- baris Marketing yang dibuat saat disetujui
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null

Index:
- index on (`seller_user_id`, `status`)
- index on `email`
- index on (`status`, `decided_at`)

Catatan:
- pendaftaran hanya diterima bila halaman showroom tayang (`PublicShowroomVisibility::isLive`), `showrooms.is_affiliate_application_open = 1`, dan paket showroom memuat Marketing (batas Marketing paket + Add-on Marketing bukan 0). Pesan untuk link yang ditutup: "Showroom ini belum membuka pendaftaran Marketing."
- email yang sudah punya akun, atau yang masih punya pendaftaran `pending`, ditolak. Token verifikasi email dipakai sekali dalam transaksi yang sama dengan penyimpanan baris ini.
- kode verifikasi email memakai `POST /api/auth/register/email-verification/send` dan `/confirm` milik Daftar Showroom; halaman Daftar Marketing mengirim `purpose=marketing` supaya email kodenya berjudul "Kode verifikasi email pendaftaran Marketing" (`email_logs.template_key` tetap `registration_email_code`).
- paling banyak 10 pendaftaran per jaringan (IP) per jam.
- Setujui: dalam satu transaksi dibuat akun `users` peran `affiliate_admin` (aktif, kata sandi pendaftar, alamat dari pendaftaran) dan baris `affiliates` dengan URL marketing pilihan pemilik, lalu baris ini diubah ke `approved` (`WHERE status = 'pending'`). Batas Marketing aktif paket tetap berlaku.
- foto KTP pendaftar yang ditolak dihapus 30 hari sesudah `decided_at` (`ktp_path` dikosongkan, `ktp_deleted_at` diisi); pembersihan berjalan saat ada pendaftaran atau keputusan baru.
- foto KTP hanya dibuka lewat `GET /api/seller/affiliate-applications/{id}/ktp` untuk pemilik showroom itu dan admin; alamat langsung `/storage/uploads/affiliate-applications/...` dijawab 404.
- email: ke pemilik saat ada pendaftar baru (`affiliate_application_owner_new`), tanda terima ke pendaftar (`affiliate_application_received`), hasil keputusan (`affiliate_application_approved` / `affiliate_application_rejected`); `email_logs.source_type = 'affiliate_application'`.
- notifikasi `affiliate_application_new` ke pemilik showroom (`source_type = 'affiliate_application'`, tautan `/seller/affiliates?applications=pending`).
- endpoint:
  - publik: `GET /api/affiliate-applications/showrooms/{slug}` (`showroom.marketing_label` = nama menu Marketing pilihan showroom dari `showroom_menu_labels` kunci `seller.affiliates`, null = "Marketing"; dipakai judul dan kalimat pembuka halaman Daftar Marketing), `POST /api/affiliate-applications` (multipart: `showroom_slug`, `name`, `address`, `phone_number`, `email`, `bank_type`, `bank_account_number`, `bank_account_name`, `password`, `email_verification_token`, `consent`, `ktp` jpg/png/webp maks. 5 MB)
  - pemilik showroom: `GET /api/seller/affiliate-applications` (`status`, `limit`, `offset`), `GET /api/seller/affiliate-applications/{id}`, `GET /api/seller/affiliate-applications/{id}/ktp`, `POST /api/seller/affiliate-applications/{id}/approve` (`referral_code`), `POST /api/seller/affiliate-applications/{id}/reject` (`reason`), `PATCH /api/seller/affiliate-application-settings` (`is_open`)
- jawaban API tidak pernah membawa `password_hash` maupun `ktp_path`. Rekening pendaftar (`bank_type`, `bank_account_number`, `bank_account_name`) ikut ke pemilik showroom di daftar pendaftar.
- patch: `scripts/sql/20261228_affiliate_applications.sql`; rekening: `scripts/sql/20261229_affiliate_bank_accounts.sql`.

---

## 4.40 `showroom_menu_labels`

Tujuan:
Master Menu di dasbor showroom (sejak 2026-12-28): pemilik showroom memberi nama sendiri untuk menu dan grup di menu samping dasbornya. Hanya nama; menu apa saja yang ada, urutan, dan ikonnya tetap dari Master Sidebar Admin (`master_data` kunci `app.sidebar`). Setiap showroom (cabang) bisa berbeda.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned not null, FK -> `showrooms.id` (on delete cascade)
- `menu_key` varchar(80) not null -- kunci item Master Sidebar peran seller, mis. `seller.cars`, `seller.group_showroom`
- `label` varchar(40) not null -- nama pilihan showroom, paling panjang 40 huruf, spasi berlebih dirapikan
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique (`showroom_id`, `menu_key`)

Catatan:
- showroom tanpa baris memakai nama dari Master Sidebar. Nama kosong tidak disimpan.
- nama baru dipakai di menu samping dasbor showroom (pemilik dan staf showroom itu) dan di judul halaman menu itu; tombol dan teks lain di halaman tetap memakai nama awal. Nama menu Marketing (`seller.affiliates`) juga dipakai judul dan keterangan kartu Pendaftar di halaman Marketing, serta judul dan kalimat pembuka halaman publik Daftar Marketing (`marketing_label`, lihat 4.39).
- "Master Menu" (`seller.master_menu`, `/seller/master-menu`) tampil di grup Showroom Management walau belum ada di Master Sidebar; hanya pemilik showroom yang bisa membukanya.
- kunci tidak dicocokkan dengan isi Master Sidebar saat disimpan (Admin bisa mengubah menu kapan saja); nama untuk menu yang sedang tidak tampil tetap disimpan. Kunci harus berbentuk `seller.<huruf_kecil_angka_garis_bawah>`; paling banyak 60 nama per showroom.
- endpoint: `PUT /api/showrooms/{id}/mine/menu-labels` (`labels`: objek kunci menu => nama; objek kosong = semua kembali ke nama awal; `hidden_menus` boleh tidak dikirim, lihat 4.41), hanya pemilik showroom itu dan admin. Simpan mengganti semua baris showroom itu dalam satu transaksi. Jawaban: `menu_labels` dan `hidden_menus`.
- nama yang tersimpan ikut di data showroom milik sendiri sebagai `menu_labels` (`GET /api/showrooms/me`, `GET /api/showrooms/mine`, `GET /api/showrooms/{id}/mine`).
- patch: `scripts/sql/20261228_showroom_menu_labels.sql`.

---

## 4.41 `showroom_hidden_menus`

Tujuan:
Menu yang disembunyikan showroom (sejak 2026-12-28, tugas 077 "Menu Inspeksi dihilangkan"): di halaman Master Menu, pemilik showroom mematikan tombol Tampil untuk menyembunyikan menu yang tidak dipakai, mis. Inspeksi, dari menu samping dasbornya. Setiap showroom (cabang) bisa berbeda.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned not null, FK -> `showrooms.id` (on delete cascade)
- `menu_key` varchar(80) not null -- kunci item Master Sidebar peran seller, mis. `seller.inspection`
- `created_at` datetime not null

Index:
- unique (`showroom_id`, `menu_key`)

Catatan:
- showroom tanpa baris menampilkan semua menu dari Master Sidebar.
- berlaku untuk menu samping pemilik dan staf showroom itu. Hanya menunya yang hilang; halamannya tetap ada dan tetap bisa dibuka dari tautan lain.
- hanya menu biasa yang bisa disembunyikan; grup hilang sendiri bila semua menunya disembunyikan. Master Menu (`seller.master_menu`) tidak bisa disembunyikan, supaya pemilik selalu bisa menampilkan menu lagi.
- disimpan lewat endpoint yang sama dengan nama menu: `PUT /api/showrooms/{id}/mine/menu-labels` dengan `hidden_menus` (daftar kunci menu; daftar kosong = semua tampil; tidak dikirim = tidak diubah). Kunci harus berbentuk `seller.<huruf_kecil_angka_garis_bawah>`; kunci kembar dibuang; paling banyak 60. Diganti dalam satu transaksi bersama `showroom_menu_labels`.
- ikut di data showroom milik sendiri sebagai `hidden_menus` (daftar kunci, urut), di endpoint yang sama dengan `menu_labels`.
- menu yang ikut (sejak 2026-12-28): `seller.inspection` disembunyikan = `seller.master_inspection` ikut tersimpan tersembunyi; Inspeksi ditampilkan lagi = Master Inspeksi ikut tampil. Master Inspeksi tetap bisa disembunyikan sendiri, dan selama itu halaman Inspeksi tidak menampilkan peringatan checklist dan kartu "Checklist showroom". Aturannya di `ShowroomMenuLabelService::FOLLOWING_MENUS` dan `sellerMenuLabels.js`.
- patch: `scripts/sql/20261228_showroom_hidden_menus.sql`.

---

## 4.42 `car_inspection_files`

Tujuan:
File inspeksi versi upload (sejak 2026-12-28, "Upload Inspeksi"): gambar atau PDF hasil inspeksi yang diunggah showroom per mobil, dipakai bila `showrooms.inspection_mode = 'upload'`.

Field:
- `id` bigint unsigned, PK, auto increment
- `car_id` bigint unsigned not null, FK -> `cars.id` (on delete cascade)
- `user_id` bigint unsigned not null, FK -> `users.id` -- yang mengunggah (pemilik, staf, atau admin)
- `file_path` varchar(255) not null -- `/storage/uploads/inspections/cars/{car_id}/<acak>.webp|jpg|png|pdf`
- `original_name` varchar(255) null -- nama file asli, hanya untuk showroom (tidak dikirim ke pembeli)
- `file_size` bigint unsigned not null default 0
- `mime_type` varchar(100) not null -- `image/webp`, `image/jpeg`, `image/png`, atau `application/pdf`
- `sort_order` int not null default 0 -- urutan unggah
- `created_at` datetime not null

Index:
- index (`car_id`, `sort_order`)
- index on `user_id`

Catatan:
- paling banyak 10 file per mobil, 10 MB per file. Jenis dibaca dari isi file; gambar JPG/PNG disimpan sebagai WebP, PDF apa adanya; ekstensi berkas tersimpan selalu dari jenis isinya.
- tanpa `deleted_at`: hapus = baris dan berkasnya (beserta versi kecilnya) langsung dihapus.
- gambar punya versi kecil seperti foto mobil (`?w=320|640|1280`, CarPhotoVariantService).
- endpoint: `GET /api/cars/{car_id}/inspection-files` (login tidak wajib; jawaban `inspection_mode` + `files`. Pembeli: hanya iklan tayang di showroom aktif, `files` kosong bila showroom versi input, tanpa `original_name`/`user_id`), `POST /api/cars/{car_id}/inspection-files` (multipart `file`) dan `DELETE /api/cars/{car_id}/inspection-files/{file_id}` untuk pemilik mobil, staf cabangnya, dan admin; `PATCH /api/showrooms/{showroom_id}/mine/inspection-mode` (`inspection_mode`) hanya pemilik showroom.
- ikut di overview inspeksi seller sebagai `inspection_files_by_car_id` dan `inspection_modes_by_showroom_id`; data mobil (katalog, daftar, detail) membawa `inspection_mode` dan `inspection_file_count`.
- patch: `scripts/sql/20261228_car_inspection_files.sql`.

---

## 4.43 `showroom_wa_notification_settings`

Tujuan:
Notifikasi WA (tugas 084, sejak 2026-12-28): pemilik showroom mengatur di halaman WA Gateway kejadian mana yang dikirim lewat nomor WhatsApp showroom (sesi WAHA `showroom-{id}`), ke siapa, dan teks pesannya. Pesan hanya untuk kejadian sistem (pembayaran, serah terima, pendaftar marketing, komisi, dan sejak 2026-12-29 Visit Dealer), tidak untuk klik link. Daftar kejadian ada di kode (`WaNotificationCatalog`) dan ditambah bertahap; kejadian tanpa baris di sini = mati. Per showroom (cabang). Hanya paket yang termasuk WA Gateway (`data_json.plans[].allows_wa_gateway`) yang bisa menyimpan dan mengirim.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned not null, FK -> `showrooms.id` (on delete cascade)
- `event_key` varchar(80) not null -- kunci kejadian di `WaNotificationCatalog`, mis. `transaction.booking_fee_paid`, `affiliate.application_approved`
- `is_enabled` tinyint(1) not null default 0 -- 1 = pesan dikirim saat kejadian ini terjadi
- `recipients_json` text null -- daftar tujuan JSON: `showroom` (nomor WA di profil Showroom Saya, nomor pemilik bila kosong) dan/atau `affiliate` (marketing terkait kejadian); tujuan yang tidak berlaku untuk kejadian itu dibuang. Kejadian aktif wajib punya minimal satu tujuan
- `templates_json` mediumtext null -- teks pesan yang diubah pemilik per tujuan (JSON objek, paling panjang 1000 huruf per teks, boleh memakai isian `{kunci}` seperti `{nama_pembeli}`, `{mobil}`, `{nominal}`); tujuan tanpa teks memakai teks awal dari kode
- `created_at` datetime not null
- `updated_at` datetime null

Index:
- unique on (`showroom_id`, `event_key`)

Catatan:
- simpan = semua baris showroom itu diganti; kejadian yang mati tanpa tujuan dan tanpa teks sendiri tidak disimpan.
- API (khusus pemilik showroom, staf tidak): `GET`/`PUT /api/showrooms/{id}/mine/wa-gateway/notifications` (`settings`: daftar `{ event_key, is_enabled, recipients, templates }`), `GET /api/showrooms/{id}/mine/wa-gateway/messages`.
- patch: `scripts/sql/20261228_showroom_wa_notifications.sql`.

---

## 4.44 `showroom_wa_messages`

Tujuan:
Riwayat kirim Notifikasi WA per showroom, dibaca pemilik di halaman WA Gateway (30 terakhir), sekaligus pencegah kirim dua kali. Pesan dikirim setelah request selesai dan semua commit beres (`DeferredEmailQueue`), dari data yang dibaca ulang; kejadian yang statusnya sudah tidak cocok tidak dikirim dan tidak dicatat.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned not null, FK -> `showrooms.id` (on delete cascade)
- `event_key` varchar(80) not null
- `recipient_key` varchar(30) not null -- `showroom` | `affiliate`
- `recipient_phone` varchar(20) null -- nomor tujuan format 62...; null bila nomornya kosong
- `source_type` varchar(40) not null -- `transaction`, `affiliate_application`, `affiliate_commission_ledger`, `affiliate_settlement`, `dealer_visit`
- `source_id` varchar(80) not null -- id sumbernya; bukti transfer memakai `{id transaksi}:{waktu kirim bukti}` supaya bukti yang dikirim ulang setelah ditolak dikabarkan lagi; jadwal Visit Dealer memakai `{id kunjungan}@{angka waktu jadwal}` supaya jadwal yang diubah dikabarkan lagi
- `message_text` text not null -- teks yang dikirim (isian sudah diisi)
- `status` enum(`sent`, `failed`, `skipped`) not null -- `failed` = WhatsApp tidak tersambung atau WAHA tidak bisa dihubungi; `skipped` = nomor tujuan kosong
- `error_message` varchar(255) null -- alasan gagal/dilewati dalam bahasa pengguna
- `provider_message_id` varchar(191) null -- id pesan dari WAHA
- `created_at` datetime not null

Index:
- index on (`showroom_id`, `created_at`)
- index on (`showroom_id`, `event_key`, `recipient_key`, `source_type`, `source_id`): kejadian + tujuan + sumber yang sudah `sent` tidak dikirim lagi; yang gagal boleh dicoba lagi saat kejadiannya terulang

Catatan:
- patch: `scripts/sql/20261228_showroom_wa_notifications.sql`.

---

## 4.45 `dealer_visits`

Tujuan:
Visit Dealer (sejak 2026-12-29): kunjungan offline pelanggan ke dealer. Inilah "Visit" di tab Alur Komisi Marketing dan kartu Total Visit Dashboard showroom (yang dihitung hanya yang sudah datang), bukan klik atau buka halaman. Dua sumber: pembeli menjadwalkan dari tombol Visit Dealer di halaman mobil (wajib login Google), atau pemilik showroom mencatat pelanggan yang datang langsung dan memilih Marketing yang membawanya. Hanya pemilik showroom yang menandai datang/tidak datang dan menghapus, kecuali check-in lewat kode (pemilik dan staf cabangnya); Marketing hanya melihat.

Field:
- `id` bigint unsigned, PK, auto increment
- `showroom_id` bigint unsigned not null, FK -> `showrooms.id` (on delete cascade) -- cabang tujuan kunjungan
- `car_id` bigint unsigned null, FK -> `cars.id` (on delete set null) -- mobil yang dilihat; boleh kosong untuk pelanggan yang datang langsung
- `affiliate_id` bigint unsigned null, FK -> `affiliates.id` (on delete set null) -- Marketing pembawa: dari link yang dipakai pembeli (kode tak dikenal, nonaktif, atau milik showroom lain diabaikan), atau dipilih pemilik saat mencatat
- `buyer_user_id` bigint unsigned null, FK -> `users.id` (on delete set null) -- akun pembeli yang menjadwalkan; null untuk catatan showroom
- `source` enum(`buyer`, `showroom`) not null
- `visit_status` enum(`scheduled`, `visited`, `no_show`, `cancelled`) not null
- `customer_name` varchar(100) not null
- `customer_phone` varchar(20) null -- nomor WA format 62...; wajib untuk jadwal pembeli, boleh kosong untuk catatan showroom
- `scheduled_at` datetime null -- rencana datang (pembeli): paling cepat sekarang, paling lambat 60 hari lagi
- `visited_at` datetime null -- waktu datang, diisi showroom dari jam HP-nya; form menolak lebih dari 10 menit ke depan, server paling lambat 2 jam 10 menit setelah jam WIB (showroom di WITA/WIT)
- `proof_photo_path` varchar(255) null -- foto bukti kunjungan (WebP), privat: `/storage/uploads/dealer-visits/{showroom_id}/<acak>.webp`
- `note` varchar(500) null -- catatan showroom
- `check_in_code` char(8) null, unique -- kode check-in jadwal pembeli (sejak 2026-12-29): isi QR di popup Jadwal Visit Beranda buyer dan kode cadangan di bawahnya, 8 angka (sejak 2026-12-30; boleh diawali 0, ditampilkan 1234-5678). Diisi saat menjadwalkan; jadwal tanpa kode atau dengan kode huruf lama (2026-12-29) diberi kode angka baru saat pembeli membuka Beranda/halaman mobil. Null untuk catatan showroom
- `recorded_by_user_id` bigint unsigned null, FK -> `users.id` (on delete set null) -- yang terakhir mencatat datang/tidak datang
- `created_at` datetime not null
- `updated_at` datetime null
- `deleted_at` datetime null -- hapus oleh pemilik showroom

Index:
- index (`showroom_id`, `visit_status`, `visited_at`)
- index (`showroom_id`, `scheduled_at`)
- index (`affiliate_id`, `visited_at`)
- index (`buyer_user_id`, `car_id`)
- index on `car_id`
- unique (`check_in_code`)

Catatan:
- satu jadwal aktif per pembeli per mobil: menjadwalkan lagi memperbarui baris `scheduled` yang sama (Marketing ikut diganti bila pembeli datang dari link lain). Pembeli harus login di showroom pemilik mobil (aturan login pembeli per showroom), mobil harus tayang, showroom aktif, dan pembeli bukan pemilik mobil.
- `scheduled` -> `visited` | `no_show` | `cancelled` (dibatalkan pembeli); `no_show` masih bisa ditandai `visited`. Catatan showroom langsung `visited`.
- tahap Visit per transaksi di tab Alur: kunjungan `visited` di showroom pemilik yang sama dengan akun pembeli yang sama atau nomor WA pembeli yang sama, paling lambat di hari unit diserahkan (`delivered_at` hanya tanggal, tersimpan 00:00:00) atau saat diretur (`returned_at` dengan jam); mobil yang sama didahulukan, yang paling awal dipakai.
- garis waktu transaksi pembeli dan showroom (`GET /api/transactions/{id}` → `dealer_visit`): aturan yang sama (`DealerVisitMatch`) → `{status: visited, visited_at}`; bila belum ada, jadwal `scheduled` pembeli untuk mobil itu selama transaksi belum selesai → `{status: scheduled, scheduled_at}`; selain itu `null` dan langkah Visit tidak ditampilkan.
- notifikasi `dealer_visit_scheduled` (pemilik + Marketing) dan `dealer_visit_visited` (Marketing); Notifikasi WA `visit.scheduled` (showroom + Marketing) dan `visit.visited` (Marketing), mati sampai dinyalakan pemilik.
- API: pembeli `GET /api/dealer-visits/mine?car_id=`, `POST /api/dealer-visits`, `POST /api/dealer-visits/{id}/cancel`; pemilik showroom `GET`/`POST /api/showrooms/{showroom_id}/mine/dealer-visits` (POST multipart = catat pelanggan datang langsung), `POST .../{id}/visited` (multipart `visited_at`, `note`, `photo`), `POST .../{id}/no-show`, `DELETE .../{id}`, `GET .../{id}/photo`; Marketing `GET /api/affiliate/dealer-visits` (tanpa nomor, catatan, dan foto).
- check-in (2026-12-29): `POST /api/showrooms/{showroom_id}/mine/dealer-visits/check-in` `{code}` oleh pemilik (tombol Scan barcode di tab Visit Dealer) atau staf cabang itu (menu Scan Visit, `/seller/visit-scan`); kode dinormalkan (tanpa spasi/tanda hubung, harus 8 angka). Jadwal `scheduled`/`no_show` milik cabang itu langsung `visited` dengan `visited_at` = jam server (WIB) dan `recorded_by_user_id` = pemindai, lalu notifikasi `dealer_visit_visited` + Notifikasi WA `visit.visited` ke Marketing seperti Tandai datang. Kode yang sudah `visited` tidak dicatat ulang (`already_visited: true`); `cancelled` ditolak; kode cabang lain 404. Jawaban: `id`, `visit_status`, `customer_name`, `car_label`, `affiliate_name`, `scheduled_at`, `visited_at`, `already_visited`, `marketing_notified` (tanpa nomor WA, foto, catatan).
- Beranda buyer: `GET /api/dealer-visits/mine/scheduled` → `visits`: jadwal `scheduled` pembeli di showroom sesinya, `scheduled_at` terdekat dulu (paling banyak 50), masing-masing dengan `check_in_code`, `car_label`, `car_image_url` (foto sampul), `showroom_name`. Jawaban pembeli lain (`mine?car_id=`, `POST`) juga membawa `check_in_code` selama jadwalnya `scheduled`. Popup QR menanyakan `GET /api/dealer-visits/{visit_id}/status` (hanya jadwal milik pembeli itu) → `visit`: `id`, `visit_status`, `visited_at` tiap 4 detik selama terbuka dan layar aktif; selain `scheduled` popup tertutup sendiri (`visited` → tanda "Kehadiran tercatat" dulu) dan kartunya hilang dari Beranda.
- patch: `scripts/sql/20261229_dealer_visits.sql`, `scripts/sql/20261229_dealer_visit_check_in_code.sql` (kolom + unique, jalankan sebelum kode).

---

## 5. Mapping dari Struktur Lama ke Canon Baru

### 5.1 `Users` lama
Mapping:
- `nama` -> `name`
- `nomor_wa` -> `phone_number`
- `password` -> `password_hash`
- `status` -> `account_status` atau `is_approved` sesuai konteks
- `sskey` -> `security_key`

Dipisah ke tabel baru:
- `nama_showroom` -> `showrooms.name`
- `alamat_showroom` -> `showrooms.address`
- `tlp_showroom` -> `showrooms.phone_number`
- `no_rekening` -> `showrooms.bank_account_number`
- `type_bank` -> `showrooms.bank_type`
- `pemilik_rekening` -> `showrooms.bank_account_name`

---

### 5.2 `AuthToken` lama
Mapping:
- `user_id` -> `user_id`
- `selector` -> `selector`
- `hashed_validator` -> `hashed_validator`
- `expires` -> `expires_at`

---

### 5.3 `Cars` lama
Mapping:
- `id_users` -> `seller_user_id`
- `status` -> `listing_status`
- `stok` -> `stock`
- `nomor_polisi` -> `license_plate_number`
- `merek` -> `brand_name`
- `model` -> `model_name`
- `sub_model` -> `sub_model_name`
- `warna_dasar` -> `primary_color`
- `warna` -> `secondary_color`
- `variasi_warna` -> `color_variation`
- `stnk_bpkb` -> `document_type`
- `tanggal_registrasi` -> `registration_date`
- `nomor_mesin` -> `engine_number`
- `nomor_rangka` -> `chassis_number`
- `lokasi` -> `location_name`
- `kapasitas_mesin` -> `engine_capacity_cc`
- `jarak_tempuh_km` -> `mileage_km`
- `jumlah_kursi` -> `seat_count`
- `jumlah_pemilik_sebelum` -> `previous_owner_count`
- `buku_servis` -> `has_service_book` (perlu transformasi)
- `jumlah_kunci` -> `key_count`
- `deskripsi` -> `description`
- `harga_cash` -> `price_cash`
- `harga_diskon` -> `price_discount`
- `harga_kredit` -> `price_credit`
- `inspeksi` -> `inspection_summary_status` atau dihitung dari laporan inspeksi
- `delete` -> `deleted_at`

---

### 5.4 `image` lama
Mapping:
- `id_users` -> `user_id`
- `id_mobil` -> `car_id`
- `url` -> `file_path`

---

### 5.5 `Inspeksi` lama
Normalisasi:
- `car_id` tetap ke `inspection_reports.car_id`
- `id_users` -> `inspection_reports.inspector_user_id`
- `nama` dan `id_inspeksi` dipetakan ke template/item
- `status` -> `inspection_report_items.result_status`
- `keterangan` -> `inspection_report_items.description`
- `catatan` -> `inspection_report_items.notes`

---

### 5.6 `Transaksi` lama
Normalisasi:
- `id_transaksi` (varchar business id) -> `transaction_code`
- PK numerik -> `id`
- `id_user` -> `buyer_user_id`
- `id_mobil` -> `car_id`
- `harga_mobil` -> `car_price`
- `tipe_pembayaran` -> `payment_type`
- `dp_nominal` -> `dp_amount`
- `sisa_pembayaran` -> `remaining_amount`
- `status_transaksi` -> `transaction_status`
- `midtrans_order_id` -> `midtrans_order_id`
- `midtrans_token` -> `midtrans_token`
- `midtrans_redirect` -> `midtrans_redirect_url`
- `expired_at` -> `expires_at`

Tambahan canon baru:
- `seller_user_id`
- `affiliate_id`
- `affiliate_referral_code_snapshot`
- `updated_at`
- `paid_at`
- `deleted_at`

---

### 5.7 `Affiliator` lama
Mapping:
- `user_id` -> `user_id`
- `id_penjual` -> `seller_user_id`
- `kode_referral` -> `referral_code`
- `tipe_komisi` -> `commission_type`
- `komisi_persen` -> `commission_percent`
- `komisi_flat` -> `commission_flat`
- `total_klik` -> `total_clicks`
- `total_transaksi` -> `total_transactions`
- `total_komisi` -> `total_commission`

---

### 5.8 `Master` lama
Mapping:
- `tabel_master` -> `master_key`
- `data` -> `data_json`
- `id_versiApi` -> `api_version_id`

---

### 5.9 `VersiApi` lama
Mapping:
- `nama_tabel` -> `resource_name`
- `nama` -> `display_name`
- `versi` -> `version_number`

---

## 6. Enum Canon Resmi

### 6.1 User role
- `seller`
- `buyer`
- `affiliate_admin`
- `admin`
- `super_admin`
- `seller_staff`
- `partner` (Mitra Carlynk)

### 6.2 Account status
- `pending`
- `active`
- `suspended`

### 6.3 Car listing status
- `draft`
- `published`
- `reserved`
- `sold`
- `archived`

### 6.4 Inspection report status
- `draft`
- `completed`
- `published`

### 6.5 Inspection item result
- `good`
- `fair`
- `bad`
- `not_available`

Label domain UI:
- `good` = Baik
- `fair` = Kurang baik
- `bad` = Tidak baik
- `not_available` = Tidak tersedia

### 6.6 Payment type
- `dp`
- `full`

### 6.7 Transaction status
- `pending_payment`
- `dp_paid`
- `paid`
- `completed`
- `expired`
- `cancelled`
- `returned`

Catatan:
- `dp_paid` = Booking Fee dibayar, menunggu pelunasan (mobil Dipesan)
- `paid` = lunas, menunggu serah terima unit (mobil Terjual, komisi Marketing tercatat)
- `completed` = unit sudah diserahkan
- `returned` bisa dicapai dari `dp_paid` atau `paid`, lewat aksi retur oleh showroom pemilik transaksi, selama unit belum diserahkan

### 6.8 Affiliate status
- `active`
- `inactive`

### 6.9 Task status
- `open`
- `sip`

Keterangan: status ini merekam konfirmasi akhir pengguna pada task board. Jangan gunakan untuk menandai progres implementasi.

### 6.9.1 Task work status
- `pending`
- `done`

Keterangan: `done` menampilkan badge `Sudah Dikerjakan`; status ini tidak mengonfirmasi tugas atas nama pengguna.

### 6.10 Commission type
- `percent`
- `flat`

### 6.11 Ledger status
- `pending`
- `accrued`
- `paid_out`
- `voided`

### 6.12 Ledger finality event
- `paid`

### 6.13 Settlement batch status
- `pending`
- `settled`
- `cancelled`

### 6.14 Notification type
- `transaction_paid`
- `transaction_processing`
- `transaction_completed`
- `transaction_new`
- `message_new`
- `offer`
- `listing_approved`
- `listing_rejected`
- `inspection_needed`
- `commission_accrued`
- `settlement_paid`
- `security_alert`
- `system_message`
- `affiliate_application_new`
- `dealer_visit_scheduled`
- `dealer_visit_visited`

### 6.15 Notification priority
- `low`
- `normal`
- `high`

### 6.15 Slider position key
- `landing_hero`
- `buyer_home`
- `public_home`

### 6.16 Slider template key
- `elegant_gradient`
- `glassmorphism`
- `minimal_product`
- `full_image`

### 6.17 Slider animation key
- `fade`
- `slide`
- `zoom`
- `rise`
- `none`

### 6.18 Dealer visit status
- `scheduled` (Terjadwal)
- `visited` (Datang)
- `no_show` (Tidak datang)
- `cancelled` (Dibatalkan pembeli)

### 6.19 Dealer visit source
- `buyer` (dijadwalkan pembeli)
- `showroom` (dicatat showroom)

---

## 7. Aturan Desain Tambahan

1. Jangan gunakan nama field yang ambigu
2. Jangan definisikan key array ganda dalam schema contract
3. Semua FK harus jelas secara nama dan tujuan
4. Semua soft delete baru menggunakan `deleted_at`
5. Semua tabel transaksi penting harus punya `updated_at`
6. Semua schema baru harus lebih pentingkan kestabilan jangka panjang dibanding kompatibilitas nama lama

---

## 8. Catatan Implementasi

Dokumen ini adalah acuan untuk:
- migration file
- repository design
- request validation
- response serialization
- dokumentasi endpoint

Jika ditemukan perilaku lama yang belum tercover:
- tambahkan catatan pada `MIGRATION_MAP.md`
- evaluasi apakah perlu update pada schema canon
- jangan langsung mengubah schema tanpa dokumentasi keputusan
