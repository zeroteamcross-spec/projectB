<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Support;

/**
 * Daftar kejadian Notifikasi WA (tugas 084, keputusan pemilik produk
 * 2026-12-28): pesan WhatsApp dikirim dari nomor WA Gateway showroom hanya
 * saat sistem mencatat kejadian penting, tidak untuk setiap klik atau
 * kunjungan. Pemilik showroom mengatur sendiri di halaman WA Gateway:
 * kejadian mana yang aktif, dikirim ke siapa, dan teks pesannya.
 *
 * Daftar ini ditambah bertahap. Kejadian baru cukup ditambahkan di sini
 * (beserta pemicunya di ShowroomWaNotifier); halaman WA Gateway membaca
 * daftar ini dari API dan langsung menampilkannya. Kejadian baru mati
 * sampai pemilik menyalakannya.
 *
 * Tujuan pesan:
 * - showroom  = nomor WA di profil Showroom Saya (nomor pemilik bila kosong)
 * - affiliate = marketing yang terkait kejadian itu
 */
final class WaNotificationCatalog
{
    public const RECIPIENT_SHOWROOM = 'showroom';

    public const RECIPIENT_AFFILIATE = 'affiliate';

    public const TEMPLATE_MAX = 1000;

    public const GROUPS = [
        'transaction' => 'Transaksi',
        'affiliate' => 'Marketing',
        'visit' => 'Visit Dealer',
    ];

    /** Nama isian otomatis {kunci} yang bisa dipakai di teks pesan. */
    public const PLACEHOLDERS = [
        'nama_showroom' => 'Nama showroom',
        'kode_transaksi' => 'Kode transaksi',
        'nama_pembeli' => 'Nama pembeli',
        'mobil' => 'Mobil',
        'harga' => 'Harga mobil',
        'nominal' => 'Nominal pembayaran',
        'sisa' => 'Sisa pembayaran',
        'nama_marketing' => 'Nama marketing',
        'alasan' => 'Alasan retur',
        'nama_pendaftar' => 'Nama pendaftar',
        'nomor_pendaftar' => 'Nomor WA pendaftar',
        'kode_marketing' => 'Kode marketing',
        'komisi' => 'Komisi',
        'nama_pelanggan' => 'Nama pelanggan',
        'nomor_pelanggan' => 'Nomor WA pelanggan',
        'waktu_kunjungan' => 'Waktu kunjungan',
        'link' => 'Link halaman',
    ];

    private const TRANSACTION_PLACEHOLDERS = ['nama_showroom', 'kode_transaksi', 'nama_pembeli', 'mobil', 'harga', 'nominal', 'sisa', 'nama_marketing', 'link'];

    /** @return list<array{key:string,group:string,label:string,description:string,recipients:array<string,string>,placeholders:list<string>,templates:array<string,string>}> */
    public static function events(): array
    {
        return [
            [
                'key' => 'transaction.booking_fee_paid',
                'group' => 'transaction',
                'label' => 'Booking Fee dibayar',
                'description' => 'Pembeli sudah membayar Booking Fee (otomatis, atau transfer manual yang Anda konfirmasi). Mobil menjadi Dipesan.',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom', self::RECIPIENT_AFFILIATE => 'Marketing pembawa pembeli'],
                'placeholders' => self::TRANSACTION_PLACEHOLDERS,
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Booking Fee diterima*\n{nama_pembeli} sudah membayar Booking Fee {nominal} untuk {mobil}.\nKode transaksi: {kode_transaksi}\nSisa pembayaran: {sisa}\n\nLihat transaksi: {link}",
                    self::RECIPIENT_AFFILIATE => "*Booking Fee diterima*\nPembeli Anda, {nama_pembeli}, sudah membayar Booking Fee untuk {mobil} di {nama_showroom}.\nKode transaksi: {kode_transaksi}\nKomisi dihitung setelah pelunasan.",
                ],
            ],
            [
                'key' => 'transaction.booking_fee_proof_submitted',
                'group' => 'transaction',
                'label' => 'Bukti transfer Booking Fee dikirim',
                'description' => 'Pembeli mengunggah bukti transfer manual. Perlu Anda cek dan konfirmasi.',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom'],
                'placeholders' => self::TRANSACTION_PLACEHOLDERS,
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Bukti transfer masuk*\n{nama_pembeli} mengirim bukti transfer {nominal} untuk {mobil}.\nKode transaksi: {kode_transaksi}\n\nCek dan konfirmasi: {link}",
                ],
            ],
            [
                'key' => 'transaction.completion_proof_submitted',
                'group' => 'transaction',
                'label' => 'Bukti transfer pelunasan dikirim',
                'description' => 'Pembeli mengunggah bukti transfer pelunasan. Perlu Anda cek dan konfirmasi.',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom'],
                'placeholders' => self::TRANSACTION_PLACEHOLDERS,
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Bukti transfer pelunasan masuk*\n{nama_pembeli} mengirim bukti transfer pelunasan {nominal} untuk {mobil}.\nKode transaksi: {kode_transaksi}\n\nCek dan konfirmasi: {link}",
                ],
            ],
            [
                'key' => 'transaction.paid_in_full',
                'group' => 'transaction',
                'label' => 'Pembayaran lunas',
                'description' => 'Pelunasan sudah dibayar (atau pembayaran penuh diterima). Mobil menjadi Terjual.',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom', self::RECIPIENT_AFFILIATE => 'Marketing pembawa pembeli'],
                'placeholders' => self::TRANSACTION_PLACEHOLDERS,
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Pembayaran lunas*\nPembayaran {mobil} dari {nama_pembeli} sudah lunas ({nominal}).\nKode transaksi: {kode_transaksi}\n\nLanjutkan serah terima unit: {link}",
                    self::RECIPIENT_AFFILIATE => "*Pembayaran lunas*\nPembeli Anda, {nama_pembeli}, sudah melunasi {mobil} di {nama_showroom}.\nKode transaksi: {kode_transaksi}",
                ],
            ],
            [
                'key' => 'transaction.completed',
                'group' => 'transaction',
                'label' => 'Unit diserahterimakan',
                'description' => 'Mobil sudah diserahkan ke pembeli dan transaksi selesai.',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom', self::RECIPIENT_AFFILIATE => 'Marketing pembawa pembeli'],
                'placeholders' => self::TRANSACTION_PLACEHOLDERS,
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Serah terima selesai*\n{mobil} sudah diserahterimakan kepada {nama_pembeli}.\nKode transaksi: {kode_transaksi}",
                    self::RECIPIENT_AFFILIATE => "*Serah terima selesai*\n{mobil} sudah diserahterimakan kepada pembeli Anda, {nama_pembeli}. Terima kasih atas bantuannya!",
                ],
            ],
            [
                'key' => 'transaction.returned',
                'group' => 'transaction',
                'label' => 'Transaksi diretur',
                'description' => 'Transaksi dibatalkan lewat retur dan mobil kembali tayang.',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom', self::RECIPIENT_AFFILIATE => 'Marketing pembawa pembeli'],
                'placeholders' => [...self::TRANSACTION_PLACEHOLDERS, 'alasan'],
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Transaksi diretur*\nTransaksi {kode_transaksi} ({mobil}, {nama_pembeli}) diretur.\nAlasan: {alasan}",
                    self::RECIPIENT_AFFILIATE => "*Transaksi diretur*\nTransaksi pembeli Anda, {nama_pembeli}, untuk {mobil} di {nama_showroom} diretur.\nAlasan: {alasan}",
                ],
            ],
            [
                'key' => 'affiliate.application_submitted',
                'group' => 'affiliate',
                'label' => 'Ada pendaftar marketing baru',
                'description' => 'Seseorang mendaftar lewat link Daftar Marketing showroom Anda.',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom'],
                'placeholders' => ['nama_showroom', 'nama_pendaftar', 'nomor_pendaftar', 'link'],
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Pendaftar marketing baru*\n{nama_pendaftar} ({nomor_pendaftar}) mendaftar sebagai marketing {nama_showroom}.\n\nCek dan putuskan: {link}",
                ],
            ],
            [
                'key' => 'affiliate.application_approved',
                'group' => 'affiliate',
                'label' => 'Pendaftaran marketing disetujui',
                'description' => 'Anda menyetujui pendaftar marketing; pesan selamat datang untuk marketing baru.',
                'recipients' => [self::RECIPIENT_AFFILIATE => 'Marketing yang mendaftar'],
                'placeholders' => ['nama_showroom', 'nama_marketing', 'kode_marketing', 'link'],
                'templates' => [
                    self::RECIPIENT_AFFILIATE => "*Selamat, pendaftaran disetujui*\nHalo {nama_marketing}, Anda sekarang marketing {nama_showroom}.\nKode marketing Anda: {kode_marketing}\n\nMasuk ke dasbor marketing: {link}",
                ],
            ],
            [
                'key' => 'affiliate.commission_accrued',
                'group' => 'affiliate',
                'label' => 'Komisi marketing masuk',
                'description' => 'Komisi marketing tercatat setelah pembelinya melunasi mobil.',
                'recipients' => [self::RECIPIENT_AFFILIATE => 'Marketing penerima komisi', self::RECIPIENT_SHOWROOM => 'Nomor WA showroom'],
                'placeholders' => ['nama_showroom', 'kode_transaksi', 'mobil', 'nama_marketing', 'komisi', 'link'],
                'templates' => [
                    self::RECIPIENT_AFFILIATE => "*Komisi masuk*\nKomisi {komisi} dari penjualan {mobil} ({kode_transaksi}) di {nama_showroom} sudah tercatat.\n\nLihat komisi: {link}",
                    self::RECIPIENT_SHOWROOM => "*Komisi marketing tercatat*\nKomisi {komisi} untuk {nama_marketing} dari penjualan {mobil} ({kode_transaksi}).\n\nLihat komisi: {link}",
                ],
            ],
            [
                'key' => 'affiliate.commission_paid',
                'group' => 'affiliate',
                'label' => 'Komisi dibayarkan',
                'description' => 'Pembayaran komisi ke marketing sudah dicatat.',
                'recipients' => [self::RECIPIENT_AFFILIATE => 'Marketing penerima komisi'],
                'placeholders' => ['nama_showroom', 'nama_marketing', 'komisi', 'link'],
                'templates' => [
                    self::RECIPIENT_AFFILIATE => "*Komisi dibayarkan*\nHalo {nama_marketing}, komisi {komisi} dari {nama_showroom} sudah dibayarkan.\n\nLihat rincian: {link}",
                ],
            ],
            [
                'key' => 'visit.scheduled',
                'group' => 'visit',
                'label' => 'Jadwal Visit Dealer baru',
                'description' => 'Pembeli menekan Visit Dealer di halaman mobil dan memilih kapan datang (juga saat jadwalnya diubah).',
                'recipients' => [self::RECIPIENT_SHOWROOM => 'Nomor WA showroom', self::RECIPIENT_AFFILIATE => 'Marketing pembawa pembeli'],
                'placeholders' => ['nama_showroom', 'nama_pelanggan', 'nomor_pelanggan', 'mobil', 'waktu_kunjungan', 'nama_marketing', 'link'],
                'templates' => [
                    self::RECIPIENT_SHOWROOM => "*Jadwal Visit Dealer*\n{nama_pelanggan} ({nomor_pelanggan}) akan datang {waktu_kunjungan} untuk melihat {mobil}.\nMarketing: {nama_marketing}\n\nLihat jadwal: {link}",
                    self::RECIPIENT_AFFILIATE => "*Jadwal Visit Dealer*\nPelanggan Anda, {nama_pelanggan}, akan datang ke {nama_showroom} {waktu_kunjungan} untuk melihat {mobil}.\n\nLihat jadwal: {link}",
                ],
            ],
            [
                'key' => 'visit.visited',
                'group' => 'visit',
                'label' => 'Pelanggan datang ke dealer',
                'description' => 'Anda mencatat pelanggan yang dibawa marketing sudah datang ke dealer.',
                'recipients' => [self::RECIPIENT_AFFILIATE => 'Marketing pembawa pelanggan'],
                'placeholders' => ['nama_showroom', 'nama_pelanggan', 'mobil', 'waktu_kunjungan', 'nama_marketing', 'link'],
                'templates' => [
                    self::RECIPIENT_AFFILIATE => "*Pelanggan datang*\nPelanggan Anda, {nama_pelanggan}, sudah datang ke {nama_showroom} pada {waktu_kunjungan} untuk melihat {mobil}.\n\nLihat kunjungan: {link}",
                ],
            ],
        ];
    }

    public static function event(string $key): ?array
    {
        foreach (self::events() as $event) {
            if ($event['key'] === $key) {
                return $event;
            }
        }

        return null;
    }

    /**
     * Mengisi {kunci} dengan nilainya. Isian yang tidak dikenal dibiarkan
     * apa adanya; isian kosong menjadi "-".
     *
     * @param array<string, string|int|float|null> $values
     */
    public static function render(string $template, array $values): string
    {
        $pairs = [];
        foreach (array_keys(self::PLACEHOLDERS) as $key) {
            if (array_key_exists($key, $values)) {
                $value = trim(preg_replace('/[\x00-\x09\x0B-\x1F\x7F]+/u', ' ', (string) $values[$key]) ?? '');
                $pairs['{' . $key . '}'] = $value !== '' ? $value : '-';
            }
        }

        return trim(strtr($template, $pairs));
    }
}
