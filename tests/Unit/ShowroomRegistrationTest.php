<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Modules\Auth\Repositories\AuthTokenRepository;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\Auth\Requests\RegisterRequest;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomMetadataTargetResolver;
use App\Modules\Showrooms\Services\SystemRouteSlugRegistry;
use PDO;
use Tests\TestCase;

class ShowroomRegistrationTest extends TestCase
{
    public function run(): void
    {
        $this->sellerRegistrationRequiresShowroomSlug();
        $this->sellerRegistrationRequiresShowroomCity();
        $this->sellerRegistrationRequiresShowroomWhatsapp();
        $this->buyerCannotRegisterWithPassword();
        $this->showroomFieldLengthsAreValidated();
        $this->registrationStoresNormalizedSlugAndBankDetails();
        $this->ownerContactFallsBackToShowroomContact();
        $this->routePrefixesComeFromActualRouteDefinitions();
        $this->publicDocumentRootEntriesAreReservedDynamically();
        $this->metadataTargetRejectsAmbiguousAndReservedPaths();
        $this->trustedCustomDomainMetadataAllowsLegacyReservedSlug();
        $this->reservedRouteSlugIsRejectedBeforeCreatingAnAccount();
        $this->takenSlugIsRejectedWithAnAvailableSuggestion();
        $this->oneLetterSlugIsAccepted();
        $this->slugWithoutLettersOrNumbersIsRejected();
        $this->oneLetterSystemWordsAreRejected();
        $this->registerPageSendsTheShowroomAddress();
    }

    /**
     * The backend has always accepted showroom.address; the register page simply
     * never sent it, so every showroom created there stored null and
     * #/seller/showroom showed a blank address. Nothing failed loudly -- the
     * field is nullable -- so this guard watches the payload itself.
     */
    private function registerPageSendsTheShowroomAddress(): void
    {
        $page = (string) file_get_contents(
            dirname(__DIR__, 2) . '/public/assets/js/modules/public/pages/showroomRegisterPage.js'
        );

        $this->assertTrue(
            strpos($page, 'name: "showroom_address"') !== false,
            'The register form must offer a showroom address field of its own.'
        );
        $this->assertTrue(
            preg_match('/showroom:\s*\{[^}]*address:\s*emptyToNull\(data\.showroom_address\)/s', $page) === 1,
            'showroom.address must be part of the register payload, not just the owner address.'
        );
    }

    private function sellerRegistrationRequiresShowroomSlug(): void
    {
        $request = $this->registerRequest([
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => 'pemilik@example.test',
            'password' => 'RahasiaKu123',
            'showroom' => ['name' => 'Toko Jaya'],
        ]);

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new RegisterRequest($request))->validate();
        }, 'showroom.slug');
    }

    private function sellerRegistrationRequiresShowroomCity(): void
    {
        $request = $this->registerRequest([
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => 'pemilik@example.test',
            'password' => 'RahasiaKu123',
            'showroom' => ['name' => 'Toko Jaya', 'slug' => 'toko-jaya'],
        ]);

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new RegisterRequest($request))->validate();
        }, 'showroom.city_name');
    }

    /**
     * Nomor WA showroom dipakai tombol WhatsApp di katalog, jadi pendaftaran
     * tanpa nomor itu ditolak. Spasi saja dianggap kosong.
     */
    private function sellerRegistrationRequiresShowroomWhatsapp(): void
    {
        foreach ([null, '   '] as $phone) {
            $showroom = ['name' => 'Toko Jaya', 'slug' => 'toko-jaya', 'city_name' => 'Kota Bekasi'];
            if ($phone !== null) {
                $showroom['phone_number'] = $phone;
            }
            $request = $this->registerRequest([
                'role' => 'seller',
                'name' => 'Pemilik',
                'email' => 'pemilik@example.test',
                'password' => 'RahasiaKu123',
                'showroom' => $showroom,
            ]);

            $this->expectException(ValidationException::class, static function () use ($request): void {
                (new RegisterRequest($request))->validate();
            }, 'showroom.phone_number');
        }
    }

    private function buyerCannotRegisterWithPassword(): void
    {
        $request = $this->registerRequest([
            'role' => 'buyer',
            'name' => 'Pembeli',
            'email' => 'pembeli@example.test',
            'password' => 'RahasiaKu123',
        ]);

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new RegisterRequest($request))->validate();
        }, 'role');
    }

    private function showroomFieldLengthsAreValidated(): void
    {
        $request = $this->registerRequest([
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => 'pemilik@example.test',
            'password' => 'RahasiaKu123',
            'showroom' => [
                'name' => 'Toko Jaya',
                'slug' => 'toko-jaya',
                'bank_account_number' => str_repeat('9', 51),
            ],
        ]);

        $this->expectException(ValidationException::class, static function () use ($request): void {
            (new RegisterRequest($request))->validate();
        }, 'showroom.bank_account_number');
    }

    private function registrationStoresNormalizedSlugAndBankDetails(): void
    {
        [$pdo, $service] = $this->makeService();

        $service->register([
            'role' => 'seller',
            'name' => 'Pemilik',
            'phone_number' => '08111000111',
            'email' => 'pemilik@example.test',
            'password' => 'RahasiaKu123',
            'address' => 'Jl Uji 1',
            'showroom' => [
                'name' => 'Toko Jaya Motor',
                'slug' => '  Toko JAYA Motor!!  ',
                'address' => 'Jl Showroom 9',
                'city_name' => 'Surabaya',
                'phone_number' => '0217654321',
                'bank_type' => 'BCA',
                'bank_account_number' => '1234567890',
                'bank_account_name' => 'Pemilik',
            ],
        ]);

        $showroom = $pdo->query('SELECT * FROM showrooms LIMIT 1')->fetch();
        $this->assertSame('toko-jaya-motor', $showroom['slug'], 'Slug must be normalized before it is stored.');
        $this->assertSame('Surabaya', $showroom['city_name'], 'City picked from the master must be stored.');
        // The owner's own address lives on users.address and is a different
        // field. Storing only that one left showrooms.address null, which is
        // what #/seller/showroom reads.
        $this->assertSame('Jl Showroom 9', $showroom['address'], 'Showroom address must reach the showrooms row.');
        $this->assertSame('0217654321', $showroom['phone_number']);
        $this->assertSame('BCA', $showroom['bank_type']);
        $this->assertSame('1234567890', $showroom['bank_account_number']);
        $this->assertSame('Pemilik', $showroom['bank_account_name']);

        $user = $pdo->query('SELECT * FROM users LIMIT 1')->fetch();
        $this->assertSame('pending', $user['account_status'], 'Seller stays pending until an admin approves.');
        $this->assertSame(0, (int) $user['is_approved']);
        $this->assertSame('08111000111', $user['phone_number'], 'An owner phone that was sent must not be replaced by the showroom WhatsApp.');
        $this->assertSame('Jl Uji 1', $user['address'], 'An owner address that was sent must not be replaced by the showroom address.');
    }

    /**
     * The Daftar Showroom form only asks for the showroom WhatsApp and address,
     * so Profil > Data Pribadi showed "Belum diisi" for the owner's phone and
     * address right after a fully filled registration. Those two showroom
     * values now also become the owner's contact when the owner sent none.
     */
    private function ownerContactFallsBackToShowroomContact(): void
    {
        [$pdo, $service] = $this->makeService();

        $service->register([
            'role' => 'seller',
            'name' => 'Pemilik Baru',
            'phone_number' => null,
            'email' => 'pemilik.baru@example.test',
            'password' => 'RahasiaKu123',
            'address' => '   ',
            'showroom' => [
                'name' => 'Toko Baru Motor',
                'slug' => 'toko-baru-motor',
                'address' => '  Jl Showroom Baru 7  ',
                'city_name' => 'Bandung',
                'phone_number' => '0812 3450 1919',
            ],
        ]);

        $user = $pdo->query('SELECT * FROM users LIMIT 1')->fetch();
        $this->assertSame('0812 3450 1919', $user['phone_number'], 'Owner phone must default to the showroom WhatsApp.');
        $this->assertSame('Jl Showroom Baru 7', $user['address'], 'Owner address must default to the showroom address.');

        $showroom = $pdo->query('SELECT * FROM showrooms LIMIT 1')->fetch();
        $this->assertSame('0812 3450 1919', $showroom['phone_number'], 'The showroom keeps its own WhatsApp.');
    }

    private function takenSlugIsRejectedWithAnAvailableSuggestion(): void
    {
        [$pdo, $service] = $this->makeService();
        $pdo->exec("INSERT INTO showrooms (user_id, slug, name, created_at)
            VALUES (99, 'toko-jaya', 'Toko Jaya', '2026-01-01 00:00:00')");

        try {
            $service->register([
                'role' => 'seller',
                'name' => 'Pemilik Dua',
                'email' => 'dua@example.test',
                'password' => 'RahasiaKu123',
                'showroom' => ['name' => 'Toko Jaya', 'slug' => 'toko-jaya'],
            ]);
        } catch (ValidationException $exception) {
            $message = $exception->errors()['showroom.slug'] ?? '';
            $this->assertTrue(
                strpos($message, "'toko-jaya' sudah dipakai") !== false,
                'Message must name the slug that is taken. Got: ' . $message
            );
            $this->assertTrue(
                strpos($message, "Coba 'toko-jaya-2'") !== false,
                'Message must suggest an available alternative. Got: ' . $message
            );

            $this->assertSame(
                0,
                (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
                'A rejected slug must not leave a half-created user behind.'
            );
            return;
        }

        $this->assertTrue(false, 'Registration with a taken slug must fail.');
    }

    private function routePrefixesComeFromActualRouteDefinitions(): void
    {
        $prefixes = SystemRouteSlugRegistry::reservedPrefixes();
        foreach (['login', 'google-login', 'fitur', 'produk', 'security-report', 'syarat-ketentuan', 'kebijakan-privasi', 'admin', 'api'] as $routePrefix) {
            $this->assertTrue(
                in_array($routePrefix, $prefixes, true),
                "Registered route prefix '{$routePrefix}' must be reserved for showroom slugs."
            );
        }
        $this->assertTrue(! in_array('slug', $prefixes, true), 'Dynamic showroom route parameters must not be reserved.');
    }

    private function publicDocumentRootEntriesAreReservedDynamically(): void
    {
        $rootEntries = SystemRouteSlugRegistry::publicDocumentRootPrefixes();
        $reserved = SystemRouteSlugRegistry::reservedPrefixes();

        foreach ($rootEntries as $entry) {
            $this->assertTrue(
                in_array($entry, $reserved, true),
                "Actual public document-root entry '{$entry}' must be reserved."
            );
        }

        foreach (['assets', 'uploads', 'tester'] as $knownCurrentEntry) {
            $entryPath = dirname(__DIR__, 2) . '/public/' . $knownCurrentEntry;
            if (is_file($entryPath) || is_dir($entryPath)) {
                $this->assertTrue(
                    in_array($knownCurrentEntry, $reserved, true),
                    "Existing public path '{$knownCurrentEntry}' must not be available as a showroom slug."
                );
            }
        }
    }

    private function trustedCustomDomainMetadataAllowsLegacyReservedSlug(): void
    {
        $reserved = SystemRouteSlugRegistry::reservedPrefixes();
        $legacyRouteSlug = ShowroomMetadataTargetResolver::resolve('/admin', $reserved, 'admin');
        $legacyStaticPathSlug = ShowroomMetadataTargetResolver::resolve('/assets', $reserved, 'assets');
        $activeCustomDomainRoot = ShowroomMetadataTargetResolver::resolve('/', $reserved, 'admin');
        $mainDomainRoute = ShowroomMetadataTargetResolver::resolve('/admin', $reserved);

        $this->assertSame('admin', $legacyRouteSlug['slug'], 'An active custom domain must retain branding for a legacy route-colliding showroom slug.');
        $this->assertSame('assets', $legacyStaticPathSlug['slug'], 'An active custom domain must retain branding for a legacy static-path showroom slug.');
        $this->assertSame('admin', $activeCustomDomainRoot['slug'], 'An active custom domain must retain its trusted showroom branding at the normalized root path.');
        $this->assertSame(null, $mainDomainRoute['slug'], 'The main-domain route must remain reserved for its system page.');

        $indexSource = (string) file_get_contents(dirname(__DIR__, 2) . '/public/index.php');
        $this->assertTrue(
            preg_match(
                '/loadShowroomShareMetadata\(\s*\$basePath,\s*\$metadataPath,\s*is_array\(\$reservedRoutePrefixes\)\s*\?\s*\$reservedRoutePrefixes\s*:\s*\[\],\s*\$customDomainShowroomSlug\s*!==\s*\x27\x27\s*\?\s*\$customDomainShowroomSlug\s*:\s*null\s*\)/s',
                $indexSource
            ) === 1,
            'The SSR metadata loader must receive the slug resolved from the active custom domain as trusted context.'
        );
    }

    private function metadataTargetRejectsAmbiguousAndReservedPaths(): void
    {
        $reserved = SystemRouteSlugRegistry::reservedPrefixes();
        $expectedEmptyTarget = ['slug' => null, 'referral_code' => null];

        foreach (['/%61dmin', '/%61ssets', '/../admin', '/%2e%2e/admin', '/%2fadmin', '/%5cadmin', '/%252fadmin', '/%6'] as $path) {
            $this->assertSame(
                $expectedEmptyTarget,
                ShowroomMetadataTargetResolver::resolve($path, $reserved),
                "Invalid or reserved metadata path '{$path}' must not reach a showroom lookup."
            );
        }

        $this->assertSame(
            ['slug' => 'bekasi-motor', 'referral_code' => null],
            ShowroomMetadataTargetResolver::resolve('/bekasi-motor', $reserved),
            'A valid, non-reserved showroom slug should continue to resolve.'
        );
        $this->assertSame(
            $expectedEmptyTarget,
            ShowroomMetadataTargetResolver::resolve('/%2fadmin', $reserved, 'trusted-legacy-showroom'),
            'Malformed or ambiguous request paths must not bypass validation through trusted custom-domain context.'
        );
    }

    private function reservedRouteSlugIsRejectedBeforeCreatingAnAccount(): void
    {
        [$pdo, $service] = $this->makeService();

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->register([
                'role' => 'seller',
                'name' => 'Pemilik',
                'email' => 'route@example.test',
                'password' => 'RahasiaKu123',
                'showroom' => [
                    'name' => 'Login Motor',
                    'slug' => 'login',
                    'city_name' => 'Surabaya',
                ],
            ]);
        }, 'showroom.slug');

        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());

        [$pdo, $service] = $this->makeService();
        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->register([
                'role' => 'seller',
                'name' => 'Pemilik',
                'email' => 'static-path@example.test',
                'password' => 'RahasiaKu123',
                'showroom' => [
                    'name' => 'Assets Motor',
                    'slug' => 'assets',
                    'city_name' => 'Surabaya',
                ],
            ]);
        }, 'showroom.slug');
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn());
    }

    /** Alamat showroom boleh 1 huruf (carlynk.id/x). */
    private function oneLetterSlugIsAccepted(): void
    {
        [$pdo, $service] = $this->makeService();

        $service->register([
            'role' => 'seller',
            'name' => 'Pemilik',
            'email' => 'satu@example.test',
            'password' => 'RahasiaKu123',
            'showroom' => ['name' => 'X Motor', 'slug' => 'X', 'city_name' => 'Kota Bekasi', 'phone_number' => '08111000111'],
        ]);

        $this->assertSame('x', (string) $pdo->query('SELECT slug FROM showrooms LIMIT 1')->fetchColumn());
    }

    /** Isian yang tidak menyisakan huruf atau angka sama sekali tetap ditolak. */
    private function slugWithoutLettersOrNumbersIsRejected(): void
    {
        [, $service] = $this->makeService();

        $this->expectException(ValidationException::class, function () use ($service): void {
            $service->register([
                'role' => 'seller',
                'name' => 'Pemilik',
                'email' => 'kosong@example.test',
                'password' => 'RahasiaKu123',
                'showroom' => ['name' => 'Toko', 'slug' => '!!-', 'city_name' => 'Kota Bekasi', 'phone_number' => '08111000111'],
            ]);
        }, 'showroom.slug');
    }

    /** a, s, dan af dipakai tautan sistem (/a/..., /s/..., /af/...). */
    private function oneLetterSystemWordsAreRejected(): void
    {
        foreach (['a', 's', 'af'] as $slug) {
            [$pdo, $service] = $this->makeService();

            $this->expectException(ValidationException::class, function () use ($service, $slug): void {
                $service->register([
                    'role' => 'seller',
                    'name' => 'Pemilik',
                    'email' => $slug . '@example.test',
                    'password' => 'RahasiaKu123',
                    'showroom' => ['name' => 'Toko', 'slug' => $slug, 'city_name' => 'Kota Bekasi', 'phone_number' => '08111000111'],
                ]);
            }, 'showroom.slug');
            $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(), "No account is created for the system word '{$slug}'.");
        }
    }

    private function registerRequest(array $body): Request
    {
        return new Request('POST', '/api/auth/register', '/api/auth/register', [], $body);
    }

    /**
     * @return array{0: PDO, 1: AuthService}
     */
    private function makeService(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL,
            name TEXT NOT NULL,
            phone_number TEXT NULL,
            email TEXT NOT NULL,
            email_verified_at TEXT NULL DEFAULT CURRENT_TIMESTAMP,
            password_hash TEXT NULL,
            address TEXT NULL,
            account_status TEXT NOT NULL,
            is_approved INTEGER NOT NULL DEFAULT 0,
            otp_code TEXT NULL,
            otp_expires_at TEXT NULL,
            security_key TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            address TEXT NULL,
            city_name TEXT NULL,
            phone_number TEXT NULL,
            bank_account_number TEXT NULL,
            bank_type TEXT NULL,
            bank_account_name TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE user_auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL, showroom_id INTEGER NULL,
            selector TEXT NULL,
            hashed_validator TEXT NULL,
            expires_at TEXT NULL,
            last_used_at TEXT NULL,
            revoked_at TEXT NULL,
            created_at TEXT NULL,
            updated_at TEXT NULL,
            deleted_at TEXT NULL
        )');

        $service = new AuthService(
            $pdo,
            new AuthUserRepository($pdo),
            new AuthTokenRepository($pdo),
            new ShowroomRepository($pdo)
        );

        return [$pdo, $service];
    }
}
