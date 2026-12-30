<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Affiliate\Repositories\AffiliateRepository;
use PDO;
use Tests\TestCase;

/**
 * Marketing terikat ke akun pemilik showroom, bukan ke cabang. Pemilik
 * dengan beberapa cabang harus tetap melihat setiap marketing sekali, dan
 * link marketing selalu membawa showroom utama (cabang yang paling dulu
 * dibuat), bukan cabang mana pun yang kebetulan dikembalikan database.
 */
class AffiliateMainShowroomTest extends TestCase
{
    public function run(): void
    {
        $this->sellerListShowsEachMarketingOnceWithMainShowroom();
        $this->singleLookupsUseMainShowroom();
        $this->deletedMainShowroomFallsBackToNextBranch();
        $this->sellerWithoutShowroomStillListsMarketing();
    }

    private function sellerListShowsEachMarketingOnceWithMainShowroom(): void
    {
        $pdo = $this->database();
        $rows = (new AffiliateRepository($pdo))->listBySeller(1, 50, 0);

        $this->assertSame([11, 10], array_map(static fn (array $row): int => (int) $row['id'], $rows));
        foreach ($rows as $row) {
            $this->assertSame(100, (int) $row['showroom_id'], 'Setiap marketing harus memakai showroom utama.');
            $this->assertSame('Showroom Utama', $row['showroom_name']);
        }
    }

    private function singleLookupsUseMainShowroom(): void
    {
        $repository = new AffiliateRepository($this->database());

        $this->assertSame(100, (int) ($repository->findById(10)['showroom_id'] ?? 0));
        $mine = $repository->findByUserId(21);
        $this->assertSame(100, (int) ($mine['showroom_id'] ?? 0));
        // Header akun marketing memakai warna header showroom utamanya.
        $this->assertSame('#123456', $mine['showroom_header_color'] ?? null);
        // Tab browser akun marketing memakai ikon dan judul tab showroom utamanya.
        $this->assertSame('/uploads/ikon-utama.webp', $mine['showroom_icon_url'] ?? null);
        $this->assertSame('Utama Motor', $mine['showroom_tab_title'] ?? null);
        $this->assertSame('Kabupaten Sidoarjo', $mine['showroom_city_name'] ?? null);

        $context = $repository->findPublicContextByReferralCode('kode-andi');
        $this->assertNotNull($context);
        $this->assertSame(100, (int) $context['showroom_id']);
        $this->assertSame('showroom-utama', $context['showroom_slug']);
        $this->assertSame('#123456', $context['showroom_header_color']);
        $this->assertSame('Kabupaten Sidoarjo', $context['showroom_city_name'] ?? null);
        // Sosial media untuk kartu Info Showroom pembeli dari link Marketing.
        $this->assertSame('https://www.instagram.com/utamamotor', $context['showroom_instagram_url'] ?? null);
        $this->assertNull($context['showroom_tiktok_url']);
    }

    private function deletedMainShowroomFallsBackToNextBranch(): void
    {
        $pdo = $this->database();
        $pdo->exec("UPDATE showrooms SET deleted_at = '2026-12-01 00:00:00' WHERE id = 100");
        $repository = new AffiliateRepository($pdo);

        $rows = $repository->listBySeller(1, 50, 0);
        $this->assertSame(2, count($rows));
        $this->assertSame(200, (int) $rows[0]['showroom_id']);
        $this->assertSame(200, (int) ($repository->findPublicContextByReferralCode('kode-andi')['showroom_id'] ?? 0));
    }

    private function sellerWithoutShowroomStillListsMarketing(): void
    {
        $pdo = $this->database();
        $pdo->exec("UPDATE showrooms SET deleted_at = '2026-12-01 00:00:00'");

        $rows = (new AffiliateRepository($pdo))->listBySeller(1, 50, 0);
        $this->assertSame(2, count($rows));
        $this->assertSame(null, $rows[0]['showroom_id']);
    }

    /**
     * Seller #1 punya showroom utama (#100, dibuat lebih dulu), satu cabang
     * (#200), dan satu cabang yang sudah dihapus (#50, paling tua). Seller #2
     * punya showroom sendiri (#300) yang tidak boleh ikut tergabung.
     */
    private function database(): PDO
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, name TEXT, email TEXT, role TEXT, phone_number TEXT,
            is_approved INTEGER DEFAULT 1
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, name TEXT, address TEXT,
            phone_number TEXT, header_logo_url TEXT, header_color TEXT, icon_url TEXT,
            tab_title TEXT, instagram_url TEXT, facebook_url TEXT, youtube_url TEXT, tiktok_url TEXT, city_name TEXT, is_active INTEGER DEFAULT 1, is_affiliate_chat_to_showroom INTEGER NOT NULL DEFAULT 0,
            created_at TEXT, deleted_at TEXT
        )');
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT,
            commission_type TEXT, commission_percent REAL, commission_flat REAL,
            total_clicks INTEGER, total_transactions INTEGER, total_commission REAL,
            status TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT,
            bank_type TEXT NULL, bank_account_number TEXT NULL, bank_account_name TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, name, email, role, phone_number) VALUES
            (1, 'Pemilik', 'pemilik@example.test', 'seller', '0811'),
            (2, 'Pemilik Lain', 'lain@example.test', 'seller', '0812'),
            (21, 'Andi', 'andi@example.test', 'affiliate_admin', '0813'),
            (22, 'Budi', 'budi@example.test', 'affiliate_admin', '0814')");
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, header_color, icon_url, tab_title, city_name, created_at, deleted_at) VALUES
            (50, 1, 'cabang-lama', 'Cabang Lama', '#000000', NULL, NULL, NULL, '2026-01-01 00:00:00', '2026-02-01 00:00:00'),
            (200, 1, 'cabang-dua', 'Cabang Dua', '#654321', NULL, NULL, NULL, '2026-06-01 00:00:00', NULL),
            (100, 1, 'showroom-utama', 'Showroom Utama', '#123456', '/uploads/ikon-utama.webp', 'Utama Motor', 'Kabupaten Sidoarjo', '2026-03-01 00:00:00', NULL),
            (300, 2, 'showroom-lain', 'Showroom Lain', '#abcdef', NULL, NULL, NULL, '2026-01-15 00:00:00', NULL)");
        $pdo->exec("UPDATE showrooms SET instagram_url = 'https://www.instagram.com/utamamotor' WHERE id = 100");
        $pdo->exec("INSERT INTO affiliates
            (id, user_id, seller_user_id, referral_code, commission_type, commission_percent, commission_flat,
             total_clicks, total_transactions, total_commission, status, created_at, updated_at, deleted_at)
            VALUES
            (10, 21, 1, 'kode-andi', 'flat', 0, 0, 0, 0, 0, 'active', '2026-07-01 00:00:00', NULL, NULL),
            (11, 22, 1, 'kode-budi', 'flat', 0, 0, 0, 0, 0, 'active', '2026-08-01 00:00:00', NULL, NULL)");

        return $pdo;
    }
}
