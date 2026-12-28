<?php

declare(strict_types=1);

namespace App\Modules\Showrooms\Services;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Modules\CustomerContacts\Services\CustomerContactService;
use App\Modules\Showrooms\Policies\ShowroomPolicy;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Repositories\ShowroomWaNotificationRepository;
use App\Modules\Showrooms\Support\WaNotificationCatalog;

/**
 * Pengaturan Notifikasi WA di halaman WA Gateway (khusus pemilik showroom,
 * per showroom/cabang): kejadian mana yang aktif, tujuannya, dan teks
 * pesannya, plus riwayat kirim. Daftar kejadian dari WaNotificationCatalog;
 * kejadian tanpa pengaturan = mati. Menyimpan hanya untuk paket yang
 * termasuk WA Gateway.
 */
final class ShowroomWaNotificationSettingsService
{
    private const MESSAGE_LIMIT = 30;

    private ShowroomRepository $showrooms;

    private ShowroomWaNotificationRepository $notifications;

    private ShowroomWaGatewayService $gateway;

    public function __construct(ShowroomRepository $showrooms, ShowroomWaNotificationRepository $notifications, ShowroomWaGatewayService $gateway)
    {
        $this->showrooms = $showrooms;
        $this->notifications = $notifications;
        $this->gateway = $gateway;
    }

    public function settings(array $user, int $showroomId): array
    {
        $this->ownedShowroom($user, $showroomId);

        return $this->describe($showroomId, $this->notifications->settingsFor($showroomId));
    }

    /**
     * Mengganti semua pengaturan showroom ini. $input['settings'] = daftar
     * { event_key, is_enabled, recipients: [...], templates: { tujuan: teks } }.
     * Kejadian yang tidak dikirim kembali mati; teks kosong atau sama dengan
     * teks awal = memakai teks awal.
     */
    public function update(array $user, int $showroomId, array $input): array
    {
        $showroom = $this->ownedShowroom($user, $showroomId);
        if (! $this->gateway->allowsShowroom($showroom)) {
            throw new ForbiddenException(ShowroomWaGatewayService::LOCKED_MESSAGE);
        }

        $rows = $input['settings'] ?? null;
        if (! is_array($rows) || ! array_is_list($rows)) {
            throw new ValidationException(['settings' => 'Daftar pengaturan notifikasi tidak valid.']);
        }

        $settings = [];
        $errors = [];
        foreach ($rows as $index => $row) {
            $eventKey = is_array($row) ? (string) ($row['event_key'] ?? '') : '';
            $event = WaNotificationCatalog::event($eventKey);
            if ($event === null) {
                $errors['settings.' . $index] = 'Kejadian notifikasi tidak dikenal.';
                continue;
            }
            if (isset($settings[$eventKey])) {
                $errors['settings.' . $index] = 'Kejadian "' . $event['label'] . '" terkirim dua kali.';
                continue;
            }

            $allowed = array_keys($event['recipients']);
            $recipients = array_values(array_unique(array_filter(
                is_array($row['recipients'] ?? null) ? $row['recipients'] : [],
                static fn ($recipient): bool => is_string($recipient) && in_array($recipient, $allowed, true)
            )));
            usort($recipients, static fn (string $a, string $b): int => array_search($a, $allowed, true) <=> array_search($b, $allowed, true));
            $enabled = filter_var($row['is_enabled'] ?? false, FILTER_VALIDATE_BOOLEAN);
            if ($enabled && $recipients === []) {
                $errors['settings.' . $index] = 'Pilih minimal satu tujuan untuk "' . $event['label'] . '".';
                continue;
            }

            $templates = [];
            foreach (is_array($row['templates'] ?? null) ? $row['templates'] : [] as $recipient => $text) {
                if (! is_string($recipient) || ! in_array($recipient, $allowed, true) || ! is_string($text)) {
                    continue;
                }
                $text = self::cleanTemplate($text);
                if (mb_strlen($text) > WaNotificationCatalog::TEMPLATE_MAX) {
                    $errors['settings.' . $index] = 'Teks pesan "' . $event['label'] . '" paling panjang ' . WaNotificationCatalog::TEMPLATE_MAX . ' huruf.';
                    continue 2;
                }
                if ($text !== '' && $text !== $event['templates'][$recipient]) {
                    $templates[$recipient] = $text;
                }
            }

            $settings[$eventKey] = ['is_enabled' => $enabled, 'recipients' => $recipients, 'templates' => $templates];
        }

        if ($errors !== []) {
            throw new ValidationException($errors);
        }

        // Kejadian yang mati tanpa tujuan dan tanpa teks sendiri tidak perlu disimpan.
        $settings = array_filter($settings, static fn (array $setting): bool => $setting['is_enabled'] || $setting['recipients'] !== [] || $setting['templates'] !== []);
        $this->notifications->replaceSettings($showroomId, $settings);

        return $this->describe($showroomId, $this->notifications->settingsFor($showroomId));
    }

    public function messages(array $user, int $showroomId): array
    {
        $this->ownedShowroom($user, $showroomId);
        $labels = [];
        foreach (WaNotificationCatalog::events() as $event) {
            $labels[$event['key']] = $event;
        }

        return array_map(static function (array $row) use ($labels): array {
            $event = $labels[(string) $row['event_key']] ?? null;

            return [
                'id' => (int) $row['id'],
                'event_key' => (string) $row['event_key'],
                'event_label' => $event['label'] ?? (string) $row['event_key'],
                'recipient_key' => (string) $row['recipient_key'],
                'recipient_label' => $event['recipients'][(string) $row['recipient_key']] ?? (string) $row['recipient_key'],
                'recipient_phone' => $row['recipient_phone'] !== null ? (string) $row['recipient_phone'] : null,
                'message_text' => (string) $row['message_text'],
                'status' => (string) $row['status'],
                'error_message' => $row['error_message'] !== null ? (string) $row['error_message'] : null,
                'created_at' => (string) $row['created_at'],
            ];
        }, $this->notifications->recentMessages($showroomId, self::MESSAGE_LIMIT));
    }

    private function describe(int $showroomId, array $saved): array
    {
        $contact = $this->notifications->showroomContact($showroomId);
        $showroomPhone = CustomerContactService::normalizePhone((string) ($contact['phone_number'] ?? ''))
            ?: CustomerContactService::normalizePhone((string) ($contact['owner_phone_number'] ?? ''));

        $events = [];
        foreach (WaNotificationCatalog::events() as $event) {
            $setting = $saved[$event['key']] ?? null;
            $recipients = [];
            foreach ($event['recipients'] as $key => $label) {
                $recipients[] = ['key' => $key, 'label' => $label];
            }
            $placeholders = [];
            foreach ($event['placeholders'] as $key) {
                $placeholders[] = ['key' => $key, 'label' => WaNotificationCatalog::PLACEHOLDERS[$key] ?? $key];
            }
            $templates = [];
            foreach ($event['templates'] as $recipient => $default) {
                $templates[$recipient] = $setting['templates'][$recipient] ?? $default;
            }

            $events[] = [
                'key' => $event['key'],
                'group' => $event['group'],
                'group_label' => WaNotificationCatalog::GROUPS[$event['group']] ?? $event['group'],
                'label' => $event['label'],
                'description' => $event['description'],
                'recipients' => $recipients,
                'placeholders' => $placeholders,
                'default_templates' => $event['templates'],
                'is_enabled' => (bool) ($setting['is_enabled'] ?? false),
                'selected_recipients' => array_values(array_intersect($setting['recipients'] ?? [], array_keys($event['recipients']))),
                'templates' => $templates,
            ];
        }

        return [
            'events' => $events,
            'showroom_phone' => $showroomPhone !== '' ? $showroomPhone : null,
            'template_max' => WaNotificationCatalog::TEMPLATE_MAX,
        ];
    }

    private static function cleanTemplate(string $text): string
    {
        $text = str_replace(["\r\n", "\r"], "\n", $text);
        $text = preg_replace('/[\x00-\x09\x0B-\x1F\x7F]+/u', ' ', $text) ?? '';
        $text = preg_replace("/\n{3,}/", "\n\n", $text) ?? '';

        return trim($text);
    }

    private function ownedShowroom(array $user, int $showroomId): array
    {
        $showroom = $this->showrooms->findById($showroomId);
        if ($showroom === null) {
            throw new NotFoundException('Showroom tidak ditemukan.');
        }
        ShowroomPolicy::ensureOwnedByUser($showroom, $user);

        return $showroom;
    }
}
