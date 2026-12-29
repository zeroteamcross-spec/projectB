<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Repositories;

use PDO;
use Throwable;

/**
 * Notifikasi WA per showroom (lihat WaNotificationCatalog): pengaturan
 * pemilik (showroom_wa_notification_settings), riwayat kirim
 * (showroom_wa_messages), dan bacaan kecil yang dibutuhkan untuk mengisi
 * pesan (nomor showroom, marketing, komisi). Bacaan dari tabel modul lain
 * di sini hanya SELECT.
 */
class ShowroomWaNotificationRepository
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    /**
     * @return array<string, array{is_enabled: bool, recipients: list<string>, templates: array<string, string>}> event_key => pengaturan
     */
    public function settingsFor(int $showroomId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT event_key, is_enabled, recipients_json, templates_json
             FROM showroom_wa_notification_settings WHERE showroom_id = :showroom_id ORDER BY event_key'
        );
        $stmt->execute(['showroom_id' => $showroomId]);
        $settings = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $settings[(string) $row['event_key']] = self::mapSetting($row);
        }

        return $settings;
    }

    /** @return array{is_enabled: bool, recipients: list<string>, templates: array<string, string>}|null */
    public function setting(int $showroomId, string $eventKey): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT event_key, is_enabled, recipients_json, templates_json
             FROM showroom_wa_notification_settings WHERE showroom_id = :showroom_id AND event_key = :event_key LIMIT 1'
        );
        $stmt->execute(['showroom_id' => $showroomId, 'event_key' => $eventKey]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? self::mapSetting($row) : null;
    }

    /**
     * Mengganti semua pengaturan showroom ini.
     *
     * @param array<string, array{is_enabled: bool, recipients: list<string>, templates: array<string, string>}> $settings
     */
    public function replaceSettings(int $showroomId, array $settings): void
    {
        $now = date('Y-m-d H:i:s');
        $startedTransaction = ! $this->pdo->inTransaction();
        if ($startedTransaction) {
            $this->pdo->beginTransaction();
        }

        try {
            $this->pdo->prepare('DELETE FROM showroom_wa_notification_settings WHERE showroom_id = :showroom_id')
                ->execute(['showroom_id' => $showroomId]);
            $insert = $this->pdo->prepare(
                'INSERT INTO showroom_wa_notification_settings
                    (showroom_id, event_key, is_enabled, recipients_json, templates_json, created_at, updated_at)
                 VALUES (:showroom_id, :event_key, :is_enabled, :recipients_json, :templates_json, :created_at, :updated_at)'
            );
            foreach ($settings as $eventKey => $setting) {
                $insert->execute([
                    'showroom_id' => $showroomId,
                    'event_key' => $eventKey,
                    'is_enabled' => $setting['is_enabled'] ? 1 : 0,
                    'recipients_json' => json_encode(array_values($setting['recipients'])),
                    'templates_json' => $setting['templates'] === [] ? null : json_encode((object) $setting['templates'], JSON_UNESCAPED_UNICODE),
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
            if ($startedTransaction) {
                $this->pdo->commit();
            }
        } catch (Throwable $exception) {
            if ($startedTransaction && $this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $exception;
        }
    }

    /** Pesan untuk kejadian + tujuan + sumber ini sudah pernah terkirim. */
    public function hasSent(int $showroomId, string $eventKey, string $recipientKey, string $sourceType, string $sourceId): bool
    {
        $stmt = $this->pdo->prepare(
            "SELECT 1 FROM showroom_wa_messages
             WHERE showroom_id = :showroom_id AND event_key = :event_key AND recipient_key = :recipient_key
             AND source_type = :source_type AND source_id = :source_id AND status = 'sent' LIMIT 1"
        );
        $stmt->execute([
            'showroom_id' => $showroomId,
            'event_key' => $eventKey,
            'recipient_key' => $recipientKey,
            'source_type' => $sourceType,
            'source_id' => $sourceId,
        ]);

        return $stmt->fetchColumn() !== false;
    }

    public function logMessage(array $row): void
    {
        $this->pdo->prepare(
            'INSERT INTO showroom_wa_messages
                (showroom_id, event_key, recipient_key, recipient_phone, source_type, source_id, message_text, status, error_message, provider_message_id, created_at)
             VALUES (:showroom_id, :event_key, :recipient_key, :recipient_phone, :source_type, :source_id, :message_text, :status, :error_message, :provider_message_id, :created_at)'
        )->execute([
            'showroom_id' => (int) $row['showroom_id'],
            'event_key' => (string) $row['event_key'],
            'recipient_key' => (string) $row['recipient_key'],
            'recipient_phone' => $row['recipient_phone'] ?? null,
            'source_type' => (string) $row['source_type'],
            'source_id' => (string) $row['source_id'],
            'message_text' => (string) $row['message_text'],
            'status' => (string) $row['status'],
            'error_message' => isset($row['error_message']) ? mb_substr((string) $row['error_message'], 0, 255) : null,
            'provider_message_id' => isset($row['provider_message_id']) ? mb_substr((string) $row['provider_message_id'], 0, 191) : null,
            'created_at' => $row['created_at'] ?? date('Y-m-d H:i:s'),
        ]);
    }

    /** @return list<array> pesan terbaru showroom ini, paling baru di atas */
    public function recentMessages(int $showroomId, int $limit): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, event_key, recipient_key, recipient_phone, message_text, status, error_message, created_at
             FROM showroom_wa_messages WHERE showroom_id = :showroom_id
             ORDER BY created_at DESC, id DESC LIMIT ' . max(1, min(100, $limit))
        );
        $stmt->execute(['showroom_id' => $showroomId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    /** Showroom dengan nomor WA-nya dan nomor pemiliknya; null bila tidak ada. */
    public function showroomContact(int $showroomId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT sh.id, sh.user_id, sh.name, sh.phone_number, sh.selected_plan_name, owner.phone_number AS owner_phone_number
             FROM showrooms AS sh
             LEFT JOIN users AS owner ON owner.id = sh.user_id AND owner.deleted_at IS NULL
             WHERE sh.id = :id AND sh.deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['id' => $showroomId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Showroom utama (paling awal) pemilik ini; dipakai untuk kejadian tingkat pemilik. */
    public function mainShowroomIdForSeller(int $sellerUserId): ?int
    {
        $stmt = $this->pdo->prepare(
            'SELECT id FROM showrooms WHERE user_id = :user_id AND deleted_at IS NULL ORDER BY created_at ASC, id ASC LIMIT 1'
        );
        $stmt->execute(['user_id' => $sellerUserId]);
        $id = $stmt->fetchColumn();

        return $id !== false ? (int) $id : null;
    }

    /** Marketing dengan nama dan nomor HP akunnya; null bila tidak ada. */
    public function affiliateContact(int $affiliateId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT a.id, a.user_id, a.seller_user_id, a.referral_code, u.name, u.phone_number
             FROM affiliates AS a
             LEFT JOIN users AS u ON u.id = a.user_id AND u.deleted_at IS NULL
             WHERE a.id = :id AND a.deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['id' => $affiliateId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    /** Visit Dealer: satu kunjungan beserta mobilnya (null bila sudah dihapus). */
    public function dealerVisit(int $visitId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT v.id, v.showroom_id, v.affiliate_id, v.visit_status, v.customer_name, v.customer_phone,
                    v.scheduled_at, v.visited_at, c.brand_name, c.model_name, c.sub_model_name
             FROM dealer_visits AS v
             LEFT JOIN cars AS c ON c.id = v.car_id
             WHERE v.id = :id AND v.deleted_at IS NULL LIMIT 1'
        );
        $stmt->execute(['id' => $visitId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function commissionLedger(int $ledgerId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, affiliate_id, transaction_id, seller_user_id, showroom_id, entry_type, commission_amount, amount
             FROM affiliate_commission_ledgers WHERE id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $ledgerId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    public function settlementBatch(int $settlementId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, affiliate_id, requested_amount, status FROM affiliate_settlement_batches WHERE id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $settlementId]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }

    private static function mapSetting(array $row): array
    {
        $recipients = json_decode((string) ($row['recipients_json'] ?? ''), true);
        $templates = json_decode((string) ($row['templates_json'] ?? ''), true);

        return [
            'is_enabled' => (int) ($row['is_enabled'] ?? 0) === 1,
            'recipients' => is_array($recipients) ? array_values(array_filter($recipients, 'is_string')) : [],
            'templates' => is_array($templates) ? array_filter($templates, 'is_string') : [],
        ];
    }
}
