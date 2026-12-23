# Slider Management Module

## Tujuan

Modul Slider dipakai admin untuk mengelola banner yang tampil pada public catalog hero dan buyer dashboard hero. Implementasi dibuat preload-first agar halaman publik/buyer membaca snapshot/working state, bukan fetch langsung dari komponen saat halaman dibuka.

## Data Model

Tabel: `sliders`

Field utama:
- `code`
- `title`
- `subtitle`
- `body_text` / response alias `description`
- `image_url`
- `image_alt`
- `cta_text`
- `cta_url`
- `position_key`
- `template_key`
- `animation_key`
- `sort_order`
- `is_active`
- `start_at`
- `end_at`
- `created_by`
- `updated_by`
- `created_at`
- `updated_at`
- `deleted_at`

Position key:
- `landing_hero`
- `public_home`
- `buyer_home`

Template key:
- `elegant_gradient`
- `glassmorphism`
- `minimal_product`
- `full_image`

Animation key:
- `fade`
- `slide`
- `zoom`
- `rise`
- `none`

SQL patch:
- `scripts/sql/20260519_sliders.sql`

## API Contract

Admin:
- `GET /api/admin/sliders`
- `GET /api/admin/sliders/{id}`
- `POST /api/admin/sliders`
- `PUT /api/admin/sliders/{id}`
- `PATCH /api/admin/sliders/{id}`
- `DELETE /api/admin/sliders/{id}`
- `POST /api/admin/sliders/{id}/toggle`
- `POST /api/admin/sliders/reorder`
- `POST /api/admin/sliders/upload-image`

Public:
- `GET /api/sliders?position=public_home`
- `GET /api/sliders?position=landing_hero`
- `GET /api/sliders?position=buyer_home`

Response list:
```json
{
  "success": true,
  "data": {
    "sliders": []
  },
  "meta": {
    "limit": 5,
    "position": "public_home"
  }
}
```

Upload response keeps the standard API envelope and includes direct URL in `data.url`:
```json
{
  "success": true,
  "data": {
    "url": "/storage/uploads/sliders/example.webp",
    "asset": {
      "url": "/storage/uploads/sliders/example.webp"
    }
  }
}
```

## Admin UI Behavior

Route:
- `#/admin/sliders`

Menu:
- Admin sidebar label: `Slider`

Admin page behavior:
- list uses shared `DataTable`
- create/edit/preview use shared modal
- modal does not close via backdrop
- upload supports drag and drop plus file input
- image preview appears before saving the slider
- template selection is visual: admin can click preview cards and see a live slider preview in the modal
- live preview uses the same `SliderBanner` renderer as public/buyer output, with controlled title/body sizes so the preview does not diverge from the real banner
- required fields are validated in the frontend before submit; incomplete title/image/template/position/animation/sort/CTA schedule data is blocked before hitting the backend
- save success toast uses the server response message, and failed backend responses surface the server message/error details without clearing the current form draft
- toggle active/inactive is row action
- reorder is available through up/down row actions
- archive uses soft delete through `deleted_at`

Form fields:
- Title
- Description
- Upload Image
- Image URL
- Image Alt
- Template Selection
- Position
- Animation
- CTA Text
- CTA URL
- Schedule Start
- Schedule End
- Active Toggle
- Sort Order

## Sanitization Rule

The MVP does not accept custom admin HTML. `html_content` exists in the schema for future compatibility but the create/update flow stores it as `null`.

Rendered HTML comes only from predefined frontend templates:
- `elegant_gradient`
- `glassmorphism`
- `minimal_product`
- `full_image`

`full_image` renders an empty banner surface with only the uploaded image. It uses the same fixed banner aspect ratio as other templates and `object-fit: cover`, so different uploaded image dimensions do not change slider size.

Slider text is inserted through `textContent`. CTA URL is validated server-side and must be:
- `http://...`
- `https://...`
- `#/...`
- safe relative path beginning with `/`

Rejected:
- `<script>`
- inline event handlers
- `javascript:` URL
- iframe
- arbitrary style/HTML input

## Upload Rule

Endpoint:
- `POST /api/admin/sliders/upload-image`

Storage:
- `storage/uploads/sliders`

Rules:
- admin only
- field name: `image`
- allowed MIME: `image/jpeg`, `image/png`, `image/webp`
- allowed extension: `jpg`, `jpeg`, `png`, `webp`
- max size: 5MB
- stored file name is random via storage service
- served through existing `/storage/uploads/...` public handler

## Preload And Cache

Boot snapshot keys:
- `public.slidersPublicHome`
- `public.slidersLandingHero`
- `buyer.slidersBuyerHome`
- `admin.sliders`

Route working keys:
- `working.publicCatalog.sliders`
- `working.buyerDashboard.sliders`
- `working.adminSliders.sliders`

Admin mutations patch admin working/snapshot state and mark public/buyer slider snapshots stale:
- `public.slidersPublicHome`
- `public.slidersLandingHero`
- `buyer.slidersBuyerHome`

## Public/Buyer Render Location

Public:
- route `#/public`
- existing root `#/` remains supported
- component replaces public catalog hero when active slider exists
- fallback old hero remains if no slider is active

Buyer:
- route `#/buyer`
- component replaces buyer hero when active slider exists
- fallback old buyer hero remains if no slider is active

Layout rule:
- Slider selalu berbentuk banner persegi panjang memanjang.
- Public dan buyer memakai komposisi template yang sama di desktop maupun mobile.
- Saat viewport menyempit, ukuran elemen dipadatkan tetapi posisi teks, CTA, image, dan indikator tidak berpindah stack ke layout berbeda.
- Renderer memakai rasio banner stabil agar informasi penting tidak berubah posisi antar viewport.
- Slider carousel otomatis bergeser setiap sekitar 5 detik jika ada lebih dari satu slider dan looping terus menerus dari slide terakhir kembali ke slide pertama.
- Dots dapat diklik untuk memilih slide dan timer carousel akan lanjut dari pilihan terakhir.
- Maksimal 5 slider dirender per halaman agar first load tetap ringan.

Active slider rule:
- `is_active = true`
- `deleted_at IS NULL`
- `start_at IS NULL OR current_time >= start_at`
- `end_at IS NULL OR current_time <= end_at`

## Slider Showroom (pemilik showroom)

Sejak 2026-12-23. Pemilik showroom mengatur slider Beranda pembeli showroomnya sendiri di menu **Slider** (`/seller/sliders`, grup Showroom, di bawah Showroom Saya).

- Hanya pemilik (`seller`), bukan staf. Showroom lain, staf, dan pembeli ditolak.
- Batas (aturan baru 2026-12-23 sore, menggantikan centang paket "Termasuk Slider Showroom"): setiap showroom boleh punya **1 slider**, apa pun paketnya. Tambahannya dibeli lewat **Add-on Slider** di Langganan (pilihan dibuat Admin di Master Harga bagian Add-on, mis. "+2 slider"; boleh dibeli semua paket; mengikuti aturan add-on di `docs/TUGAS_ADDON_MASTER_HARGA.md`). Yang dihitung: slider yang belum diarsipkan (tayang, nonaktif, terjadwal). `ShowroomSliderLimit` di server, `utils/showroomSliderLimit.js` di halaman.
- Batas penuh: Tambah Slider dan Pulihkan membuka popup "Batas slider Anda sudah terpakai" (overlay hitam, angka batas, tiga pilihan, tombol Lihat Add-on Slider ke `/seller/billing` dan Nanti saja); ringkasan halaman juga menampilkan catatan batas penuh. Server menolak tambah dan pulihkan di atas batas.
- Batas turun (Add-on Slider berhenti atau turun saat perpanjangan): saat tagihan paket lunas, slider kelebihan diarsipkan otomatis, yang nonaktif dulu lalu dari urutan paling bawah; pemilik mendapat notifikasi "Batas Paket Turun" (ShowroomLimitEnforcer).
- Kartu paket di Langganan (`/seller/billing`) dan Daftar Showroom menyebut "Bisa pasang 1 slider sendiri" di bawah baris domain (`sliderPlanLine()`); ringkasan paket aktif menyebut "Batas slider" (mis. "Maks 3 slider (1 gratis + 2 add-on)").
- Isian sama dengan slider admin, tanpa posisi dan kode: gambar (unggah atau alamat https://), judul, keterangan, teks dan link tombol (kosong = katalog showroom `/{slug}`), desain, animasi, jadwal, aktif, urutan. Posisi selalu `buyer_home`; kode dibuat otomatis.
- Form Tambah/Ubah slider (dirapikan 2026-12-23): empat kartu bernomor (1 Gambar slider, 2 Desain, 3 Isi slider, 4 Tayang). Gambar: kotak unggah dengan tombol "Pilih gambar"/"Ganti gambar" (bisa tarik gambar ke kotak); alamat gambar dan keterangan gambar ada di bagian lipat "Alamat dan keterangan gambar". Desain: kartu dengan gambar kecil tiap desain (panah keyboard memindah pilihan) dan satu baris penjelasan desain terpilih. Animasi: pilihan bulat. Tayang: sakelar "Tampilkan di Beranda", jadwal, urutan. Pratinjau di HP pembeli (sama dengan pratinjau form Tambah mobil): bingkai HP berisi Beranda pembeli yang asli (`BuyerMobileHome`: header showroom, cari, slider yang sedang diisi, Mobil Favoritmu, Koleksi Terbaru 4 mobil tayang, menu bawah; tamu, jadi tombol Masuk), halaman `/seller/sliders/preview/live?frame=1` (`pages/sliderLivePreviewPage.js`, pemilik saja) yang menerima isian form lewat postMessage (`components/sellerSliderLivePreview.js`, `services/sliderLivePreviewFrame.js`). Layar >= 1180 px: bingkai di samping form, selalu tampil. Layar sempit: kartu Pratinjau kecil di bawah Gambar dengan tombol "Lihat di HP pembeli" yang membuka bingkai sepenuh layar (di HP tanpa bingkai); bingkai baru dimuat saat tombol ditekan; ditutup lewat Tutup pratinjau atau Escape. Bingkai dibuang saat form ditutup (Batal, X, sesudah simpan). Slider tanpa gambar ditandai kotak putus-putus. Pratinjau (juga tombol Lihat di daftar) selalu menampilkan slidernya walau nonaktif. Pesan salah menempel di atas form dan hilang begitu isian diubah. Modal selebar 46rem lewat kelas `slrsld-ed-panel`, karena `size: "lg"/"xl"` modal bersama kalah oleh `max-w-lg` di tailwind.css (semua modal "lg"/"xl" sebenarnya 32rem; belum diubah).
- Beranda pembeli menampilkan paling banyak 5 slider tayang teratas (`sort_order`, lalu id terbaru).
- Beranda pembeli (`/buyer`, showroom yang terakhir dilihat): bila showroom punya slider tayang, hanya slider itu yang tampil (menggantikan slider Carlynk); bila tidak ada, slider Carlynk seperti biasa. Slider showroom diingat di browser per showroom (CacheManager `buyer:showroomSliders:{slug}`, 24 jam) supaya kunjungan berikutnya langsung tampil tanpa slider Carlynk sekilas.
- Halaman katalog showroom (`/{slug}`) tetap tanpa slider.
- Banner Beranda pembeli berbentuk tetap 1600 x 670 (sekitar 2,39 : 1): tingginya mengikuti lebar slider, 344 x 144 di HP 390 px, 314 x 131 di HP 360 px, 384 x 161 di HP 430 px, 474 x 198 di kolom 520 px laptop (sejak 2026-12-23; sebelumnya selalu 144 px sehingga di layar lebih lebar gambar makin terpotong atas-bawahnya). Gambar slider Carlynk yang ada berukuran 1600 x 900, jadi sebagian kecil atas-bawahnya tetap tidak tampil. Desain pilihan pemilik showroom (sejak 2026-12-23): Gambar penuh dan lima desain bentuk (`SLIDER_SHAPE_TEMPLATES` di `ui/composites/sliderBanner.js`): Segitiga (`shape_triangle`, latar warna showroom, gambar di segitiga sudut kanan dengan garis emas), Lingkaran (`shape_circle`, latar terang, gambar bulat berbingkai), Miring (`shape_slant`, latar gradasi, gambar terpotong miring), Jendela (`shape_arch`, latar krem, gambar di bingkai lengkung) dan Gelombang (`shape_wave`, latar warna showroom, gambar bertepi gelombang). Desain utamanya HTML/CSS; gambar hanya mengisi satu ruang berbentuk. Warnanya dari warna header showroom (`--pb-slider-tone` di wadah slider: Beranda pembeli, pratinjau form, gambar pilihan desain), tanpa itu hijau tua bawaan. Ukuran tulisan dan bentuk memakai satuan cqw/cqh, jadi sama rapinya di HP, kolom laptop, dan gambar kecil pilihan desain (`sliderDesignArt`, dengan foto slider yang sedang diisi atau foto contoh `images/contoh-mobil/innova.webp`). Gradasi, Kartu kaca, dan Gambar dan teks tidak lagi ditawarkan ke pemilik; slider lama yang memakainya tetap tampil seperti dulu, dan form Ubah memberi tahu bahwa desainnya desain lama (tetap tersimpan sampai pemilik memilih desain lain). Desain lama itu memakai susunan slider pendek di Beranda (`SLIDER_COMPACT_CLASS` di `ui/composites/sliderBanner.js`): tulisan dan gambar berdampingan, tanpa label kecil di atas judul, judul dan keterangan paling banyak 2 baris, tombol selalu terlihat. Berlaku juga untuk slider Carlynk di Beranda. Pratinjau di form pemilik memakai ukuran dan susunan yang sama; desain bawaan pemilik adalah Gambar penuh.
- Kode pratinjau form: `public/assets/js/modules/seller/components/sellerSliderLivePreview.js`, `pages/sliderLivePreviewPage.js`, `services/sliderLivePreviewFrame.js`; uji `tests/sellerSliderLivePreview.test.mjs`.
- Kode: `app/Modules/Sliders/Services/ShowroomSliderService.php`, `Controllers/ShowroomSliderController.php`, `app/Modules/Showrooms/Support/ShowroomSliderLimit.php`, `app/Modules/Showrooms/Services/ShowroomLimitEnforcer.php`, `public/assets/js/modules/seller/pages/slidersPage.js`, `public/assets/js/modules/buyer/services/buyerHomeSliderService.js`. Uji: `tests/Unit/ShowroomSliderTest.php`, `tests/Unit/ShowroomLimitEnforcementTest.php`, `tests/showroomSliderLimit.test.mjs`. Migrasi: `scripts/sql/20261223_showroom_sliders.sql`, lalu `scripts/sql/20261223_slider_free_limit.sql` (menghapus kolom paket yang tidak dipakai).

## Security Notes

- CRUD/upload routes require authenticated admin role.
- Slider Showroom routes (`/api/showrooms/{showroom_id}/mine/sliders`) require the showroom owner; image URLs must be http(s) or an uploaded site path.
- Admin routes and the public endpoint without `showroom` never read showroom sliders.
- Public endpoint only returns active scheduled sliders.
- HTML is not accepted from admin input.
- CTA URL blocks `javascript:`.
- Upload validates MIME, extension, and size.
- Public rendering uses DOM APIs and `textContent`.

## Smoke Checklist

- Login admin.
- Open `#/admin/sliders`.
- Create slider with title, description, image, template, position, CTA, schedule.
- Preview slider modal.
- Edit slider.
- Toggle inactive/active.
- Reorder up/down.
- Confirm DataTable updates without full page reload.
- Open `#/public`.
- Open `#/buyer`.
- Confirm active scheduled slider appears.
- Confirm empty slider state falls back to old hero.
- Try script/onclick/javascript URL input and confirm it is not accepted/executed.
- Confirm non-admin cannot mutate slider endpoints.
