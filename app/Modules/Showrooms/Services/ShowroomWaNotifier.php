<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Infrastructure\WhatsApp\WahaClient;
use App\Modules\Affiliate\Repositories\AffiliateApplicationRepository;
use App\Modules\CustomerContacts\Services\CustomerContactService;
use App\Modules\DealerVisits\Support\DealerVisitTime;
use App\Modules\Email\Services\DeferredEmailQueue;
use App\Modules\Showrooms\Repositories\ShowroomWaNotificationRepository;
use App\Modules\Showrooms\Support\WaNotificationCatalog;
use App\Modules\Transactions\Repositories\TransactionRepository;
use Throwable;

/**
 * Mengirim Notifikasi WA (tugas 084) dari nomor WA Gateway showroom saat
 * sistem mencatat kejadian di WaNotificationCatalog.
 *
 * Pemicu hanya mendaftarkan pekerjaan ke DeferredEmailQueue (antrean
 * "setelah request selesai" yang juga dipakai email pembayaran): pesan baru
 * dikirim setelah semua commit selesai dan respons sudah terkirim, lalu
 * datanya dibaca ulang dari database. Kejadian yang statusnya sudah tidak
 * cocok (mis. pembayaran yang di-rollback) tidak dikirim. Tidak ada yang
 * pernah melempar ke pemicu: gangguan WhatsApp tidak boleh menggagalkan
 * pembayaran.
 *
 * Pesan dikirim hanya bila: kejadian dinyalakan pemilik untuk showroom itu,
 * paket showroom termasuk WA Gateway, dan tujuannya dicentang. Setiap
 * percobaan dicatat di showroom_wa_messages (terkirim / gagal / dilewati);
 * kejadian + tujuan + sumber yang sudah terkirim tidak dikirim lagi.
 */
class ShowroomWaNotifier
{
    private const PAID_STATUSES = ['dp_paid', 'paid', 'completed'];

    private ShowroomWaNotificationRepository $notifications;

    private TransactionRepository $transactions;

    private AffiliateApplicationRepository $applications;

    private ShowroomWaGatewayService $gateway;

    private WahaClient $waha;

    private DeferredEmailQueue $queue;

    public function __construct(
        ShowroomWaNotificationRepository $notifications,
        TransactionRepository $transactions,
        AffiliateApplicationRepository $applications,
        ShowroomWaGatewayService $gateway,
        WahaClient $waha,
        DeferredEmailQueue $queue
    ) {
        $this->notifications = $notifications;
        $this->transactions = $transactions;
        $this->applications = $applications;
        $this->gateway = $gateway;
        $this->waha = $waha;
        $this->queue = $queue;
    }

    /** Kejadian transaksi (transaction.*); dicek ulang setelah request selesai. */
    public function transaction(string $eventKey, int $transactionId): void
    {
        $this->later(fn () => $this->sendTransaction($eventKey, $transactionId));
    }

    public function applicationSubmitted(int $applicationId): void
    {
        $this->later(fn () => $this->sendApplication('affiliate.application_submitted', $applicationId, ''));
    }

    public function applicationApproved(int $applicationId, string $referralCode): void
    {
        $this->later(fn () => $this->sendApplication('affiliate.application_approved', $applicationId, $referralCode));
    }

    public function commissionAccrued(int $ledgerId): void
    {
        $this->later(fn () => $this->sendCommission($ledgerId));
    }

    /**
     * Visit Dealer (visit.scheduled / visit.visited). $sourceId membedakan
     * jadwal yang diubah ("{id}@{waktu}"), supaya jadwal baru dikirim lagi.
     */
    public function dealerVisit(string $eventKey, int $visitId, string $sourceId): void
    {
        $this->later(fn () => $this->sendDealerVisit($eventKey, $visitId, $sourceId));
    }

    public function settlementPaid(int $settlementId): void
    {
        $this->later(fn () => $this->sendSettlement($settlementId));
    }

    private function later(callable $job): void
    {
        try {
            $this->queue->defer(static function () use ($job): void {
                try {
                    $job();
                } catch (Throwable $exception) {
                    error_log('[wa] notifikasi WA gagal diproses: ' . $exception->getMessage());
                }
            });
        } catch (Throwable $exception) {
            error_log('[wa] notifikasi WA gagal didaftarkan: ' . $exception->getMessage());
        }
    }

    private function sendTransaction(string $eventKey, int $transactionId): void
    {
        $transaction = $this->transactions->findById($transactionId);
        if (! $transaction || ! self::transactionStillMatches($eventKey, $transaction)) {
            return;
        }
        $showroomId = (int) ($transaction['showroom_id'] ?? 0);
        if ($showroomId <= 0) {
            return;
        }

        $affiliate = (int) ($transaction['affiliate_id'] ?? 0) > 0
            ? $this->notifications->affiliateContact((int) $transaction['affiliate_id'])
            : null;
        $status = (string) ($transaction['transaction_status'] ?? '');
        $nominal = match ($eventKey) {
            'transaction.booking_fee_paid', 'transaction.booking_fee_proof_submitted' => ($transaction['payment_type'] ?? null) === 'dp'
                ? (int) ($transaction['dp_amount'] ?? 0)
                : (int) ($transaction['car_price'] ?? 0),
            'transaction.completion_proof_submitted' => (int) ($transaction['remaining_amount'] ?? 0),
            'transaction.paid_in_full' => (int) ($transaction['completion_amount'] ?? 0) > 0
                ? (int) $transaction['completion_amount']
                : (int) ($transaction['car_price'] ?? 0),
            default => 0,
        };

        $values = [
            'nama_showroom' => (string) ($transaction['showroom_name'] ?? ''),
            'kode_transaksi' => (string) ($transaction['transaction_code'] ?? ('#' . $transactionId)),
            'nama_pembeli' => (string) ($transaction['buyer_name'] ?? ''),
            'mobil' => self::carName($transaction),
            'harga' => self::money($transaction['car_price'] ?? null),
            'nominal' => self::money($nominal),
            'sisa' => self::money(in_array($status, ['paid', 'completed'], true) ? 0 : ($transaction['remaining_amount'] ?? null)),
            'nama_marketing' => (string) ($affiliate['name'] ?? $transaction['affiliate_name'] ?? ''),
            'alasan' => (string) ($transaction['return_reason'] ?? ''),
        ];

        // Bukti transfer bisa dikirim ulang setelah ditolak: setiap kiriman
        // bukti punya sumbernya sendiri, jadi pesannya tidak dianggap ganda.
        $sourceId = match ($eventKey) {
            'transaction.booking_fee_proof_submitted' => $transactionId . ':' . (string) ($transaction['manual_transfer_submitted_at'] ?? ''),
            'transaction.completion_proof_submitted' => $transactionId . ':' . (string) ($transaction['completion_transfer_submitted_at'] ?? ''),
            default => (string) $transactionId,
        };

        $this->deliver($showroomId, $eventKey, 'transaction', $sourceId, $values, [
            WaNotificationCatalog::RECIPIENT_SHOWROOM => ['link' => self::hostUrl('seller', '/seller/transactions/' . $transactionId)],
            WaNotificationCatalog::RECIPIENT_AFFILIATE => [
                'phone' => $affiliate['phone_number'] ?? null,
                'link' => self::hostUrl('affiliate', '/affiliate'),
                'missing' => $affiliate === null ? null : 'Nomor HP marketing belum diisi.',
            ],
        ]);
    }

    private function sendApplication(string $eventKey, int $applicationId, string $referralCode): void
    {
        $application = $this->applications->findById($applicationId);
        $expected = $eventKey === 'affiliate.application_approved' ? 'approved' : 'pending';
        if (! $application || ($application['status'] ?? null) !== $expected) {
            return;
        }
        $showroomId = (int) ($application['showroom_id'] ?? 0);
        $showroom = $showroomId > 0 ? $this->notifications->showroomContact($showroomId) : null;
        if ($showroom === null) {
            return;
        }

        $this->deliver($showroomId, $eventKey, 'affiliate_application', (string) $applicationId, [
            'nama_showroom' => (string) ($showroom['name'] ?? ''),
            'nama_pendaftar' => (string) ($application['name'] ?? ''),
            'nomor_pendaftar' => self::readablePhone((string) ($application['phone_number'] ?? '')),
            'nama_marketing' => (string) ($application['name'] ?? ''),
            'kode_marketing' => $referralCode,
        ], [
            WaNotificationCatalog::RECIPIENT_SHOWROOM => ['link' => self::hostUrl('seller', '/seller/affiliates')],
            WaNotificationCatalog::RECIPIENT_AFFILIATE => [
                'phone' => $application['phone_number'] ?? null,
                'link' => self::hostUrl('affiliate', '/affiliate'),
                'missing' => 'Nomor WA pendaftar kosong.',
            ],
        ]);
    }

    private function sendCommission(int $ledgerId): void
    {
        $ledger = $this->notifications->commissionLedger($ledgerId);
        if (! $ledger || ($ledger['entry_type'] ?? null) !== 'accrual') {
            return;
        }
        $transaction = (int) ($ledger['transaction_id'] ?? 0) > 0 ? $this->transactions->findById((int) $ledger['transaction_id']) : null;
        $showroomId = (int) ($ledger['showroom_id'] ?? 0) ?: (int) ($transaction['showroom_id'] ?? 0);
        $affiliate = $this->notifications->affiliateContact((int) ($ledger['affiliate_id'] ?? 0));
        $showroom = $showroomId > 0 ? $this->notifications->showroomContact($showroomId) : null;
        if ($showroom === null || $affiliate === null) {
            return;
        }

        $this->deliver($showroomId, 'affiliate.commission_accrued', 'affiliate_commission_ledger', (string) $ledgerId, [
            'nama_showroom' => (string) ($showroom['name'] ?? ''),
            'kode_transaksi' => (string) ($transaction['transaction_code'] ?? '-'),
            'mobil' => $transaction ? self::carName($transaction) : '',
            'nama_marketing' => (string) ($affiliate['name'] ?? ''),
            'komisi' => self::money($ledger['commission_amount'] ?? $ledger['amount'] ?? null),
        ], [
            WaNotificationCatalog::RECIPIENT_SHOWROOM => ['link' => self::hostUrl('seller', '/seller/affiliate-commissions')],
            WaNotificationCatalog::RECIPIENT_AFFILIATE => [
                'phone' => $affiliate['phone_number'] ?? null,
                'link' => self::hostUrl('affiliate', '/affiliate/ledger'),
                'missing' => 'Nomor HP marketing belum diisi.',
            ],
        ]);
    }

    private function sendSettlement(int $settlementId): void
    {
        $settlement = $this->notifications->settlementBatch($settlementId);
        if (! $settlement || ($settlement['status'] ?? null) !== 'settled') {
            return;
        }
        $affiliate = $this->notifications->affiliateContact((int) ($settlement['affiliate_id'] ?? 0));
        $showroomId = $affiliate ? $this->notifications->mainShowroomIdForSeller((int) ($affiliate['seller_user_id'] ?? 0)) : null;
        $showroom = $showroomId ? $this->notifications->showroomContact($showroomId) : null;
        if ($showroom === null || $affiliate === null) {
            return;
        }

        $this->deliver((int) $showroomId, 'affiliate.commission_paid', 'affiliate_settlement', (string) $settlementId, [
            'nama_showroom' => (string) ($showroom['name'] ?? ''),
            'nama_marketing' => (string) ($affiliate['name'] ?? ''),
            'komisi' => self::money($settlement['requested_amount'] ?? null),
        ], [
            WaNotificationCatalog::RECIPIENT_AFFILIATE => [
                'phone' => $affiliate['phone_number'] ?? null,
                'link' => self::hostUrl('affiliate', '/affiliate/settlements'),
                'missing' => 'Nomor HP marketing belum diisi.',
            ],
        ]);
    }

    private function sendDealerVisit(string $eventKey, int $visitId, string $sourceId): void
    {
        $visit = $this->notifications->dealerVisit($visitId);
        $expected = $eventKey === 'visit.scheduled' ? 'scheduled' : 'visited';
        if (! $visit || ($visit['visit_status'] ?? null) !== $expected) {
            return;
        }
        // Jadwal sudah diubah lagi sebelum pesan ini terkirim: yang terbaru menyusul.
        if ($eventKey === 'visit.scheduled' && $sourceId !== $visitId . '@' . preg_replace('/\D+/', '', (string) ($visit['scheduled_at'] ?? ''))) {
            return;
        }
        $affiliate = (int) ($visit['affiliate_id'] ?? 0) > 0 ? $this->notifications->affiliateContact((int) $visit['affiliate_id']) : null;
        $car = trim(implode(' ', array_filter([(string) ($visit['brand_name'] ?? ''), (string) ($visit['model_name'] ?? ''), (string) ($visit['sub_model_name'] ?? '')])));
        $when = DealerVisitTime::label($eventKey === 'visit.scheduled' ? ($visit['scheduled_at'] ?? null) : ($visit['visited_at'] ?? null));

        $this->deliver((int) $visit['showroom_id'], $eventKey, 'dealer_visit', $sourceId, [
            'nama_pelanggan' => (string) ($visit['customer_name'] ?? ''),
            'nomor_pelanggan' => (string) ($visit['customer_phone'] ?? ''),
            'mobil' => $car !== '' ? $car : 'mobil',
            'waktu_kunjungan' => $when,
            'nama_marketing' => (string) ($affiliate['name'] ?? ''),
        ], [
            WaNotificationCatalog::RECIPIENT_SHOWROOM => ['link' => self::hostUrl('seller', '/seller/customers?tab=visit')],
            WaNotificationCatalog::RECIPIENT_AFFILIATE => [
                'phone' => $affiliate['phone_number'] ?? null,
                'link' => self::hostUrl('affiliate', '/affiliate/pelanggan?tab=visit'),
                'missing' => $affiliate !== null ? 'Nomor HP marketing belum diisi.' : null,
            ],
        ]);
    }

    /**
     * @param array<string, string> $values isian pesan yang sama untuk semua tujuan
     * @param array<string, array{phone?: ?string, link?: string, missing?: ?string}> $targets per tujuan:
     *        nomor (showroom: dibaca dari profil), link halaman, dan alasan bila nomornya kosong
     */
    private function deliver(int $showroomId, string $eventKey, string $sourceType, string $sourceId, array $values, array $targets): void
    {
        $event = WaNotificationCatalog::event($eventKey);
        $setting = $event ? $this->notifications->setting($showroomId, $eventKey) : null;
        if ($event === null || $setting === null || ! $setting['is_enabled']) {
            return;
        }
        $showroom = $this->notifications->showroomContact($showroomId);
        if ($showroom === null || ! $this->gateway->allowsShowroom($showroom)) {
            return;
        }
        $recipients = array_values(array_intersect($setting['recipients'], array_keys($event['recipients'])));
        if ($recipients === []) {
            return;
        }
        $values['nama_showroom'] = ($values['nama_showroom'] ?? '') !== '' ? $values['nama_showroom'] : (string) ($showroom['name'] ?? '');

        $connected = null;
        $checkedConnection = false;
        foreach ($recipients as $recipient) {
            if ($this->notifications->hasSent($showroomId, $eventKey, $recipient, $sourceType, $sourceId)) {
                continue;
            }
            $target = $targets[$recipient] ?? null;
            if ($target === null) {
                continue;
            }
            if ($recipient === WaNotificationCatalog::RECIPIENT_SHOWROOM) {
                $phone = self::phone((string) ($showroom['phone_number'] ?? '')) ?: self::phone((string) ($showroom['owner_phone_number'] ?? ''));
                $missing = 'Nomor WA showroom belum diisi di Showroom Saya.';
            } else {
                if (! array_key_exists('missing', $target) || $target['missing'] === null) {
                    continue; // kejadian ini tidak punya marketing (mis. pembeli datang sendiri)
                }
                $phone = self::phone((string) ($target['phone'] ?? ''));
                $missing = (string) $target['missing'];
            }

            $template = $setting['templates'][$recipient] ?? $event['templates'][$recipient] ?? '';
            $text = WaNotificationCatalog::render($template, $values + ['link' => (string) ($target['link'] ?? '')]);
            $log = [
                'showroom_id' => $showroomId,
                'event_key' => $eventKey,
                'recipient_key' => $recipient,
                'recipient_phone' => $phone !== '' ? $phone : null,
                'source_type' => $sourceType,
                'source_id' => $sourceId,
                'message_text' => $text,
            ];
            if ($text === '') {
                continue;
            }
            if ($phone === '') {
                $this->notifications->logMessage($log + ['status' => 'skipped', 'error_message' => $missing]);
                continue;
            }

            if (! $checkedConnection) {
                $connected = $this->connectedPhone($showroomId);
                $checkedConnection = true;
            }
            if ($connected === null) {
                $this->notifications->logMessage($log + ['status' => 'failed', 'error_message' => 'WhatsApp showroom belum tersambung di WA Gateway.']);
                continue;
            }

            try {
                $messageId = $this->waha->sendText(ShowroomWaGatewayService::sessionName($showroomId), $phone, $text);
                $this->notifications->logMessage($log + ['status' => 'sent', 'provider_message_id' => $messageId]);
            } catch (Throwable $exception) {
                $this->notifications->logMessage($log + ['status' => 'failed', 'error_message' => 'Layanan WhatsApp tidak bisa dihubungi saat pesan dikirim.']);
            }
        }
    }

    /** Nomor tersambung ('' bila nomornya tidak terbaca), atau null bila tidak tersambung / WAHA mati. */
    private function connectedPhone(int $showroomId): ?string
    {
        try {
            return $this->gateway->connectedPhone($showroomId);
        } catch (Throwable $exception) {
            return null;
        }
    }

    private static function transactionStillMatches(string $eventKey, array $transaction): bool
    {
        $status = (string) ($transaction['transaction_status'] ?? '');

        return match ($eventKey) {
            'transaction.booking_fee_paid' => in_array($status, self::PAID_STATUSES, true) && ($transaction['payment_type'] ?? null) === 'dp',
            'transaction.booking_fee_proof_submitted' => $status === 'pending_payment' && trim((string) ($transaction['manual_transfer_proof_path'] ?? '')) !== '',
            'transaction.completion_proof_submitted' => $status === 'dp_paid' && trim((string) ($transaction['completion_transfer_proof_path'] ?? '')) !== '',
            'transaction.paid_in_full' => in_array($status, ['paid', 'completed'], true),
            'transaction.completed' => $status === 'completed',
            'transaction.returned' => $status === 'returned',
            default => false,
        };
    }

    /** "0812-3456 7890" / "+62 812..." -> "6281234567890"; '' bila terlalu pendek. */
    private static function phone(string $value): string
    {
        $phone = CustomerContactService::normalizePhone($value);

        return strlen($phone) >= 9 && strlen($phone) <= 20 ? $phone : '';
    }

    /** Nomor untuk dibaca di pesan: 6281234567890 -> 081234567890. */
    private static function readablePhone(string $value): string
    {
        $phone = self::phone($value);

        return str_starts_with($phone, '62') ? '0' . substr($phone, 2) : $phone;
    }

    private static function carName(array $transaction): string
    {
        $name = trim(implode(' ', array_filter([
            trim((string) ($transaction['brand_name'] ?? '')),
            trim((string) ($transaction['model_name'] ?? '')),
            trim((string) ($transaction['car_sub_model_name'] ?? '')),
        ])));

        return $name !== '' ? $name : 'mobil';
    }

    private static function money($value): string
    {
        if ($value === null || $value === '') {
            return '';
        }

        return 'Rp' . number_format((float) $value, 0, ',', '.');
    }

    /** Alamat lengkap di host peran (showroom.carlynk.id, ...) bila sudah diatur. */
    private static function hostUrl(string $role, string $path): string
    {
        $host = trim((string) config('app.role_hosts.' . $role, ''));
        if ($host === '') {
            return rtrim((string) config('app.url', ''), '/') . '/' . ltrim($path, '/');
        }
        $scheme = parse_url((string) config('app.url', ''), PHP_URL_SCHEME) ?: 'https';

        return $scheme . '://' . $host . '/' . ltrim($path, '/');
    }
}
