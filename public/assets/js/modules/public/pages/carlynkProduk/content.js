/**
 * Semua kalimat halaman Produk (carlynk.id/produk).
 *
 * Ditulis untuk pemilik showroom, dengan bahasa sehari-hari. Setiap fitur di
 * sini memang ada di aplikasi; contoh tampilannya ada di previews.js lewat
 * kunci `pratinjau`. *kata* di judul tampil berwarna emas, **kata** di poin
 * manfaat tampil tebal.
 */

export const WARNA_BAB = Object.freeze({
  etalase: "#00707a",
  stok: "#1f7fb2",
  jualan: "#16a37c",
  pelanggan: "#ee5c3c",
  marketing: "#7a4ed8",
  laporan: "#d9862b",
  akun: "#123f73",
});

export const KONTEN_PRODUK = Object.freeze({
  nav: { beranda: "Beranda" },

  hero: {
    mata: "Aplikasi lengkap untuk showroom mobil",
    judul: "Semua urusan showroom, *beres dari satu tempat*",
    deskripsi:
      "Pajang stok di katalog online dengan nama showroom Anda sendiri, terima booking dan pembayaran, atur tim marketing beserta komisinya, sampai lihat hasil penjualan bulan ini. Semuanya bisa dibuka dari HP, tanpa pasang aplikasi.",
    tombolUtama: "Daftarkan Showroom",
    tombolKedua: "Lihat Contoh Katalog",
    jaminan: ["Tanpa pasang aplikasi", "Nama & logo showroom sendiri", "Bisa dipakai dari HP"],
    melayang: [
      { ikon: "dompet", judul: "Booking fee diterima", teks: "Honda HR-V 1.5 SE · baru saja" },
      { ikon: "lonceng", judul: "3 booking baru", teks: "masuk hari ini" },
    ],
  },

  lompat: {
    label: "Lompat ke",
    tambahan: [
      ["cara-mulai", "Cara Mulai"],
      ["harga", "Harga"],
      ["tanya-jawab", "Tanya Jawab"],
    ],
  },

  ringkas: {
    mata: "Semua yang Anda dapat",
    judul: "*{jumlah} fitur* yang bekerja untuk showroom Anda",
    deskripsi:
      "Klik salah satu untuk melihat penjelasan dan contoh tampilannya. Semua fitur ini sudah termasuk dalam aplikasi, tinggal dipakai.",
  },

  labelContoh: "Contohnya: ",
  keteranganPratinjau: "Contoh tampilan dengan data rekaan.",

  bab: [
    {
      id: "etalase",
      lompat: "Katalog Online",
      mata: "Bagian 1 · Etalase online",
      judul: "Showroom Anda *buka 24 jam* di internet",
      deskripsi:
        "Calon pembeli bisa melihat semua stok kapan saja, dari HP mereka sendiri. Tampilannya memakai nama, logo, dan warna showroom Anda, bukan nama kami.",
      fitur: [
        {
          id: "katalog",
          label: "Katalog online",
          ikon: "toko",
          ringkas: "Katalog online sendiri",
          satuKalimat: "Satu link berisi semua stok, lengkap dengan foto dan harga.",
          judul: "Katalog online dengan *nama showroom Anda*",
          deskripsi:
            "Begitu mendaftar, showroom Anda langsung punya halaman katalog sendiri, misalnya carlynk.id/prima-jaya-motor. Semua mobil yang Anda tayangkan muncul di sana, tersusun rapi dan enak dilihat di HP.",
          poin: [
            "Pembeli bisa **mencari** berdasarkan merek, tipe, atau model mobil.",
            "Bisa **diurutkan**: terbaru, sedang promo, termurah, atau kilometer terendah.",
            "Ada **saring cepat** per bahan bakar (Bensin, Diesel, EV, Hybrid) dan tombol harga di bawah 200 juta, serta filter merek, transmisi, dan kisaran harga.",
            "Mobil yang sedang promo otomatis diberi **tanda Promo** beserta persentase potongannya.",
            "Pembeli yang sudah masuk bisa **menyimpan mobil favorit** dengan sekali ketuk.",
          ],
          contoh:
            "Ada orang bertanya \"MPV matic di bawah 200 juta ada?\" Cukup kirim link katalog, mereka pilih sendiri.",
          pratinjau: "katalogOnline",
        },
        {
          id: "detail-mobil",
          label: "Halaman detail mobil",
          ikon: "mobil",
          ringkas: "Halaman detail yang meyakinkan",
          satuKalimat: "Foto, harga, spesifikasi, dan hasil inspeksi di satu halaman.",
          judul: "Setiap mobil punya *halaman sendiri* yang meyakinkan",
          deskripsi:
            "Pembeli melihat semua yang mereka perlu sebelum datang ke showroom: foto dari berbagai sisi, harga, spesifikasi, dan laporan kondisi mobil. Semakin lengkap informasinya, semakin cepat mereka yakin.",
          poin: [
            "Galeri foto yang bisa **digeser**, plus video YouTube bila Anda punya.",
            "Harga cash, **harga promo**, dan keterangan \"kredit mulai\" bila Anda isi.",
            "Data penting tampil jelas: **tahun, kilometer, transmisi, bahan bakar, jumlah kursi**, dan lainnya.",
            "**Laporan inspeksi** dari showroom Anda ikut tampil di halaman mobil.",
            "Tombol **Booking Sekarang** dan tombol **WhatsApp** dengan pesan yang sudah terisi nama mobilnya.",
          ],
          pratinjau: "detailMobil",
        },
        {
          id: "bagikan",
          label: "Bagikan lewat WhatsApp",
          ikon: "bagikan",
          ringkas: "Bagikan dalam sekali ketuk",
          satuKalimat: "Salin link atau kirim langsung ke WhatsApp.",
          judul: "Promosi cukup *kirim satu link*",
          deskripsi:
            "Tidak perlu lagi mengirim foto satu per satu ke setiap calon pembeli. Dari menu Showroom Saya, salin link katalog atau langsung bagikan ke WhatsApp, lalu taruh di status, grup, atau bio media sosial.",
          poin: [
            "Tombol **Salin link** dan **Bagikan ke WA** tersedia di halaman showroom.",
            "Link katalog **selalu terbaru**: mobil yang sudah laku hilang sendiri, mobil baru langsung muncul.",
            "Pembeli yang menekan tombol WhatsApp langsung tersambung ke **nomor showroom** atau nomor marketing yang membagikan linknya.",
          ],
          contoh:
            "Pasang link katalog di bio Instagram dan status WhatsApp sekali saja. Isinya ikut berubah setiap ada stok baru.",
          pratinjau: "bagikanLink",
        },
        {
          id: "domain",
          label: "Alamat website sendiri",
          ikon: "dunia",
          ringkas: "Pakai alamat website sendiri",
          satuKalimat: "Katalog bisa dibuka dari namashowroomanda.com.",
          judul: "Tampil lebih profesional dengan *alamat website sendiri*",
          deskripsi:
            "Ingin pembeli membuka katalog dari alamat seperti namashowroomanda.com? Bisa. Cek dulu apakah nama yang Anda inginkan masih tersedia, daftarkan, lalu ikuti panduan singkat di layar. Tim Carlynk membantu sampai alamatnya aktif.",
          poin: [
            "**Cek ketersediaan** nama website langsung dari menu Showroom Saya.",
            "Status pemasangan terlihat jelas, dari **menunggu** sampai **aktif**.",
            "Setelah aktif, halaman depan alamat itu **langsung menampilkan katalog** Anda.",
          ],
          pratinjau: "domainSendiri",
        },
        {
          id: "branding",
          label: "Tampilan showroom",
          ikon: "palet",
          ringkas: "Logo dan warna sesuai showroom",
          satuKalimat: "Atur logo, warna, kontak, dan rekening sendiri.",
          judul: "Tampilan katalog *sesuai ciri khas* showroom Anda",
          deskripsi:
            "Katalog Anda tidak terlihat seperti milik orang lain. Pasang logo, pilih warna bagian atas katalog, dan lengkapi kontak serta alamat showroom. Pembeli langsung mengenali showroom Anda.",
          poin: [
            "Unggah **logo** dan ikon kecil yang muncul di tab browser.",
            "Pilih **warna bagian atas** katalog dari 8 pilihan, atau pakai warna bawaan.",
            "Isi **alamat, kota, dan nomor telepon** showroom.",
            "Simpan **rekening bank** showroom untuk pembeli yang membayar lewat transfer.",
          ],
          pratinjau: "brandingShowroom",
        },
      ],
    },

    {
      id: "stok",
      lompat: "Stok Mobil",
      mata: "Bagian 2 · Kelola stok",
      judul: "Stok mobil *rapi tanpa buku catatan*",
      deskripsi:
        "Semua mobil di showroom tercatat di satu daftar. Statusnya ikut berubah sendiri saat mobil dibooking atau terjual, jadi tidak ada lagi stok yang sudah laku tapi masih ditawarkan.",
      fitur: [
        {
          id: "daftar-stok",
          label: "Daftar stok",
          ikon: "daftar",
          ringkas: "Semua stok di satu daftar",
          satuKalimat: "Cari, saring, dan ubah data mobil dengan cepat.",
          judul: "Semua stok *terlihat dalam satu layar*",
          deskripsi:
            "Lihat seluruh mobil beserta harga, status, dan kondisi inspeksinya. Cari mobil tertentu dalam hitungan detik, lalu ubah data, tambah foto, atau lihat tampilannya di mata pembeli.",
          poin: [
            "Cari berdasarkan **merek, model, warna, nomor polisi, atau lokasi**.",
            "Saring per status: **Tersedia, Draft, Terjual**, dan lainnya, lengkap dengan jumlahnya.",
            "Tombol **Pratinjau** menunjukkan persis apa yang dilihat pembeli sebelum mobil ditayangkan.",
            "Mobil yang sudah laku bisa **tetap dipajang** dengan tanda Terjual sebagai bukti showroom Anda laris.",
            "Mobil yang tidak dijual lagi cukup **dikeluarkan dari katalog**, datanya tetap tersimpan.",
          ],
          pratinjau: "stokMobil",
        },
        {
          id: "tambah-mobil",
          label: "Pasang mobil baru",
          ikon: "tambah",
          ringkas: "Pasang mobil dalam 3 langkah",
          satuKalimat: "Isi data dasar, spesifikasi, lalu harga.",
          judul: "Pasang mobil baru *dalam 3 langkah singkat*",
          deskripsi:
            "Formulirnya dibagi tiga: data dasar, spesifikasi, lalu harga dan deskripsi. Merek dan model tinggal dipilih dari daftar, kota showroom terisi sendiri. Simpan sebagai draft dulu atau langsung tayangkan.",
          poin: [
            "Pilih **merek dan model** dari daftar, tidak perlu mengetik ulang.",
            "Atur **harga cash, harga diskon**, dan keterangan **kredit mulai**.",
            "Tentukan **uang tanda jadi (booking fee)** yang dibayar pembeli saat booking.",
            "Tambahkan **video YouTube** dan deskripsi agar pembeli makin yakin.",
            "Sistem mengingatkan bila ada isian yang keliru, misalnya **nomor polisi** yang tidak sesuai format.",
          ],
          pratinjau: "tambahMobil",
        },
        {
          id: "foto",
          label: "Foto mobil",
          ikon: "kamera",
          ringkas: "Foto rapi tanpa aplikasi edit",
          satuKalimat: "Unggah banyak foto, potong, putar, dan atur urutan.",
          judul: "Foto mobil rapi *tanpa aplikasi tambahan*",
          deskripsi:
            "Unggah foto langsung dari HP atau laptop. Potong dan putar foto sebelum diunggah, pilih foto sampul, lalu atur urutannya. Tidak ada batas jumlah foto per mobil.",
          poin: [
            "Unggah **banyak foto sekaligus** dan lihat kemajuannya satu per satu.",
            "Foto yang gagal terunggah bisa **diulang** dengan satu tombol.",
            "**Potong** foto (bebas, persegi, 4:3, atau 16:9), **putar**, dan **perbesar** sebelum diunggah.",
            "Pilih **foto sampul** yang tampil di katalog, lalu atur urutan foto lainnya.",
          ],
          pratinjau: "galeriFoto",
        },
        {
          id: "inspeksi",
          label: "Inspeksi kendaraan",
          ikon: "papan",
          ringkas: "Laporan inspeksi untuk pembeli",
          satuKalimat: "Daftar periksa sendiri, hasilnya tampil di halaman mobil.",
          judul: "Laporan inspeksi yang *bikin pembeli percaya*",
          deskripsi:
            "Susun daftar periksa sesuai standar showroom Anda, misalnya tes jalan, eksterior, interior, bagian bawah, dan dokumen. Setiap mobil diperiksa dengan daftar yang sama, lalu hasilnya diterbitkan ke halaman mobil.",
          poin: [
            "Setiap poin dinilai **Baik, Kurang baik, Tidak baik**, atau **Tidak tersedia**, bisa dengan catatan.",
            "Kemajuan pemeriksaan terlihat: **berapa poin** sudah dicek dari seluruh daftar.",
            "Tambahkan **catatan ringkas** kondisi mobil sebelum laporan diterbitkan.",
            "Daftar periksa bisa **diubah dan diurutkan** kapan saja sesuai kebutuhan showroom.",
            "Ada **pengingat** bila masih ada mobil yang inspeksinya belum lengkap.",
          ],
          contoh:
            "Pembeli dari luar kota bisa membaca hasil pemeriksaan dulu sebelum memutuskan datang.",
          pratinjau: "inspeksi",
        },
      ],
    },

    {
      id: "jualan",
      lompat: "Booking & Bayar",
      mata: "Bagian 3 · Booking dan pembayaran",
      judul: "Pembeli booking dan bayar *tanpa harus datang dulu*",
      deskripsi:
        "Calon pembeli yang sudah cocok bisa langsung mengamankan mobil dengan membayar uang tanda jadi dari HP. Mobilnya terkunci untuk mereka, dan Anda mendapat kabar saat itu juga.",
      fitur: [
        {
          id: "booking",
          label: "Booking online",
          ikon: "dompet",
          ringkas: "Booking dan bayar tanda jadi online",
          satuKalimat: "Virtual Account, GoPay, QRIS, atau transfer.",
          judul: "Uang tanda jadi *masuk dari HP pembeli*",
          deskripsi:
            "Pembeli menekan Booking Sekarang, masuk atau daftar akun, lalu membayar uang tanda jadi yang sudah Anda tentukan. Status pembayaran berubah sendiri begitu uang masuk, tanpa Anda perlu mengecek mutasi rekening.",
          poin: [
            "Pilihan bayar: **Virtual Account BCA, GoPay, QRIS**, atau **transfer manual**.",
            "Begitu booking dibuat, mobil **langsung terkunci** supaya tidak dibooking orang lain.",
            "Jika tidak dibayar sampai batas waktu, booking **batal sendiri** dan mobil tayang lagi.",
            "Setelah tanda jadi lunas, mobil **otomatis ditandai terjual**. Sisa harga dibayar langsung ke showroom.",
            "Pembeli dan showroom sama-sama mendapat **email pemberitahuan** di langkah-langkah penting.",
          ],
          pratinjau: "bookingDp",
        },
        {
          id: "transfer",
          label: "Transfer dengan bukti",
          ikon: "unggah",
          ringkas: "Transfer manual dengan bukti",
          satuKalimat: "Pembeli unggah bukti, Anda tinggal setujui.",
          judul: "Transfer biasa pun *tercatat rapi*",
          deskripsi:
            "Untuk pembeli yang lebih suka transfer ke rekening, nomor rekening showroom tampil di halaman pembayaran. Pembeli mengunggah foto bukti transfer, Anda memeriksa, lalu menyetujui atau menolaknya.",
          poin: [
            "Bukti transfer bisa berupa **foto atau PDF**, langsung dari HP.",
            "Transaksi yang menunggu pengecekan diberi tanda **Bukti transfer perlu dicek**.",
            "Menolak bukti transfer wajib dengan **alasan**, dan pembeli langsung menerima email.",
            "Bukti transfer **hanya bisa dibuka oleh showroom**, tidak terlihat oleh orang lain.",
          ],
          pratinjau: "buktiTransfer",
        },
        {
          id: "transaksi",
          label: "Pantau transaksi",
          ikon: "struk",
          ringkas: "Pantau semua transaksi",
          satuKalimat: "Siapa membayar, siapa menunggu, semua terlihat.",
          judul: "Semua transaksi *terpantau tanpa repot*",
          deskripsi:
            "Lihat siapa yang sudah membayar, siapa yang masih menunggu, dan berapa total nilai transaksi bulan ini. Daftarnya diperbarui sendiri setiap beberapa saat, jadi Anda tidak perlu memuat ulang halaman.",
          poin: [
            "Ringkasan **total transaksi, menunggu pembayaran, lunas**, dan **total nilai**.",
            "Saring per **bulan**, jenis pembayaran, dan status.",
            "Setiap transaksi mencatat **pembeli, mobil, jumlah dibayar**, dan **sisa yang dibayar di showroom**.",
            "Bisa **membatalkan** transaksi, atau mencatat **retur** sehingga mobil tayang kembali dengan sendirinya.",
          ],
          pratinjau: "transaksiShowroom",
        },
        {
          id: "booking-offline",
          label: "Booking di showroom",
          ikon: "toko",
          ringkas: "Catat pembeli yang datang langsung",
          satuKalimat: "Pembeli walk-in tetap tercatat di sistem.",
          judul: "Pembeli yang datang langsung *tetap tercatat*",
          deskripsi:
            "Tidak semua pembeli booking lewat HP. Untuk yang datang dan membayar di showroom, gunakan Booking Offline: isi nama dan nomor pembeli, catat tanda jadi yang diterima, selesai.",
          poin: [
            "Mobil **langsung ditandai terjual** dan hilang dari daftar yang ditawarkan.",
            "Transaksinya masuk ke **laporan yang sama** dengan booking online.",
            "Pembeli dibuatkan **akun** sehingga bisa memantau transaksinya sendiri.",
          ],
          pratinjau: "bookingOffline",
        },
      ],
    },

    {
      id: "pelanggan",
      lompat: "Pelanggan",
      mata: "Bagian 4 · Pelanggan",
      judul: "Calon pembeli *tidak hilang begitu saja*",
      deskripsi:
        "Nomor calon pembeli biasanya tenggelam di antara ratusan chat. Di Carlynk, mereka tercatat rapi dan bisa dihubungi lagi kapan saja.",
      fitur: [
        {
          id: "data-pelanggan",
          label: "Data pelanggan",
          ikon: "orang",
          ringkas: "Data calon pembeli tersimpan",
          satuKalimat: "Nama, nomor WA, dan berapa kali mereka chat.",
          judul: "Daftar calon pembeli *yang siap di-follow up*",
          deskripsi:
            "Setiap pengunjung yang menghubungi lewat tombol Pesan di katalog mengisi nama dan nomor WhatsApp-nya lebih dulu. Datanya masuk ke menu Data Pelanggan, lengkap dengan kapan terakhir mereka menghubungi.",
          poin: [
            "Tercatat **nama, nomor WhatsApp**, dan **berapa kali** mereka menghubungi.",
            "Terlihat apakah mereka menghubungi **showroom atau marketing** yang mana.",
            "Tombol **Chat WhatsApp** untuk menyapa mereka kembali dengan sekali ketuk.",
            "Hanya **pemilik showroom** yang bisa membuka daftar ini.",
          ],
          contoh:
            "Minggu depan ada stok Xpander baru? Buka Data Pelanggan dan kabari mereka yang pernah bertanya.",
          pratinjau: "dataPelanggan",
        },
        {
          id: "akun-pembeli",
          label: "Akun pembeli",
          ikon: "hati",
          ringkas: "Pembeli punya akun sendiri",
          satuKalimat: "Simpan favorit dan pantau status booking.",
          judul: "Pembeli punya *akun sendiri* di showroom Anda",
          deskripsi:
            "Pembeli bisa menyimpan mobil incaran, melihat riwayat transaksi, dan memantau status pembayaran tanpa harus bertanya ke showroom. Mereka masuk lewat halaman showroom Anda dan tetap berada di sana.",
          poin: [
            "Daftar **mobil favorit** yang bisa dibuka kapan saja.",
            "**Riwayat transaksi** dengan status: menunggu pembayaran, diproses, atau selesai.",
            "Pembeli bisa **mengubah profil** dan password sendiri.",
          ],
          pratinjau: "akunPembeli",
        },
        {
          id: "login-google",
          label: "Login Google",
          ikon: "kunci",
          ringkas: "Masuk cukup dengan Google",
          satuKalimat: "Pembeli tidak perlu membuat password baru.",
          judul: "Daftar dan masuk *cukup sekali ketuk*",
          deskripsi:
            "Makin mudah pembeli masuk, makin besar kemungkinan mereka booking. Dengan tombol Login Google, akun pembeli dibuat sendiri tanpa formulir panjang.",
          poin: [
            "Akun pembeli **dibuat otomatis** saat pertama kali masuk dengan Google.",
            "Tetap tersedia **daftar biasa** dengan nama, nomor WhatsApp, dan email.",
            "Pemilik showroom dan marketing juga bisa **masuk dengan Google**.",
          ],
          pratinjau: "loginGoogle",
        },
      ],
    },

    {
      id: "marketing",
      lompat: "Marketing",
      mata: "Bagian 5 · Tim marketing",
      judul: "Tim marketing jualan, *komisinya tercatat sendiri*",
      deskripsi:
        "Ajak tim marketing membantu menawarkan stok Anda. Masing-masing mendapat link sendiri, sehingga jelas penjualan mana yang datang dari siapa.",
      fitur: [
        {
          id: "link-marketing",
          label: "Link marketing",
          ikon: "tautan",
          ringkas: "Setiap marketing punya link sendiri",
          satuKalimat: "Jelas pembeli datang dari marketing yang mana.",
          judul: "Setiap marketing punya *link katalog sendiri*",
          deskripsi:
            "Tambahkan marketing dengan nama, email, dan nomor WhatsApp-nya. Mereka langsung mendapat link katalog pribadi, misalnya carlynk.id/prima-jaya-motor/rina. Pembeli yang datang dari link itu akan chat ke nomor Rina.",
          poin: [
            "Lihat **jumlah klik** link setiap marketing.",
            "Pembeli dari link marketing langsung tersambung ke **WhatsApp marketing tersebut**.",
            "**Aktifkan atau nonaktifkan** marketing kapan saja, misalnya saat ada yang berhenti.",
            "Lupa password? Pemilik showroom bisa **mengatur ulang** password marketing.",
          ],
          pratinjau: "timMarketing",
        },
        {
          id: "komisi",
          label: "Komisi otomatis",
          ikon: "koin",
          ringkas: "Komisi dihitung otomatis",
          satuKalimat: "Persentase atau nominal, bisa khusus per mobil.",
          judul: "Komisi dihitung *tanpa kalkulator*",
          deskripsi:
            "Tentukan aturan komisi sekali: persentase dari harga mobil atau nominal tetap. Begitu pembeli dari link marketing membayar tanda jadi, komisinya tercatat sendiri. Tidak ada lagi selisih hitungan di akhir bulan.",
          poin: [
            "Pilih komisi **persentase** atau **nominal tetap**.",
            "Buat **aturan khusus** untuk mobil tertentu, misalnya komisi lebih besar untuk stok lama.",
            "Jika transaksi diretur, komisinya **ikut dibatalkan** dengan sendirinya.",
            "Daftar aturan komisi bisa **disaring** per merek, model, status, dan waktu perubahan.",
          ],
          contoh:
            "Fortuner sudah tiga bulan di showroom? Beri komisi khusus Rp3 juta untuk mobil itu saja.",
          pratinjau: "komisiMarketing",
        },
        {
          id: "aplikasi-marketing",
          label: "Aplikasi marketing",
          ikon: "ponsel",
          ringkas: "Aplikasi khusus untuk marketing",
          satuKalimat: "Marketing pantau klik dan komisinya sendiri.",
          judul: "Marketing punya *halaman kerja sendiri*",
          deskripsi:
            "Marketing masuk ke halaman khusus untuk mereka. Di sana mereka bisa membagikan mobil satu per satu, melihat berapa orang yang membuka linknya, dan memantau komisi tanpa harus menanyakannya ke Anda.",
          poin: [
            "Ringkasan **total klik, transaksi, dan komisi** milik masing-masing.",
            "**Bagikan mobil** satu per satu: salin link atau kirim langsung ke WhatsApp.",
            "Status komisi jelas: **belum dibayar, menunggu pembayaran, sudah dibayar**.",
            "**Notifikasi** saat ada komisi baru masuk.",
          ],
          pratinjau: "marketingDasbor",
        },
      ],
    },

    {
      id: "laporan",
      lompat: "Laporan",
      mata: "Bagian 6 · Laporan dan kabar",
      judul: "Tahu kondisi showroom *tanpa menunggu rekap*",
      deskripsi:
        "Angka penting tampil begitu Anda membuka aplikasi. Kabar booking dan pembayaran datang sendiri, jadi Anda bisa memantau showroom dari mana saja.",
      fitur: [
        {
          id: "dasbor",
          label: "Dasbor penjualan",
          ikon: "grafik",
          ringkas: "Dasbor penjualan sekilas",
          satuKalimat: "Nilai penjualan, deal, booking, dan stok bulan ini.",
          judul: "Hasil penjualan bulan ini *dalam sekali lihat*",
          deskripsi:
            "Buka aplikasi dan langsung terlihat berapa nilai penjualan bulan ini, berapa mobil laku, berapa booking masuk, dan berapa mobil sedang tayang. Grafiknya membantu Anda melihat naik-turunnya penjualan.",
          poin: [
            "Empat angka utama: **nilai penjualan, deal, booking**, dan **mobil tayang**.",
            "Perbandingan nilai penjualan dengan **bulan lalu**.",
            "Grafik **booking dan penjualan** 6 bulan terakhir, serta status semua transaksi.",
            "Komposisi stok dan **5 merek terbanyak** di showroom Anda.",
            "**Tombol pintas** ke pekerjaan yang paling sering dilakukan.",
          ],
          pratinjau: "dasbor",
        },
        {
          id: "notifikasi",
          label: "Notifikasi",
          ikon: "lonceng",
          ringkas: "Kabar penting langsung masuk",
          satuKalimat: "Pembayaran, bukti transfer, dan pengingat.",
          judul: "Kabar penting *datang sendiri*",
          deskripsi:
            "Setiap ada pembayaran masuk, bukti transfer yang perlu dicek, atau mobil yang inspeksinya belum lengkap, Anda mendapat pemberitahuan di aplikasi. Untuk pembayaran, kabarnya juga dikirim ke email.",
          poin: [
            "Lonceng dengan **jumlah kabar** yang belum dibaca.",
            "Pisahkan kabar yang **belum dibaca** dan **sudah dibaca**.",
            "Kabar tentang **pembayaran, retur, langganan**, dan **inspeksi**.",
          ],
          pratinjau: "notifikasi",
        },
        {
          id: "dari-hp",
          label: "Bisa dari HP",
          ikon: "ponsel",
          ringkas: "Semua bisa dari HP",
          satuKalimat: "Tanpa pasang aplikasi, cukup buka browser.",
          judul: "Kelola showroom *dari genggaman*",
          deskripsi:
            "Carlynk dibuka lewat browser, baik di HP maupun laptop. Tidak perlu memasang aplikasi atau mengosongkan memori. Tampilannya menyesuaikan layar, sehingga tetap nyaman dipakai dari HP.",
          poin: [
            "**Tidak perlu memasang** aplikasi dari Play Store atau App Store.",
            "Tampilan **khusus HP** untuk pemilik, marketing, dan pembeli.",
            "Data yang sama di **HP dan laptop**, tinggal lanjutkan dari mana saja.",
          ],
          pratinjau: "dariHp",
        },
      ],
    },

    {
      id: "akun",
      lompat: "Langganan",
      mata: "Bagian 7 · Pendaftaran dan langganan",
      judul: "Mulai cepat, *tagihan jelas*",
      deskripsi:
        "Pendaftaran dilakukan online dari awal sampai selesai. Setelahnya, status langganan dan riwayat pembayaran selalu bisa Anda lihat sendiri.",
      fitur: [
        {
          id: "daftar",
          label: "Daftar online",
          ikon: "centangBulat",
          ringkas: "Daftar online, langsung jalan",
          satuKalimat: "Empat langkah, showroom aktif setelah bayar.",
          judul: "Daftar online *dalam empat langkah*",
          deskripsi:
            "Pilih paket, isi data showroom, konfirmasi email, lalu bayar. Showroom aktif dengan sendirinya setelah pembayaran terkonfirmasi. Sambil menunggu, Anda sudah bisa masuk dan mulai mengisi stok.",
          poin: [
            "Tentukan sendiri **alamat katalog** showroom Anda.",
            "Konfirmasi email dengan **kode 6 angka**.",
            "Bayar lewat **Virtual Account** (langsung terkonfirmasi) atau **transfer manual**.",
            "Butuh bantuan memilih paket? Tersedia **konsultasi lewat WhatsApp**.",
          ],
          pratinjau: "daftarShowroom",
        },
        {
          id: "langganan",
          label: "Langganan",
          ikon: "kalender",
          ringkas: "Tagihan jelas, tanpa kejutan",
          satuKalimat: "Masa aktif, kuota, dan riwayat bayar terlihat.",
          judul: "Status langganan *selalu terlihat*",
          deskripsi:
            "Di menu Langganan, Anda bisa melihat paket yang dipakai, sampai kapan aktif, berapa sisa kuota mobil dan marketing, serta riwayat pembayaran. Ingin naik paket? Ganti langsung dari menu yang sama.",
          poin: [
            "Terlihat **masa aktif** dan **sisa hari** langganan.",
            "**Kuota mobil** dan **kuota marketing** sesuai paket.",
            "**Riwayat pembayaran** lengkap dengan buktinya.",
            "Tagihan dan konfirmasi pembayaran dikirim ke **email**.",
          ],
          pratinjau: "langganan",
        },
        {
          id: "keamanan",
          label: "Keamanan akun",
          ikon: "perisai",
          ringkas: "Akun dan data terjaga",
          satuKalimat: "Konfirmasi email, atur ulang password, data terlindungi.",
          judul: "Akun dan data showroom *terjaga*",
          deskripsi:
            "Setiap pendaftaran dikonfirmasi lewat email. Lupa password? Atur ulang sendiri dengan kode yang dikirim ke email Anda. Data penting pembeli, seperti bukti transfer, hanya bisa dibuka oleh showroom.",
          poin: [
            "**Kode konfirmasi** dikirim ke email saat mendaftar.",
            "**Lupa password** bisa diatasi sendiri lewat kode email.",
            "Halaman masuk dan pembayaran memakai **koneksi aman** (ikon gembok di browser).",
            "Marketing hanya melihat **halaman kerjanya sendiri**, bukan data pelanggan atau keuangan showroom.",
          ],
          pratinjau: "keamanan",
        },
      ],
    },
  ],

  sehari: {
    mata: "Contoh sehari bersama Carlynk",
    judul: "Satu hari di showroom, *jauh lebih ringan*",
    deskripsi: "Begini kira-kira hari kerja pemilik showroom setelah memakai Carlynk.",
    alur: [
      { jam: "07.30", judul: "Cek dasbor sambil ngopi", teks: "Dari HP, lihat booking yang masuk semalam dan nilai penjualan bulan ini." },
      { jam: "09.00", judul: "Mobil baru masuk", teks: "Foto, isi data dalam 3 langkah, tayangkan. Langsung muncul di katalog." },
      { jam: "10.30", judul: "Inspeksi selesai", teks: "Hasil pemeriksaan diterbitkan dan ikut tampil di halaman mobil." },
      { jam: "12.00", judul: "Marketing berbagi link", teks: "Tim membagikan mobil baru ke status dan grup WhatsApp dengan link masing-masing." },
      { jam: "14.15", judul: "Booking masuk", teks: "Pembeli membayar tanda jadi lewat Virtual Account. Mobil terkunci, notifikasi masuk." },
      { jam: "16.00", judul: "Pembeli datang langsung", teks: "Catat lewat Booking Offline. Stok dan laporan langsung ikut berubah." },
      { jam: "20.00", judul: "Pulang tenang", teks: "Komisi marketing sudah tercatat. Tidak ada rekap yang perlu dikerjakan malam ini." },
    ],
  },

  banding: {
    mata: "Bedanya terasa",
    judul: "Cara lama vs *dengan Carlynk*",
    deskripsi: "Pekerjaan yang biasanya menyita waktu, sekarang berjalan sendiri.",
    kolomTopik: "Pekerjaan",
    kolomLama: "Cara lama",
    kolomBaru: "Dengan Carlynk",
    baris: [
      ["Menawarkan stok", "Kirim foto satu per satu ke setiap calon pembeli", "Kirim satu link katalog berisi semua mobil"],
      ["Mencatat stok", "Buku atau Excel yang sering tidak cocok dengan isi showroom", "Satu daftar, status berubah sendiri saat mobil laku"],
      ["Tanda jadi", "Cek mutasi rekening, rawan mobil dibooking dua orang", "Dibayar online, mobil langsung terkunci"],
      ["Bukti transfer", "Tercecer di chat WhatsApp", "Tersimpan di transaksi, tinggal setujui atau tolak"],
      ["Kondisi mobil", "Dijelaskan lewat telepon berulang kali", "Laporan inspeksi tampil di halaman mobil"],
      ["Komisi marketing", "Dihitung manual di akhir bulan, sering selisih", "Tercatat otomatis dari link masing-masing"],
      ["Calon pembeli", "Nomornya tenggelam di antara ratusan chat", "Tersimpan di Data Pelanggan, siap dihubungi lagi"],
      ["Laporan penjualan", "Rekap manual setiap akhir bulan", "Angka terbaru tampil di dasbor setiap saat"],
    ],
  },

  mulai: {
    mata: "Cara mulai",
    judul: "Siap dipakai *hari ini juga*",
    deskripsi: "Tidak perlu memasang apa pun. Ikuti langkah berikut dari HP atau laptop.",
    langkah: [
      { judul: "Pilih paket", teks: "Sesuaikan dengan jumlah stok dan tim marketing Anda." },
      { judul: "Isi data showroom", teks: "Nama showroom, alamat katalog, kota, dan nomor WhatsApp." },
      { judul: "Konfirmasi email", teks: "Masukkan kode 6 angka yang kami kirim ke email Anda." },
      { judul: "Bayar paket", teks: "Lewat Virtual Account atau transfer. Showroom aktif setelah pembayaran terkonfirmasi." },
      { judul: "Isi stok dan bagikan", teks: "Pasang mobil, unggah foto, lalu bagikan link katalog ke calon pembeli." },
    ],
    tombolUtama: "Daftarkan Showroom Sekarang",
    tombolKedua: "Lihat Contoh Katalog",
  },

  tanya: {
    mata: "Tanya jawab",
    judul: "Yang sering *ditanyakan*",
    daftar: [
      [
        "Saya tidak paham teknologi. Apakah bisa memakai Carlynk?",
        "Bisa. Carlynk dibuat untuk pemilik showroom, bukan untuk orang IT. Kalau Anda terbiasa memakai WhatsApp, Anda bisa memakai Carlynk.",
      ],
      [
        "Apakah perlu memasang aplikasi di HP?",
        "Tidak perlu. Carlynk dibuka lewat browser seperti Chrome atau Safari, baik di HP maupun laptop.",
      ],
      [
        "Apakah katalognya memakai nama showroom saya?",
        "Ya. Katalog memakai nama, logo, dan warna showroom Anda. Alamatnya juga memakai nama showroom, dan bisa diganti dengan alamat website sendiri.",
      ],
      [
        "Bagaimana pembeli membayar?",
        "Pembeli membayar uang tanda jadi (booking fee) yang Anda tentukan, lewat Virtual Account, GoPay, QRIS, atau transfer ke rekening showroom. Sisa harga mobil dibayar langsung ke showroom seperti biasa.",
      ],
      [
        "Bagaimana kalau pembeli tidak jadi membayar?",
        "Booking yang tidak dibayar sampai batas waktunya batal dengan sendirinya, dan mobil kembali tampil di katalog. Anda tidak perlu mengurusnya.",
      ],
      [
        "Berapa banyak mobil dan marketing yang bisa dimasukkan?",
        "Tergantung paket yang Anda pilih. Batas jumlah mobil dan marketing tertulis di setiap paket, dan sisa kuotanya bisa dilihat di menu Langganan.",
      ],
      [
        "Bisa ganti paket di tengah jalan?",
        "Bisa. Ganti paket langsung dari menu Langganan di aplikasi.",
      ],
      [
        "Apakah bisa dilihat dulu contohnya?",
        "Bisa. Buka Contoh Katalog untuk melihat tampilan katalog yang dilihat pembeli.",
      ],
      [
        "Kalau ada kendala, saya harus menghubungi siapa?",
        "Hubungi tim Carlynk lewat WhatsApp. Kami siap membantu dari pendaftaran sampai showroom Anda berjalan.",
      ],
    ],
  },

  penutup: {
    judul: "Saatnya showroom Anda *jualan lebih rapi*",
    deskripsi:
      "Daftar hari ini, pasang stok pertama Anda, dan bagikan link katalog ke calon pembeli. Ada pertanyaan? Tim kami siap membantu lewat WhatsApp.",
    tombolUtama: "Daftarkan Showroom",
    tombolKedua: "Tanya via WhatsApp",
  },
});
