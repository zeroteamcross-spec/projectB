<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Services\AffiliateService;
use PDO;
use Tests\TestCase;

/**
 * Saklar "Alihkan chat ke Showroom" di menu Marketing (2026-12-28). Menyala:
 * link marketing memberi nomor WhatsApp showroom (atau nomor pemilik bila
 * showroom belum punya nomor) dan tidak lagi mengirim nomor marketing ke
 * pembeli. Mati: seperti sebelumnya, nomor marketing.
 */
class AffiliateChatToShowroomTest extends TestCase
{
    public function run(): void
    {
        $this->offKeepsTheMarketingNumber();
        $this->onSendsTheShowroomNumber();
        $this->onFallsBackToTheOwnerNumber();
        $this->onlyTheOwnerCanSwitchIt();
        $this->cannotSwitchOnWithoutAnyShowroomNumber();
        $this->theMainShowroomHoldsTheSwitch();
    }

    private function offKeepsTheMarketingNumber(): void
    {
        [, $service] = $this->services();

        $result = $service->validateCode('andi', 'showroom-a');
        $this->assertSame('0813 1111', $result['contact_whatsapp']);
        $this->assertSame(false, $result['chat_to_showroom']);
        $this->assertSame('0813 1111', $result['affiliate']['phone_number']);
    }

    private function onSendsTheShowroomNumber(): void
    {
        [, $service] = $this->services();

        $settings = $service->updateChatSettings($this->seller(1), true);
        $this->assertSame(['is_chat_to_showroom' => true, 'showroom_whatsapp' => '0821 0000'], $settings);

        $result = $service->validateCode('andi', 'showroom-a');
        $this->assertSame('0821 0000', $result['contact_whatsapp'], 'Chat ke nomor showroom.');
        $this->assertSame(true, $result['chat_to_showroom']);
        $this->assertSame(null, $result['affiliate']['phone_number'], 'Nomor marketing tidak dikirim ke pembeli.');
        $this->assertSame(10, $result['affiliate_id'], 'Marketingnya tetap dikenali untuk komisi dan Data Pelanggan.');

        // Showroom lain tidak ikut terpengaruh.
        $other = $service->validateCode('budi', 'showroom-b');
        $this->assertSame('0814 2222', $other['contact_whatsapp']);
        $this->assertSame(false, $other['chat_to_showroom']);

        $this->assertSame(['is_chat_to_showroom' => false, 'showroom_whatsapp' => '0821 0000'], $service->updateChatSettings($this->seller(1), false));
        $this->assertSame('0813 1111', $service->validateCode('andi', 'showroom-a')['contact_whatsapp'], 'Dimatikan lagi: kembali ke nomor marketing.');
    }

    private function onFallsBackToTheOwnerNumber(): void
    {
        [$pdo, $service] = $this->services();
        $pdo->exec("UPDATE showrooms SET phone_number = '' WHERE id = 100");

        $this->assertSame('0811', $service->updateChatSettings($this->seller(1), true)['showroom_whatsapp']);
        $this->assertSame('0811', $service->validateCode('andi', 'showroom-a')['contact_whatsapp'], 'Showroom tanpa nomor memakai nomor pemilik.');
    }

    private function onlyTheOwnerCanSwitchIt(): void
    {
        [$pdo, $service] = $this->services();

        foreach (['affiliate_admin', 'seller_staff', 'buyer'] as $role) {
            $this->expectException(ForbiddenException::class, function () use ($service, $role): void {
                $service->updateChatSettings(['id' => 21, 'role' => $role], true);
            });
        }
        $this->assertSame(0, (int) $pdo->query('SELECT is_affiliate_chat_to_showroom FROM showrooms WHERE id = 100')->fetchColumn());
    }

    private function cannotSwitchOnWithoutAnyShowroomNumber(): void
    {
        [$pdo, $service] = $this->services();
        $pdo->exec("UPDATE showrooms SET phone_number = NULL WHERE id = 100");
        $pdo->exec("UPDATE users SET phone_number = '' WHERE id = 1");

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->updateChatSettings($this->seller(1), true);
        }, 'is_chat_to_showroom');
        $this->assertSame(['is_chat_to_showroom' => false, 'showroom_whatsapp' => null], $service->updateChatSettings($this->seller(1), false), 'Mematikan tetap boleh.');
    }

    private function theMainShowroomHoldsTheSwitch(): void
    {
        [$pdo, $service] = $this->services();
        // Cabang yang dibuat belakangan tidak memegang saklar.
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, phone_number, created_at) VALUES
            (200, 1, 'showroom-a-cabang', 'Cabang A', '0899 9999', '2026-06-01 00:00:00')");

        $service->updateChatSettings($this->seller(1), true);
        $this->assertSame(1, (int) $pdo->query('SELECT is_affiliate_chat_to_showroom FROM showrooms WHERE id = 100')->fetchColumn());
        $this->assertSame(0, (int) $pdo->query('SELECT is_affiliate_chat_to_showroom FROM showrooms WHERE id = 200')->fetchColumn());

        $context = (new AffiliateRepository($pdo))->findPublicContextByReferralCode('andi', 1);
        $this->assertSame(1, (int) ($context['showroom_is_affiliate_chat_to_showroom'] ?? 0));
        $this->assertSame('0821 0000', $service->validateCode('andi', 'showroom-a')['contact_whatsapp']);
    }

    private function seller(int $id): array
    {
        return ['id' => $id, 'role' => 'seller', 'account_status' => 'active', 'is_approved' => 1];
    }

    /**
     * Showroom A (#100, pemilik #1, nomor 0821 0000) dengan marketing Andi
     * (#10), showroom B (#300, pemilik #2) dengan marketing Budi (#11).
     *
     * @return array{0: PDO, 1: AffiliateService}
     */
    private function services(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, name TEXT, email TEXT, role TEXT, phone_number TEXT,
            account_status TEXT DEFAULT \'active\', is_approved INTEGER DEFAULT 1, deleted_at TEXT
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, name TEXT, address TEXT,
            phone_number TEXT, header_logo_url TEXT, header_color TEXT, icon_url TEXT,
            tab_title TEXT, instagram_url TEXT, facebook_url TEXT, youtube_url TEXT, tiktok_url TEXT, city_name TEXT, is_active INTEGER DEFAULT 1, is_affiliate_chat_to_showroom INTEGER NOT NULL DEFAULT 0,
            created_at TEXT, updated_at TEXT, deleted_at TEXT
        )');
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT,
            commission_type TEXT, commission_percent REAL, commission_flat REAL,
            total_clicks INTEGER, total_transactions INTEGER, total_commission REAL,
            status TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT,
            UNIQUE (seller_user_id, referral_code)
        )');
        $pdo->exec("INSERT INTO users (id, name, email, role, phone_number) VALUES
            (1, 'Pemilik A', 'a@example.test', 'seller', '0811'),
            (2, 'Pemilik B', 'b@example.test', 'seller', '0812'),
            (21, 'Andi', 'andi@example.test', 'affiliate_admin', '0813 1111'),
            (22, 'Budi', 'budi@example.test', 'affiliate_admin', '0814 2222')");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, phone_number, created_at) VALUES
            (100, 1, 'showroom-a', 'Showroom A', '0821 0000', '2026-03-01 00:00:00'),
            (300, 2, 'showroom-b', 'Showroom B', '0822 0000', '2026-04-01 00:00:00')");
        $pdo->exec("INSERT INTO affiliates
            (id, user_id, seller_user_id, referral_code, commission_type, commission_percent, commission_flat,
             total_clicks, total_transactions, total_commission, status, created_at)
            VALUES
            (10, 21, 1, 'andi', 'flat', 0, 0, 0, 0, 0, 'active', '2026-12-17 08:00:00'),
            (11, 22, 2, 'budi', 'flat', 0, 0, 0, 0, 0, 'active', '2026-12-17 08:00:00')");

        $service = new AffiliateService(
            $pdo,
            new AffiliateRepository($pdo),
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            new AffiliateSettlementRepository($pdo)
        );

        return [$pdo, $service];
    }
}
