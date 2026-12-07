<?php

declare(strict_types=1);

namespace App\Modules\Email\Services;

use App\Infrastructure\Mail\MailMessage;
use App\Modules\Admin\Services\WebConfigService;
use App\Modules\Email\Support\EmailLayout;
use App\Modules\Transactions\Repositories\TransactionRepository;
use Throwable;

/**
 * Email pembayaran Booking Fee (transaksi mobil) untuk pembeli dan penjual.
 *
 * Semua method queue*() hanya mendaftarkan pekerjaan ke DeferredEmailQueue.
 * Saat pekerjaan dijalankan (setelah request selesai), transaksi dibaca ulang
 * dari database dan email hanya dikirim kalau statusnya masih cocok dengan
 * kejadian yang dikabarkan. Kejadian yang sama tidak dikirim dua kali ke
 * penerima yang sama (lihat EmailDispatchService::dispatchOnce()).
 *
 * Pengguna tanpa email (mis. pembeli offline yang hanya punya username)
 * dilewati.
 */
class TransactionPaymentEmailService
{
    public const AWAITING_PAYMENT = 'transaction_awaiting_payment';
    public const PAID = 'transaction_paid';
    public const PROOF_SUBMITTED = 'transaction_proof_submitted';
    public const PROOF_REJECTED = 'transaction_proof_rejected';
    public const EXPIRED = 'transaction_expired';
    public const CANCELLED = 'transaction_cancelled';

    private const SOURCE_TYPE = 'transaction';

    private const PAID_STATUSES = ['dp_paid', 'paid', 'completed'];

    private const METHOD_LABELS = [
        'bca_va' => 'Virtual Account BCA',
        'bni_va' => 'Virtual Account BNI',
        'bri_va' => 'Virtual Account BRI',
        'mandiri_va' => 'Mandiri Bill Payment',
        'permata_va' => 'Virtual Account Permata',
        'qris' => 'QRIS',
        'gopay' => 'GoPay',
        'shopeepay' => 'ShopeePay',
        'manual_transfer' => 'Transfer manual ke rekening showroom',
        'offline_payment' => 'Pembayaran langsung di showroom',
    ];

    private TransactionRepository $transactions;

    private EmailDispatchService $dispatcher;

    private DeferredEmailQueue $queue;

    private ?WebConfigService $webConfig;

    public function __construct(
        TransactionRepository $transactions,
        EmailDispatchService $dispatcher,
        DeferredEmailQueue $queue,
        ?WebConfigService $webConfig = null
    ) {
        $this->transactions = $transactions;
        $this->dispatcher = $dispatcher;
        $this->queue = $queue;
        $this->webConfig = $webConfig;
    }

    /**
     * Tagihan Booking Fee baru dibuat. $session adalah payment_session yang
     * dikembalikan TransactionService::create() (nomor VA, kode QR, dsb.).
     */
    public function queueAwaitingPayment(int $transactionId, array $session): void
    {
        $this->queue->defer(function () use ($transactionId, $session): void {
            $transaction = $this->transactions->findById($transactionId);
            if (! $transaction || ($transaction['transaction_status'] ?? null) !== 'pending_payment') {
                return;
            }

            $orderId = trim((string) ($session['provider_order_id'] ?? ''));
            $this->sendAwaitingPayment($transaction, $session, $orderId !== '' ? $orderId : (string) $transactionId);
        });
    }

    /**
     * Dipanggil setiap kali status transaksi berubah. Hanya status yang
     * relevan untuk email yang diproses.
     */
    public function queueStatusChanged(int $transactionId, string $status): void
    {
        if (in_array($status, ['dp_paid', 'paid'], true)) {
            $this->queue->defer(function () use ($transactionId): void {
                $transaction = $this->transactions->findById($transactionId);
                if ($transaction && in_array($transaction['transaction_status'] ?? null, self::PAID_STATUSES, true)) {
                    $this->sendPaid($transaction);
                }
            });

            return;
        }

        if ($status === 'expired' || $status === 'cancelled') {
            $this->queue->defer(function () use ($transactionId, $status): void {
                $transaction = $this->transactions->findById($transactionId);
                if ($transaction && ($transaction['transaction_status'] ?? null) === $status) {
                    $status === 'expired' ? $this->sendExpired($transaction) : $this->sendCancelled($transaction);
                }
            });
        }
    }

    public function queueProofSubmitted(int $transactionId): void
    {
        $this->queue->defer(function () use ($transactionId): void {
            $transaction = $this->transactions->findById($transactionId);
            if (! $transaction
                || ($transaction['transaction_status'] ?? null) !== 'pending_payment'
                || trim((string) ($transaction['manual_transfer_proof_path'] ?? '')) === ''
                || trim((string) ($transaction['manual_transfer_submitted_at'] ?? '')) === '') {
                return;
            }

            $this->sendProofSubmitted($transaction);
        });
    }

    public function queueProofRejected(int $transactionId): void
    {
        $this->queue->defer(function () use ($transactionId): void {
            $transaction = $this->transactions->findById($transactionId);
            if (! $transaction
                || trim((string) ($transaction['manual_transfer_rejected_at'] ?? '')) === ''
                || trim((string) ($transaction['manual_transfer_proof_path'] ?? '')) !== '') {
                return;
            }

            $this->sendProofRejected($transaction);
        });
    }

    private function sendAwaitingPayment(array $transaction, array $session, string $orderId): void
    {
        $layout = $this->layout();
        $id = (int) $transaction['id'];
        $method = (string) ($session['payment_method'] ?? $transaction['payment_method'] ?? '');
        $amount = $session['gross_amount'] ?? $transaction['dp_amount'] ?? 0;
        $paymentData = is_array($session['payment_data'] ?? null) ? $session['payment_data'] : [];

        $rows = $this->transactionRows($transaction);
        $rows['Booking Fee'] = EmailLayout::rupiah($amount);
        $rows['Metode pembayaran'] = $this->methodLabel($method);
        $after = [];

        if ($method === 'manual_transfer') {
            $rows['Rekening tujuan'] = $this->showroomAccount($transaction);
            $after[] = 'Setelah transfer, unggah bukti transfer di halaman transaksi. Showroom akan memeriksa mutasi rekening lalu mengonfirmasi pembayaran Anda.';
        } elseif (trim((string) ($paymentData['va_number'] ?? '')) !== '') {
            $rows['Nomor Virtual Account'] = (string) $paymentData['va_number'];
        } elseif (trim((string) ($paymentData['bill_key'] ?? '')) !== '') {
            $rows['Kode perusahaan'] = (string) ($paymentData['biller_code'] ?? '-');
            $rows['Kode pembayaran'] = (string) $paymentData['bill_key'];
        } else {
            $after[] = 'Buka halaman transaksi untuk menampilkan kode QR atau melanjutkan pembayaran di aplikasi.';
        }

        $expiresAt = $session['expires_at'] ?? $transaction['expires_at'] ?? null;
        if ($expiresAt !== null && trim((string) $expiresAt) !== '') {
            $rows['Bayar sebelum'] = EmailLayout::dateTime((string) $expiresAt);
        }

        $this->send(
            $layout,
            $transaction['buyer_email'] ?? null,
            $transaction['buyer_name'] ?? '',
            sprintf('Selesaikan pembayaran Booking Fee %s', $this->carName($transaction)),
            [
                'paragraphs' => [sprintf(
                    'Pesanan Booking Fee Anda untuk %s di %s sudah dibuat. Selesaikan pembayaran sebelum batas waktu supaya mobil tetap dipesan untuk Anda.',
                    $this->carName($transaction),
                    $this->showroomName($transaction)
                )],
                'rows' => $rows,
                'action' => ['label' => 'Lihat transaksi', 'url' => EmailLayout::url('/buyer/transactions/' . $id)],
                'after' => $after,
                'note' => 'Jika Anda tidak merasa memesan, abaikan email ini. Pesanan yang tidak dibayar akan batal otomatis.',
            ],
            self::AWAITING_PAYMENT,
            $id . ':' . $orderId,
            (int) ($transaction['buyer_user_id'] ?? 0)
        );
    }

    private function sendPaid(array $transaction): void
    {
        $layout = $this->layout();
        $id = (int) $transaction['id'];
        $amount = $transaction['payment_type'] === 'dp' ? ($transaction['dp_amount'] ?? 0) : ($transaction['car_price'] ?? 0);
        $rows = $this->transactionRows($transaction);
        $rows['Jumlah dibayar'] = EmailLayout::rupiah($amount);
        $rows['Metode pembayaran'] = $this->methodLabel((string) ($transaction['payment_method'] ?? ''));
        $rows['Waktu pembayaran'] = EmailLayout::dateTime($transaction['paid_at'] ?? null);

        $this->send(
            $layout,
            $transaction['buyer_email'] ?? null,
            $transaction['buyer_name'] ?? '',
            sprintf('Pembayaran Booking Fee %s berhasil', $this->carName($transaction)),
            [
                'paragraphs' => [sprintf(
                    'Pembayaran Booking Fee Anda untuk %s sudah kami terima. Mobil ini sekarang dipesan untuk Anda. Showroom %s akan menghubungi Anda untuk langkah selanjutnya.',
                    $this->carName($transaction),
                    $this->showroomName($transaction)
                )],
                'rows' => $rows,
                'action' => ['label' => 'Lihat transaksi', 'url' => EmailLayout::url('/buyer/transactions/' . $id)],
                'note' => 'Simpan email ini sebagai bukti pembayaran Anda.',
            ],
            self::PAID,
            (string) $id,
            (int) ($transaction['buyer_user_id'] ?? 0)
        );

        // Penjual yang mencatat pembayaran offline sendiri tidak perlu diberi
        // tahu soal pembayaran yang baru saja ia catat.
        if (($transaction['payment_method'] ?? null) === 'offline_payment') {
            return;
        }

        $sellerRows = $this->transactionRows($transaction);
        $sellerRows['Pembeli'] = $this->buyerLabel($transaction);
        $sellerRows['Jumlah dibayar'] = EmailLayout::rupiah($amount);
        $sellerRows['Metode pembayaran'] = $this->methodLabel((string) ($transaction['payment_method'] ?? ''));
        $sellerRows['Waktu pembayaran'] = EmailLayout::dateTime($transaction['paid_at'] ?? null);

        $this->send(
            $layout,
            $transaction['seller_email'] ?? null,
            $transaction['seller_name'] ?? '',
            sprintf('Booking Fee %s sudah dibayar', $this->carName($transaction)),
            [
                'paragraphs' => [sprintf(
                    'Pembeli sudah membayar Booking Fee untuk %s. Mobil ini sekarang berstatus dipesan. Silakan hubungi pembeli untuk melanjutkan proses.',
                    $this->carName($transaction)
                )],
                'rows' => $sellerRows,
                'action' => ['label' => 'Lihat transaksi', 'url' => EmailLayout::url('/seller/transactions/' . $id)],
            ],
            self::PAID,
            (string) $id,
            (int) ($transaction['seller_user_id'] ?? 0)
        );
    }

    private function sendProofSubmitted(array $transaction): void
    {
        $id = (int) $transaction['id'];
        $rows = $this->transactionRows($transaction);
        $rows['Pembeli'] = $this->buyerLabel($transaction);
        $rows['Booking Fee'] = EmailLayout::rupiah($transaction['dp_amount'] ?? 0);
        $rows['Bukti diunggah'] = EmailLayout::dateTime($transaction['manual_transfer_submitted_at'] ?? null);
        $note = trim((string) ($transaction['manual_transfer_note'] ?? ''));
        if ($note !== '') {
            $rows['Catatan pembeli'] = $note;
        }

        $this->send(
            $this->layout(),
            $transaction['seller_email'] ?? null,
            $transaction['seller_name'] ?? '',
            sprintf('Bukti transfer Booking Fee %s menunggu pemeriksaan', $this->carName($transaction)),
            [
                'paragraphs' => [
                    sprintf('Pembeli sudah mengunggah bukti transfer Booking Fee untuk %s.', $this->carName($transaction)),
                    'Cocokkan dengan mutasi rekening showroom, lalu konfirmasi atau tolak bukti tersebut di halaman transaksi.',
                ],
                'rows' => $rows,
                'action' => ['label' => 'Periksa bukti transfer', 'url' => EmailLayout::url('/seller/transactions/' . $id)],
            ],
            self::PROOF_SUBMITTED,
            $id . ':' . (string) $transaction['manual_transfer_submitted_at'],
            (int) ($transaction['seller_user_id'] ?? 0)
        );
    }

    private function sendProofRejected(array $transaction): void
    {
        $id = (int) $transaction['id'];
        $rows = $this->transactionRows($transaction);
        $rows['Alasan penolakan'] = trim((string) ($transaction['manual_transfer_rejected_reason'] ?? '')) ?: '-';
        $rows['Rekening tujuan'] = $this->showroomAccount($transaction);

        $this->send(
            $this->layout(),
            $transaction['buyer_email'] ?? null,
            $transaction['buyer_name'] ?? '',
            sprintf('Bukti transfer Booking Fee %s ditolak', $this->carName($transaction)),
            [
                'paragraphs' => [sprintf(
                    'Showroom %s belum bisa menerima bukti transfer Booking Fee Anda untuk %s.',
                    $this->showroomName($transaction),
                    $this->carName($transaction)
                )],
                'rows' => $rows,
                'action' => ['label' => 'Unggah ulang bukti transfer', 'url' => EmailLayout::url('/buyer/transactions/' . $id)],
                'after' => ['Pesanan Anda masih menunggu pembayaran. Periksa alasan di atas, lalu unggah bukti transfer yang benar.'],
            ],
            self::PROOF_REJECTED,
            $id . ':' . (string) $transaction['manual_transfer_rejected_at'],
            (int) ($transaction['buyer_user_id'] ?? 0)
        );
    }

    private function sendExpired(array $transaction): void
    {
        $id = (int) $transaction['id'];

        $this->send(
            $this->layout(),
            $transaction['buyer_email'] ?? null,
            $transaction['buyer_name'] ?? '',
            sprintf('Pesanan Booking Fee %s kedaluwarsa', $this->carName($transaction)),
            [
                'paragraphs' => [
                    sprintf('Batas waktu pembayaran Booking Fee untuk %s sudah lewat, jadi pesanan ini dibatalkan otomatis.', $this->carName($transaction)),
                    'Tidak ada dana yang ditarik untuk pesanan ini. Jika masih berminat, Anda bisa memesan ulang selama mobilnya masih tersedia.',
                ],
                'rows' => $this->transactionRows($transaction),
                'action' => ['label' => 'Lihat transaksi', 'url' => EmailLayout::url('/buyer/transactions/' . $id)],
            ],
            self::EXPIRED,
            (string) $id,
            (int) ($transaction['buyer_user_id'] ?? 0)
        );
    }

    private function sendCancelled(array $transaction): void
    {
        $id = (int) $transaction['id'];
        $layout = $this->layout();
        $rows = $this->transactionRows($transaction);

        $this->send(
            $layout,
            $transaction['buyer_email'] ?? null,
            $transaction['buyer_name'] ?? '',
            sprintf('Pesanan Booking Fee %s dibatalkan', $this->carName($transaction)),
            [
                'paragraphs' => [sprintf('Pesanan Booking Fee Anda untuk %s sudah dibatalkan.', $this->carName($transaction))],
                'rows' => $rows,
                'action' => ['label' => 'Lihat transaksi', 'url' => EmailLayout::url('/buyer/transactions/' . $id)],
                'note' => 'Jika pembatalan ini tidak Anda kenali, hubungi showroom.',
            ],
            self::CANCELLED,
            (string) $id,
            (int) ($transaction['buyer_user_id'] ?? 0)
        );

        $sellerRows = $rows;
        $sellerRows['Pembeli'] = $this->buyerLabel($transaction);

        $this->send(
            $layout,
            $transaction['seller_email'] ?? null,
            $transaction['seller_name'] ?? '',
            sprintf('Pesanan Booking Fee %s dibatalkan', $this->carName($transaction)),
            [
                'paragraphs' => [sprintf(
                    'Pesanan Booking Fee untuk %s sudah dibatalkan. Listing mobil ini kembali tayang.',
                    $this->carName($transaction)
                )],
                'rows' => $sellerRows,
                'action' => ['label' => 'Lihat transaksi', 'url' => EmailLayout::url('/seller/transactions/' . $id)],
            ],
            self::CANCELLED,
            (string) $id,
            (int) ($transaction['seller_user_id'] ?? 0)
        );
    }

    private function send(
        EmailLayout $layout,
        $email,
        $name,
        string $subject,
        array $content,
        string $templateKey,
        string $sourceId,
        int $userId
    ): void {
        $email = trim((string) $email);
        if ($email === '') {
            return;
        }

        $content['greeting_name'] = (string) $name;

        try {
            [$text, $html] = $layout->render($content);
            $message = new MailMessage($email, (string) $name, $subject, $text, $html);
        } catch (Throwable $exception) {
            error_log(sprintf('[email] %s transaksi %s tidak dibuat: %s', $templateKey, $sourceId, $exception->getMessage()));

            return;
        }

        $this->dispatcher->dispatchOnce($message, [
            'template_key' => $templateKey,
            'user_id' => $userId > 0 ? $userId : null,
            'source_type' => self::SOURCE_TYPE,
            'source_id' => $sourceId,
        ]);
    }

    private function transactionRows(array $transaction): array
    {
        return [
            'Kode transaksi' => (string) ($transaction['transaction_code'] ?? '-'),
            'Mobil' => $this->carName($transaction),
            'Showroom' => $this->showroomName($transaction),
        ];
    }

    private function carName(array $transaction): string
    {
        $name = trim(trim((string) ($transaction['brand_name'] ?? '')) . ' ' . trim((string) ($transaction['model_name'] ?? '')));

        return $name !== '' ? $name : 'mobil pesanan Anda';
    }

    private function showroomName(array $transaction): string
    {
        $name = trim((string) ($transaction['showroom_name'] ?? ''));

        return $name !== '' ? $name : 'showroom';
    }

    private function buyerLabel(array $transaction): string
    {
        $name = trim((string) ($transaction['buyer_name'] ?? ''));

        return $name !== '' ? $name : '-';
    }

    private function showroomAccount(array $transaction): string
    {
        $number = trim((string) ($transaction['showroom_bank_account_number'] ?? ''));
        if ($number === '') {
            return 'lihat di halaman transaksi';
        }

        $bank = trim((string) ($transaction['showroom_bank_type'] ?? ''));
        $holder = trim((string) ($transaction['showroom_bank_account_name'] ?? ''));

        return trim($bank . ' ' . $number) . ($holder !== '' ? ' a.n. ' . $holder : '');
    }

    private function methodLabel(string $method): string
    {
        return self::METHOD_LABELS[$method] ?? ($method !== '' ? strtoupper(str_replace('_', ' ', $method)) : '-');
    }

    private function layout(): EmailLayout
    {
        return EmailLayout::forBrand($this->webConfig);
    }
}
