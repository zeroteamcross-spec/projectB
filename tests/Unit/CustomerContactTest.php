<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\CustomerContacts\Repositories\CustomerContactRepository;
use App\Modules\CustomerContacts\Requests\RecordCustomerContactRequest;
use App\Modules\CustomerContacts\Services\CustomerContactService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use PDO;
use Tests\TestCase;

/**
 * Data Pelanggan dari popup "Chat dengan Showroom". Aturan yang diuji dipilih
 * pemilik produk pada 2026-12-15: hanya pemilik showroom yang melihat datanya,
 * dan nomor pelanggan yang sama dicatat satu baris per nomor WhatsApp tujuan
 * (chat lewat marketing lain menjadi baris baru).
 */
class CustomerContactTest extends TestCase
{
    private const OWNER = ['id' => 10, 'role' => 'seller'];

    public function run(): void
    {
        $this->phoneNumbersAreNormalized();
        $this->requestValidatesNameAndPhone();
        $this->directChatCreatesOneRowAndRepeatsUpdateIt();
        $this->chatThroughMarketingWithOwnNumberIsSeparateRow();
        $this->marketingThatCannotReceiveTheChatCountsAsShowroom();
        $this->redirectedChatGoesToShowroomButKeepsTheMarketing();
        $this->unknownInactiveOrUnreachableShowroomIsRejected();
        $this->newContactsFromOneAddressAreLimited();
        $this->onlyTheOwnerCanListContacts();
        $this->listIsNewestFirstAndScopedToShowroom();
        $this->marketingSeesOnlyOwnCustomersAndNumbersFollowTheChatSetting();
    }

    /** Tugas 093 (keputusan 2026-12-29): halaman Pelanggan akun Marketing. */
    private function marketingSeesOnlyOwnCustomersAndNumbersFollowTheChatSetting(): void
    {
        [$service, $pdo] = $this->make();

        $service->record($this->payload(['customer_name' => 'Langsung', 'customer_phone' => '081211111111']), '1.1.1.1');
        $service->record($this->payload(['customer_name' => 'Rohim Pusat', 'customer_phone' => '081222222222', 'referral_code' => 'rohim']), '1.1.1.1');
        $service->record($this->payload(['customer_name' => 'Rohim Cabang', 'customer_phone' => '081244444444', 'referral_code' => 'rohim', 'showroom_slug' => 'sinar-jaya-cabang']), '1.1.1.1');
        $service->record($this->payload(['customer_name' => 'Dialihkan', 'customer_phone' => '081234567890', 'referral_code' => 'alih']), '1.1.1.1');
        $service->record($this->payload(['customer_name' => 'Marketing Lain', 'customer_phone' => '081255555555', 'referral_code' => 'lain', 'showroom_slug' => 'hakim']), '1.1.1.1');
        $pdo->exec("UPDATE customer_contacts SET last_contacted_at = '2000-01-01 08:00:00' WHERE customer_name = 'Rohim Pusat'");

        $rohim = $service->listForAffiliate(['id' => 70, 'role' => 'affiliate_admin']);
        $this->assertSame(2, $rohim['meta']['total']);
        $this->assertSame(['Rohim Cabang', 'Rohim Pusat'], array_column($rohim['contacts'], 'customer_name'), 'Hanya miliknya, terbaru dulu, semua cabang.');
        $first = $rohim['contacts'][0];
        $this->assertSame('6281244444444', $first['customer_phone']);
        $this->assertSame(true, $first['is_chat_target']);
        $this->assertSame('Sinar Jaya Cabang', $first['showroom_name']);
        foreach (['whatsapp_target', 'ip_address', 'affiliate'] as $hidden) {
            $this->assertTrue(! array_key_exists($hidden, $first), $hidden . ' tidak dikirim ke Marketing.');
        }

        // Chat dialihkan ke showroom: nama tampil, nomornya tidak dikirim sama sekali.
        $alih = $service->listForAffiliate(['id' => 71, 'role' => 'affiliate_admin']);
        $this->assertSame(['Dialihkan'], array_column($alih['contacts'], 'customer_name'));
        $this->assertSame(null, $alih['contacts'][0]['customer_phone']);
        $this->assertTrue(! array_key_exists('customer_phone_masked', $alih['contacts'][0]), 'Nomor samaran tidak dikirim lagi.');
        $this->assertSame(false, $alih['contacts'][0]['is_chat_target']);
        foreach (['567890', '890', '0812', '62812'] as $part) {
            $this->assertTrue(strpos(json_encode($alih), $part) === false, 'Tidak ada potongan nomor yang terkirim: ' . $part);
        }

        // Nomor Marketing diganti: chat lama ke nomor lamanya tetap miliknya.
        $pdo->exec("UPDATE customer_contacts SET whatsapp_target = '6285700000000' WHERE customer_name = 'Rohim Cabang'");
        $rohim = $service->listForAffiliate(['id' => 70, 'role' => 'affiliate_admin']);
        $this->assertSame(['6281244444444', '6281222222222'], array_column($rohim['contacts'], 'customer_phone'));
        $this->assertSame([true, true], array_column($rohim['contacts'], 'is_chat_target'));

        // Saklar "Alihkan chat ke Showroom" menyala: semua nomor disembunyikan.
        $pdo->exec('UPDATE showrooms SET is_affiliate_chat_to_showroom = 1 WHERE id = 1');
        $rohim = $service->listForAffiliate(['id' => 70, 'role' => 'affiliate_admin']);
        $this->assertSame([null, null], array_column($rohim['contacts'], 'customer_phone'));
        $this->assertSame([false, false], array_column($rohim['contacts'], 'is_chat_target'));
        $this->assertTrue(strpos(json_encode($rohim), '444444') === false && strpos(json_encode($rohim), '222222') === false, 'Nomor tidak terkirim saat saklar menyala.');
        $pdo->exec('UPDATE showrooms SET is_affiliate_chat_to_showroom = 0 WHERE id = 1');

        foreach ([self::OWNER, ['id' => 55, 'role' => 'seller_staff'], ['id' => 99, 'role' => 'buyer'], ['id' => 1, 'role' => 'admin']] as $user) {
            $this->expectException(ForbiddenException::class, static function () use ($service, $user): void {
                $service->listForAffiliate($user);
            });
        }
        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->listForAffiliate(['id' => 404, 'role' => 'affiliate_admin']);
        });
    }

    private function phoneNumbersAreNormalized(): void
    {
        foreach (['0812-3456-7890', '+62 812 3456 7890', '62 812 3456 7890', '812 3456 7890', '0062 812 3456 7890'] as $input) {
            $this->assertSame('6281234567890', CustomerContactService::normalizePhone($input), 'Nomor ' . $input);
        }
        $this->assertSame('', CustomerContactService::normalizePhone('---'));
        $this->assertSame('Budi Santoso', CustomerContactService::cleanName("  Budi \t  Santoso \n"));
    }

    private function requestValidatesNameAndPhone(): void
    {
        $valid = ['customer_name' => 'Budi', 'customer_phone' => '0812 3456 7890', 'showroom_slug' => 'sinar-jaya'];
        $this->assertSame('Budi', (new RecordCustomerContactRequest($this->request($valid)))->validate()['customer_name']);

        foreach ([
            'customer_name' => [['customer_name' => '   '], ['customer_name' => ''], ['customer_name' => str_repeat('a', 101)]],
            'customer_phone' => [['customer_phone' => '0812-345'], ['customer_phone' => '0812345678901234'], ['customer_phone' => '']],
            'showroom_slug' => [['showroom_slug' => '']],
        ] as $field => $variants) {
            foreach ($variants as $patch) {
                $request = $this->request(array_merge($valid, $patch));
                $this->expectException(ValidationException::class, static function () use ($request): void {
                    (new RecordCustomerContactRequest($request))->validate();
                }, $field);
            }
        }
    }

    private function directChatCreatesOneRowAndRepeatsUpdateIt(): void
    {
        [$service, $pdo] = $this->make();

        $service->record($this->payload(['customer_name' => 'Budi']), '1.1.1.1');
        $service->record($this->payload(['customer_name' => 'Budi Santoso', 'customer_phone' => '+62 812-3456-7890']), '1.1.1.1');

        $rows = $this->rows($pdo);
        $this->assertSame(1, count($rows), 'Nomor sama ke nomor showroom yang sama tetap satu baris.');
        $this->assertSame('Budi Santoso', $rows[0]['customer_name'], 'Nama memakai isian terbaru.');
        $this->assertSame('6281234567890', $rows[0]['customer_phone']);
        $this->assertSame('6281211112222', $rows[0]['whatsapp_target'], 'Tujuan = nomor showroom.');
        $this->assertSame(2, (int) $rows[0]['contact_count']);
        $this->assertTrue($rows[0]['affiliate_id'] === null);
    }

    private function chatThroughMarketingWithOwnNumberIsSeparateRow(): void
    {
        [$service, $pdo] = $this->make();

        $service->record($this->payload(), '1.1.1.1');
        $service->record($this->payload(['referral_code' => 'ROHIM']), '1.1.1.1');
        $service->record($this->payload(['referral_code' => 'rohim']), '1.1.1.1');

        $rows = $this->rows($pdo);
        $this->assertSame(2, count($rows), 'Chat lewat marketing lain menjadi baris baru.');
        $marketing = $rows[1];
        $this->assertSame(7, (int) $marketing['affiliate_id']);
        $this->assertSame('6285746479996', $marketing['whatsapp_target'], 'Tujuan = nomor marketing.');
        $this->assertSame(2, (int) $marketing['contact_count'], 'Chat ulang lewat marketing yang sama memperbarui barisnya.');
    }

    private function marketingThatCannotReceiveTheChatCountsAsShowroom(): void
    {
        [$service, $pdo] = $this->make();

        // Tanpa nomor sendiri, milik seller lain, atau nonaktif: chat masuk ke
        // nomor showroom, jadi dicatat di baris chat ke showroom.
        foreach (['tanpanomor', 'lain', 'nonaktif', 'tidakada'] as $code) {
            $service->record($this->payload(['referral_code' => $code]), '1.1.1.1');
        }

        $rows = $this->rows($pdo);
        $this->assertSame(1, count($rows));
        $this->assertTrue($rows[0]['affiliate_id'] === null);
        $this->assertSame('6281211112222', $rows[0]['whatsapp_target']);
        $this->assertSame(4, (int) $rows[0]['contact_count']);

        // Cabang tanpa nomor sendiri memakai nomor pemiliknya.
        $service->record($this->payload(['showroom_slug' => 'sinar-jaya-cabang']), '1.1.1.1');
        $this->assertSame('6281333334444', $this->rows($pdo)[1]['whatsapp_target']);
    }

    /**
     * "Alihkan chat ke Showroom" menyala (keputusan 2026-12-28): chat masuk ke
     * nomor showroom, tetapi tetap dicatat atas nama marketing yang membawa
     * pembeli, juga untuk marketing yang tidak punya nomor sendiri.
     */
    private function redirectedChatGoesToShowroomButKeepsTheMarketing(): void
    {
        [$service, $pdo] = $this->make();

        $service->record($this->payload(['referral_code' => 'alih']), '1.1.1.1');
        $rows = $this->rows($pdo);
        $this->assertSame(1, count($rows));
        $this->assertSame(12, (int) $rows[0]['affiliate_id'], 'Tetap milik marketing.');
        $this->assertSame('6281211112222', $rows[0]['whatsapp_target'], 'Tujuan = nomor showroom.');

        // Chat ulang langsung dari katalog showroom tidak menghapus marketingnya.
        $service->record($this->payload(), '1.1.1.1');
        $rows = $this->rows($pdo);
        $this->assertSame(1, count($rows));
        $this->assertSame(12, (int) $rows[0]['affiliate_id']);
        $this->assertSame(2, (int) $rows[0]['contact_count']);

        $service->record($this->payload(['customer_phone' => '081299990000', 'referral_code' => 'alihtanpanomor']), '1.1.1.1');
        $this->assertSame(13, (int) ($this->rows($pdo)[1]['affiliate_id'] ?? 0), 'Marketing tanpa nomor sendiri juga tercatat.');

        // Data Pelanggan membedakan chat yang dialihkan dari chat ke nomor marketing.
        $service->record($this->payload(['customer_phone' => '081288880000', 'referral_code' => 'rohim']), '1.1.1.1');
        $byPhone = array_column($service->listForShowroom(self::OWNER, 1)['contacts'], null, 'customer_phone');
        $this->assertSame(false, $byPhone['6281234567890']['affiliate']['is_chat_target'] ?? null);
        $this->assertSame('Alih Marketing', $byPhone['6281234567890']['affiliate']['name'] ?? null);
        $this->assertSame(true, $byPhone['6281288880000']['affiliate']['is_chat_target'] ?? null);
    }

    private function unknownInactiveOrUnreachableShowroomIsRejected(): void
    {
        [$service, $pdo] = $this->make();

        foreach (['tidak-ada', 'tutup'] as $slug) {
            $this->expectException(NotFoundException::class, function () use ($service, $slug): void {
                $service->record($this->payload(['showroom_slug' => $slug]), '1.1.1.1');
            });
        }

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->record($this->payload(['showroom_slug' => 'tanpa-nomor']), '1.1.1.1');
        }, 'showroom_slug');

        $this->assertSame(0, count($this->rows($pdo)));
    }

    private function newContactsFromOneAddressAreLimited(): void
    {
        [$service, $pdo] = $this->make();

        for ($i = 0; $i < CustomerContactService::MAX_NEW_CONTACTS_PER_IP_PER_HOUR; $i++) {
            $service->record($this->payload(['customer_phone' => '0812000000' . str_pad((string) $i, 2, '0', STR_PAD_LEFT)]), '9.9.9.9');
        }

        $status = 0;
        try {
            $service->record($this->payload(['customer_phone' => '081299999999']), '9.9.9.9');
        } catch (HttpException $exception) {
            $status = $exception->statusCode();
        }
        $this->assertSame(429, $status, 'Nomor baru ke-21 dari alamat yang sama ditolak.');

        // Chat ulang nomor yang sudah ada, alamat lain, atau showroom lain tetap jalan.
        $service->record($this->payload(['customer_phone' => '081200000000']), '9.9.9.9');
        $service->record($this->payload(['customer_phone' => '081299999999']), '8.8.8.8');
        $service->record($this->payload(['customer_phone' => '081299999998', 'showroom_slug' => 'hakim']), '9.9.9.9');
        $this->assertSame(CustomerContactService::MAX_NEW_CONTACTS_PER_IP_PER_HOUR + 2, count($this->rows($pdo)));
    }

    private function onlyTheOwnerCanListContacts(): void
    {
        [$service] = $this->make();

        $this->assertSame(0, $service->listForShowroom(self::OWNER, 1)['meta']['total']);
        $this->assertSame(0, $service->listForShowroom(['id' => 1, 'role' => 'admin'], 1)['meta']['total']);

        foreach ([
            ['id' => 55, 'role' => 'seller_staff'],
            ['id' => 20, 'role' => 'seller'],
            ['id' => 99, 'role' => 'buyer'],
            ['id' => 70, 'role' => 'affiliate_admin'],
        ] as $user) {
            $this->expectException(ForbiddenException::class, static function () use ($service, $user): void {
                $service->listForShowroom($user, 1);
            });
        }

        $this->expectException(NotFoundException::class, static function () use ($service): void {
            $service->listForShowroom(self::OWNER, 404);
        });
    }

    private function listIsNewestFirstAndScopedToShowroom(): void
    {
        [$service, $pdo] = $this->make();

        $service->record($this->payload(['customer_name' => 'Lama', 'customer_phone' => '081211111111']), '1.1.1.1');
        $service->record($this->payload(['customer_name' => 'Lewat Rohim', 'customer_phone' => '081222222222', 'referral_code' => 'rohim']), '1.1.1.1');
        $service->record($this->payload(['customer_name' => 'Showroom Lain', 'customer_phone' => '081233333333', 'showroom_slug' => 'hakim']), '1.1.1.1');
        $pdo->exec("UPDATE customer_contacts SET last_contacted_at = '2000-01-01 08:00:00' WHERE customer_name = 'Lama'");

        $result = $service->listForShowroom(self::OWNER, 1);
        $this->assertSame(2, $result['meta']['total']);
        $this->assertSame(['Lewat Rohim', 'Lama'], array_column($result['contacts'], 'customer_name'));

        $viaMarketing = $result['contacts'][0];
        $this->assertSame('Rohim Marketing', $viaMarketing['affiliate']['name'] ?? null);
        $this->assertSame('rohim', $viaMarketing['affiliate']['referral_code'] ?? null);
        $this->assertSame(1, $viaMarketing['contact_count']);
        $this->assertTrue($result['contacts'][1]['affiliate'] === null);
        $this->assertTrue(! array_key_exists('ip_address', $viaMarketing), 'Alamat IP tidak dikirim ke showroom.');
    }

    private function payload(array $patch = []): array
    {
        return array_merge([
            'customer_name' => 'Budi',
            'customer_phone' => '0812-3456-7890',
            'showroom_slug' => 'sinar-jaya',
        ], $patch);
    }

    private function request(array $body): Request
    {
        return new Request('POST', '/api/customer-contacts', '/api/customer-contacts', [], $body);
    }

    private function rows(PDO $pdo): array
    {
        return $pdo->query('SELECT * FROM customer_contacts ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
    }

    /** @return array{0: CustomerContactService, 1: PDO} */
    private function make(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone_number TEXT NULL)');
        $pdo->exec('CREATE TABLE affiliates (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, referral_code TEXT NOT NULL)');
        $pdo->exec('CREATE TABLE customer_contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            showroom_id INTEGER NOT NULL,
            affiliate_id INTEGER NULL,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            whatsapp_target TEXT NOT NULL,
            contact_count INTEGER NOT NULL DEFAULT 1,
            last_contacted_at TEXT NOT NULL,
            ip_address TEXT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NULL,
            UNIQUE (showroom_id, customer_phone, whatsapp_target)
        )');
        $pdo->exec("INSERT INTO users (id, name, phone_number) VALUES (10, 'Pemilik Sinar', '0899 0000 0000'), (20, 'Pemilik Hakim', NULL), (70, 'Rohim Marketing', '0857-4647-9996'), (71, 'Alih Marketing', '0838 1234 5678'), (72, 'Alih Tanpa Nomor', '')");
        $pdo->exec("INSERT INTO affiliates (id, user_id, referral_code) VALUES (7, 70, 'rohim'), (12, 71, 'alih'), (13, 72, 'alihtanpanomor')");
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER NULL, name TEXT NOT NULL, phone_number TEXT NULL, is_affiliate_chat_to_showroom INTEGER NOT NULL DEFAULT 0, created_at TEXT NULL, deleted_at TEXT NULL)');
        $pdo->exec("INSERT INTO showrooms (id, user_id, name, phone_number, created_at) VALUES (1, 10, 'Sinar Jaya', '0812-1111-2222', '2026-01-01 08:00:00'), (2, 10, 'Sinar Jaya Cabang', '', '2026-02-01 08:00:00'), (3, 20, 'Hakim', '081335156914', '2026-01-01 08:00:00')");

        $showrooms = [
            'sinar-jaya' => ['id' => 1, 'user_id' => 10, 'phone_number' => '0812-1111-2222', 'seller_phone_number' => '0899 0000 0000', 'is_active' => 1],
            'sinar-jaya-cabang' => ['id' => 2, 'user_id' => 10, 'phone_number' => '', 'seller_phone_number' => '0813 3333 4444', 'is_active' => 1],
            'hakim' => ['id' => 3, 'user_id' => 20, 'phone_number' => '081335156914', 'seller_phone_number' => null, 'is_active' => 1],
            'tutup' => ['id' => 4, 'user_id' => 30, 'phone_number' => '0814 0000 0000', 'seller_phone_number' => null, 'is_active' => 0],
            'tanpa-nomor' => ['id' => 5, 'user_id' => 40, 'phone_number' => null, 'seller_phone_number' => '', 'is_active' => 1],
        ];
        $affiliates = [
            'rohim' => ['id' => 7, 'user_id' => 70, 'seller_user_id' => 10, 'status' => 'active', 'affiliate_phone_number' => '0857-4647-9996'],
            'tanpanomor' => ['id' => 8, 'seller_user_id' => 10, 'status' => 'active', 'affiliate_phone_number' => ''],
            'lain' => ['id' => 9, 'seller_user_id' => 20, 'status' => 'active', 'affiliate_phone_number' => '0811 2222 3333'],
            'nonaktif' => ['id' => 11, 'seller_user_id' => 10, 'status' => 'inactive', 'affiliate_phone_number' => '0822 1111 0000'],
            // Pemilik showroom ini menyalakan "Alihkan chat ke Showroom".
            'alih' => ['id' => 12, 'user_id' => 71, 'seller_user_id' => 10, 'status' => 'active', 'affiliate_phone_number' => '0838 1234 5678', 'showroom_is_affiliate_chat_to_showroom' => 1],
            'alihtanpanomor' => ['id' => 13, 'seller_user_id' => 10, 'status' => 'active', 'affiliate_phone_number' => '', 'showroom_is_affiliate_chat_to_showroom' => 1],
        ];

        $showroomRepository = new class ($pdo, $showrooms) extends ShowroomRepository {
            private array $bySlug;

            public function __construct(PDO $pdo, array $bySlug)
            {
                parent::__construct($pdo);
                $this->bySlug = $bySlug;
            }

            public function findPublicContextBySlug(string $slug): ?array
            {
                return isset($this->bySlug[$slug]) ? $this->bySlug[$slug] + ['slug' => $slug] : null;
            }

            public function findById(int $id): ?array
            {
                foreach ($this->bySlug as $slug => $showroom) {
                    if ($showroom['id'] === $id) {
                        return $showroom + ['slug' => $slug];
                    }
                }

                return null;
            }
        };

        $affiliateRepository = new class ($pdo, $affiliates) extends AffiliateRepository {
            private array $byCode;

            public function __construct(PDO $pdo, array $byCode)
            {
                parent::__construct($pdo);
                $this->byCode = $byCode;
            }

            public function findPublicContextByReferralCode(string $referralCode, ?int $sellerUserId = null): ?array
            {
                $affiliate = $this->byCode[$referralCode] ?? null;

                if ($affiliate === null || ($sellerUserId !== null && (int) ($affiliate['seller_user_id'] ?? 0) !== $sellerUserId)) {
                    return null;
                }

                return $affiliate + ['referral_code' => $referralCode];
            }

            public function findByUserId(int $userId): ?array
            {
                foreach ($this->byCode as $referralCode => $affiliate) {
                    if ((int) ($affiliate['user_id'] ?? 0) === $userId) {
                        return $affiliate + ['referral_code' => $referralCode, 'user_phone_number' => $affiliate['affiliate_phone_number'] ?? ''];
                    }
                }

                return null;
            }
        };

        return [
            new CustomerContactService(new CustomerContactRepository($pdo), $showroomRepository, $affiliateRepository),
            $pdo,
        ];
    }
}
