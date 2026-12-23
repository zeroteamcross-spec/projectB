<?php

declare(strict_types=1);

namespace App\Modules\Partners\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Infrastructure\Storage\TransferProofFile;
use App\Infrastructure\Storage\WebpUpload;
use App\Modules\Auth\Policies\AuthPolicy;
use App\Modules\Email\Services\PartnerPayoutEmailService;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\Notifications\Services\NotificationService;
use App\Modules\Partners\Repositories\PartnerAdminRepository;
use DateTimeImmutable;
use PDOException;
use Throwable;

/**
 * Menu admin "Mitra Carlynk" (docs/RANCANGAN_MITRA_CARLYNK.md bagian 6):
 * Daftar Mitra dengan Nonaktifkan/Aktifkan, semua komisi, dan pencairan.
 *
 * Pencairan (D1, D2, K5): setiap Senin admin mentransfer komisi yang belum
 * ditransfer dan tercatat sampai Minggu 23.59 WIB, bila jumlahnya minimal
 * Rp50.000, lalu menandai "Sudah ditransfer" dengan bukti. Mitra mendapat
 * notifikasi dan email (K8).
 */
class PartnerAdminService
{
    private const LIST_LIMIT = 500;

    private const BANK_MASTER_KEY = 'payments.banks';

    private PartnerAdminRepository $repository;

    private MasterDataRepository $masters;

    private StorageServiceInterface $storage;

    private ?NotificationService $notifications;

    private ?PartnerPayoutEmailService $emails;

    public function __construct(
        PartnerAdminRepository $repository,
        MasterDataRepository $masters,
        StorageServiceInterface $storage,
        ?NotificationService $notifications = null,
        ?PartnerPayoutEmailService $emails = null
    ) {
        $this->repository = $repository;
        $this->masters = $masters;
        $this->storage = $storage;
        $this->notifications = $notifications;
        $this->emails = $emails;
    }

    /** Daftar Mitra, dengan pencarian nama, kode, email, atau nomor WhatsApp. */
    public function partners(?array $actor, array $filters): array
    {
        AuthPolicy::requireAdmin($actor);
        $status = in_array($filters['status'] ?? '', ['active', 'inactive'], true) ? (string) $filters['status'] : '';
        $search = mb_substr(trim((string) ($filters['search'] ?? '')), 0, 100);

        return array_map(fn (array $row): array => $this->serializePartner($row) + [
            'showrooms_registered' => (int) $row['showrooms_registered'],
            'showrooms_paid' => (int) $row['showrooms_paid'],
            'commission' => [
                'total' => (int) round((float) $row['commission_total']),
                'ready' => (int) round((float) $row['commission_ready']),
                'paid_out' => (int) round((float) $row['commission_paid_out']),
            ],
        ], $this->repository->listPartners($search, $status, self::LIST_LIMIT));
    }

    /** Detail satu Mitra: data diri, rekening, showroom bawaan, komisi, dan transfer. */
    public function partner(?array $actor, int $partnerId): array
    {
        AuthPolicy::requireAdmin($actor);
        $partner = $this->requirePartner($partnerId);

        return $this->serializePartner($partner) + [
            'showrooms' => array_map(static fn (array $row): array => [
                'id' => (int) $row['id'],
                'user_id' => (int) $row['user_id'],
                'name' => (string) $row['name'],
                'slug' => $row['slug'],
                'city_name' => $row['city_name'],
                'registered_at' => $row['created_at'],
                'payment_status' => $row['first_paid_at'] !== null ? 'paid' : 'unpaid',
                'paid_at' => $row['first_paid_at'],
                'commission_amount' => $row['commission_amount'] !== null ? (int) round((float) $row['commission_amount']) : null,
            ], $this->repository->partnerShowrooms($partnerId, self::LIST_LIMIT)),
            'commissions' => array_map([$this, 'serializeLedger'], $this->repository->listLedgers('', $partnerId, '', self::LIST_LIMIT)),
            'payouts' => array_map([$this, 'serializePayout'], $this->repository->listPayouts($partnerId, self::LIST_LIMIT)),
        ];
    }

    /**
     * Nonaktif: link tidak mencatat showroom baru, komisi yang sudah tercatat
     * dan showroom bawaan yang dikunci sebelumnya tetap memberi komisi, dan
     * Mitra tetap bisa masuk (K6, K11).
     */
    public function setStatus(?array $actor, int $partnerId, $status): array
    {
        AuthPolicy::requireAdmin($actor);
        if (! in_array($status, ['active', 'inactive'], true)) {
            throw new ValidationException(['status' => 'Status Mitra harus aktif atau nonaktif.']);
        }
        $this->requirePartner($partnerId);
        $this->repository->setStatus($partnerId, $status, date('Y-m-d H:i:s'));

        return $this->serializePartner($this->requirePartner($partnerId));
    }

    /** Semua komisi Mitra, bisa disaring status, Mitra, dan kata kunci. */
    public function commissions(?array $actor, array $filters): array
    {
        AuthPolicy::requireAdmin($actor);
        $status = in_array($filters['status'] ?? '', ['accrued', 'paid_out'], true) ? (string) $filters['status'] : '';
        $partnerId = max(0, (int) ($filters['partner_id'] ?? 0));
        $search = mb_substr(trim((string) ($filters['search'] ?? '')), 0, 100);

        return array_map([$this, 'serializeLedger'], $this->repository->listLedgers($status, $partnerId, $search, self::LIST_LIMIT));
    }

    /**
     * Daftar pencairan minggu ini: Mitra dengan komisi belum ditransfer dari
     * sebelum Senin 00.00 (sampai Minggu 23.59). Yang di bawah Rp50.000
     * ditampilkan terpisah dan ikut minggu berikutnya.
     */
    public function payoutCandidates(?array $actor, ?DateTimeImmutable $now = null): array
    {
        AuthPolicy::requireAdmin($actor);
        $cutoff = self::payoutCutoff($now ?? new DateTimeImmutable('now'));
        $ready = [];
        $below = [];

        $noBank = [];

        foreach ($this->repository->payoutCandidates($cutoff->format('Y-m-d H:i:s')) as $row) {
            $amount = (int) round((float) $row['amount']);
            $item = [
                'partner_id' => (int) $row['id'],
                'full_name' => (string) $row['full_name'],
                'referral_code' => (string) $row['referral_code'],
                'status' => (string) $row['status'],
                'email' => $row['email'],
                'phone_number' => (string) $row['phone_number'],
                'ledger_count' => (int) $row['ledger_count'],
                'amount' => $amount,
                'oldest_accrued_at' => $row['oldest_accrued_at'],
            ] + $this->bankFields($row);
            if ($amount < PartnerService::PAYOUT_MINIMUM) {
                $below[] = $item;
            } elseif (! $item['has_bank_account']) {
                // Daftar tanpa rekening: komisinya menunggu sampai Mitra
                // mengisi rekening di Profil.
                $noBank[] = $item;
            } else {
                $ready[] = $item;
            }
        }

        return [
            'cutoff_at' => $cutoff->format('Y-m-d H:i:s'),
            'period_end' => $cutoff->modify('-1 day')->format('Y-m-d'),
            'minimum' => PartnerService::PAYOUT_MINIMUM,
            'ready' => $ready,
            'missing_bank_account' => $noBank,
            'below_minimum' => $below,
        ];
    }

    /**
     * "Sudah ditransfer": mencatat transfer komisi satu Mitra beserta
     * buktinya. $data['expected_amount'] adalah jumlah yang dilihat admin;
     * bila komisinya berubah sejak halaman dibuka, transfer tidak dicatat.
     */
    public function createPayout(?array $actor, array $data, ?DateTimeImmutable $now = null): array
    {
        $admin = AuthPolicy::requireAdmin($actor);
        $partnerId = (int) ($data['partner_id'] ?? 0);
        $partner = $this->requirePartner($partnerId);
        if (! PartnerService::hasBankAccount($partner)) {
            throw new ValidationException(['partner_id' => 'Mitra ini belum mengisi rekening di Profil, jadi komisinya belum bisa ditransfer.']);
        }
        $expected = $data['expected_amount'] ?? null;
        if (! is_numeric($expected) || (int) $expected <= 0) {
            throw new ValidationException(['expected_amount' => 'Jumlah transfer tidak terbaca. Muat ulang halaman.']);
        }
        $note = mb_substr(trim((string) ($data['note'] ?? '')), 0, 255);
        $moment = $now ?? new DateTimeImmutable('now');
        $cutoff = self::payoutCutoff($moment)->format('Y-m-d H:i:s');
        $transferredAt = $moment->format('Y-m-d H:i:s');

        // Bukti berupa gambar disimpan sebagai .webp tanpa mengaburkan tulisannya.
        $proof = WebpUpload::convert($data['proof'], null, WebpUpload::PROOF)['file'];
        $stored = $this->storage->storeUploadedFile($proof, 'partner-payouts/' . $partnerId);
        $pdo = $this->repository->pdo();

        try {
            $pdo->beginTransaction();
            $ledgers = $this->repository->lockPayableLedgers($partnerId, $cutoff);
            $amount = (int) round(array_sum(array_column($ledgers, 'commission_amount')));

            if ($ledgers === [] || $amount !== (int) $expected) {
                throw new ValidationException(['expected_amount' => 'Komisi Mitra ini berubah sejak halaman dibuka. Muat ulang halaman, lalu periksa lagi jumlahnya.']);
            }
            if ($amount < PartnerService::PAYOUT_MINIMUM) {
                throw new ValidationException(['expected_amount' => 'Komisi Mitra ini belum mencapai Rp50.000, jadi ikut pencairan minggu berikutnya.']);
            }

            $payoutId = $this->repository->createPayout([
                'partner_id' => $partnerId,
                'amount' => $amount,
                'ledger_count' => count($ledgers),
                'cutoff_at' => $cutoff,
                'bank_type' => (string) $partner['bank_type'],
                'bank_name' => $this->bankName((string) $partner['bank_type']),
                'bank_account_number' => (string) $partner['bank_account_number'],
                'bank_account_name' => (string) $partner['bank_account_name'],
                'proof_path' => $stored['file_path'],
                'note' => $note !== '' ? $note : null,
                'transferred_at' => $transferredAt,
                'transferred_by' => (int) $admin['id'],
            ]);

            if ($this->repository->markLedgersPaidOut(array_column($ledgers, 'id'), $payoutId, $transferredAt) !== count($ledgers)) {
                throw new ValidationException(['expected_amount' => 'Komisi Mitra ini baru saja ditransfer admin lain. Muat ulang halaman.']);
            }

            $pdo->commit();
        } catch (Throwable $exception) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            $this->storage->delete($stored['file_path']);

            throw $exception;
        }

        $payout = $this->repository->findPayout($payoutId) ?? [];
        $this->notifyPartner($partner, $payout);
        if ($this->emails !== null) {
            try {
                $this->emails->queueTransferred($payoutId);
            } catch (Throwable $exception) {
                error_log('[partners] payout email ' . $payoutId . ' failed: ' . $exception->getMessage());
            }
        }

        return $this->serializePayout($payout);
    }

    /** Riwayat transfer semua Mitra (menu Pencairan). */
    public function payouts(?array $actor): array
    {
        AuthPolicy::requireAdmin($actor);

        return array_map([$this, 'serializePayout'], $this->repository->listPayouts(0, self::LIST_LIMIT));
    }

    /** Bukti transfer: hanya admin dan Mitra penerima transfer itu. */
    public function payoutProof(?array $user, int $payoutId): array
    {
        $user = AuthPolicy::requireUser($user);
        $payout = $this->repository->findPayout($payoutId);
        if (! $payout) {
            throw new NotFoundException('Bukti transfer tidak ditemukan.');
        }
        $isAdmin = in_array($user['role'] ?? null, ['admin', 'super_admin'], true);
        $isOwner = ($user['role'] ?? null) === PartnerService::ROLE && (int) $payout['partner_user_id'] === (int) $user['id'];
        if (! $isAdmin && ! $isOwner) {
            throw new ForbiddenException('Bukti transfer ini bukan milik Anda.');
        }

        return TransferProofFile::read($this->storage, $payout['proof_path'] ?? null, 'bukti-transfer-komisi-' . $payoutId);
    }

    /**
     * "Dibawa oleh Mitra" di detail showroom admin. Data Mitra yang belum
     * tersedia di server (tabel belum dibuat) tidak menggagalkan halaman.
     */
    public function partnerForShowroom(int $showroomId): ?array
    {
        try {
            $partner = $this->repository->partnerForShowroom($showroomId);
        } catch (PDOException $exception) {
            return null;
        }

        return $partner ? [
            'id' => (int) $partner['id'],
            'full_name' => (string) $partner['full_name'],
            'referral_code' => (string) $partner['referral_code'],
            'status' => (string) $partner['status'],
        ] : null;
    }

    /** Senin 00.00 minggu ini (hari ini bila Senin): komisi sebelum itu ikut pencairan. */
    public static function payoutCutoff(DateTimeImmutable $now): DateTimeImmutable
    {
        $today = $now->setTime(0, 0);

        return $now->format('N') === '1' ? $today : $today->modify('last monday');
    }

    private function notifyPartner(array $partner, array $payout): void
    {
        if ($this->notifications === null || $payout === []) {
            return;
        }

        try {
            $this->notifications->createOnce([
                'user_id' => (int) $partner['user_id'],
                'role' => PartnerService::ROLE,
                'type' => 'partner_payout_transferred',
                'title' => 'Komisi sudah ditransfer',
                'body' => sprintf(
                    'Komisi %s sudah ditransfer ke rekening %s %s a.n. %s. Bukti transfernya bisa dilihat di halaman Komisi.',
                    PartnerCommissionService::rupiah((float) $payout['amount']),
                    $payout['bank_name'],
                    $payout['bank_account_number'],
                    $payout['bank_account_name']
                ),
                'data' => ['payout_id' => (int) $payout['id'], 'amount' => (int) round((float) $payout['amount'])],
                'link_url' => '/mitra/komisi',
                'icon_key' => 'settlement',
                'priority' => 'normal',
                'source_type' => 'partner_payout',
                'source_id' => (string) $payout['id'],
            ]);
        } catch (Throwable $exception) {
            error_log('[partners] payout notification ' . ($payout['id'] ?? '?') . ' failed: ' . $exception->getMessage());
        }
    }

    private function requirePartner(int $partnerId): array
    {
        $partner = $partnerId > 0 ? $this->repository->findPartner($partnerId) : null;
        if (! $partner) {
            throw new NotFoundException('Mitra tidak ditemukan.');
        }

        return $partner;
    }

    private function serializePartner(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'user_id' => (int) $row['user_id'],
            'full_name' => (string) $row['full_name'],
            'email' => $row['email'] ?? null,
            'referral_code' => (string) $row['referral_code'],
            'phone_number' => (string) $row['phone_number'],
            'city_name' => (string) $row['city_name'],
        ] + $this->bankFields($row) + [
            'status' => (string) $row['status'],
            'total_clicks' => (int) $row['total_clicks'],
            'created_at' => $row['created_at'] ?? null,
        ];
    }

    /** Rekening Mitra; null semua bila belum diisi (daftar tanpa rekening). */
    private function bankFields(array $row): array
    {
        $hasBank = PartnerService::hasBankAccount($row);

        return [
            'bank_type' => $hasBank ? (string) $row['bank_type'] : null,
            'bank_name' => $hasBank ? $this->bankName((string) $row['bank_type']) : null,
            'bank_account_number' => $hasBank ? (string) $row['bank_account_number'] : null,
            'bank_account_name' => $hasBank ? (string) $row['bank_account_name'] : null,
            'has_bank_account' => $hasBank,
        ];
    }

    private function serializeLedger(array $row): array
    {
        $type = (string) $row['commission_type'];
        $value = (float) $row['commission_value_snapshot'];

        return [
            'id' => (int) $row['id'],
            'partner_id' => (int) $row['partner_id'],
            'partner_name' => $row['partner_name'] ?? null,
            'partner_referral_code' => $row['partner_referral_code'] ?? null,
            'showroom_id' => (int) $row['showroom_id'],
            'showroom_name' => $row['showroom_name'] ?? null,
            'showroom_user_id' => isset($row['showroom_user_id']) ? (int) $row['showroom_user_id'] : null,
            'subscription_payment_id' => (int) $row['subscription_payment_id'],
            'plan_name' => $row['plan_name'],
            'plan_billing_period' => $row['plan_billing_period'],
            'base_amount' => (int) round((float) $row['base_amount']),
            'commission_type' => $type,
            'commission_value' => $type === 'flat' ? (int) round($value) : $value,
            'commission_amount' => (int) round((float) $row['commission_amount']),
            'status' => (string) $row['ledger_status'],
            'payout_id' => $row['payout_id'] !== null ? (int) $row['payout_id'] : null,
            'accrued_at' => $row['accrued_at'],
        ];
    }

    private function serializePayout(array $row): array
    {
        if ($row === []) {
            return [];
        }

        return [
            'id' => (int) $row['id'],
            'partner_id' => (int) $row['partner_id'],
            'partner_name' => $row['partner_name'] ?? null,
            'partner_referral_code' => $row['partner_referral_code'] ?? null,
            'amount' => (int) round((float) $row['amount']),
            'ledger_count' => (int) $row['ledger_count'],
            'cutoff_at' => $row['cutoff_at'],
            'bank_name' => (string) $row['bank_name'],
            'bank_account_number' => (string) $row['bank_account_number'],
            'bank_account_name' => (string) $row['bank_account_name'],
            'note' => $row['note'] ?? null,
            'transferred_at' => $row['transferred_at'],
            'transferred_by_name' => $row['transferred_by_name'] ?? null,
            'proof_url' => '/api/partner-payouts/' . (int) $row['id'] . '/proof',
        ];
    }

    private function bankName(string $slug): string
    {
        $master = $this->masters->findByKey(self::BANK_MASTER_KEY);
        $data = $master ? json_decode((string) ($master['data_json'] ?? ''), true) : null;
        foreach (is_array($data['banks'] ?? null) ? $data['banks'] : [] as $bank) {
            if (is_array($bank) && strtolower(trim((string) ($bank['slug'] ?? ''))) === strtolower($slug)) {
                return (string) ($bank['bank_name'] ?? $slug);
            }
        }

        return $slug;
    }
}
