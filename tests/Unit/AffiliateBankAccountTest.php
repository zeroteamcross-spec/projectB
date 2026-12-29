<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Core\Validation\BankAccountInput;
use App\Modules\Affiliate\Mappers\AffiliateMapper;
use App\Modules\Affiliate\Repositories\AffiliateClickLogRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionLedgerRepository;
use App\Modules\Affiliate\Repositories\AffiliateCommissionRuleRepository;
use App\Modules\Affiliate\Repositories\AffiliateRepository;
use App\Modules\Affiliate\Repositories\AffiliateSettlementRepository;
use App\Modules\Affiliate\Requests\UpdateAffiliateBankAccountRequest;
use App\Modules\Affiliate\Requests\UpsertSellerAffiliateRequest;
use App\Modules\Affiliate\Services\AffiliateService;
use App\Modules\MasterData\Repositories\MasterDataRepository;
use App\Modules\MasterData\Support\BankMaster;
use PDO;
use Tests\TestCase;

/**
 * Rekening komisi Marketing (tugas 085): Bank dari Master Bank, Nomor
 * rekening, Atas nama. Di form pemilik showroom dan Profil marketing boleh
 * kosong selama belum pernah diisi; bila salah satu diisi ketiganya wajib;
 * sekali tersimpan tidak bisa dikosongkan. Admin melihatnya saat mencairkan.
 */
class AffiliateBankAccountTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller'];

    public function run(): void
    {
        $this->inputRulesMatchTheMitraAccount();
        $this->ownerFormBankIsOptionalButCompleteWhenFilled();
        $this->storedBankCannotBeEmptiedAndKeepsAnInactiveBank();
        $this->marketingSavesTheirOwnBankInProfile();
        $this->adminPayoutListsShowTheMarketingBank();
    }

    private function inputRulesMatchTheMitraAccount(): void
    {
        $active = ['bca', 'mandiri'];

        [$bank, $errors] = BankAccountInput::check([], $active, null, false);
        $this->assertSame([], $errors, 'Boleh kosong ketiganya bila tidak wajib.');
        $this->assertSame(null, $bank['bank_type']);

        [, $errors] = BankAccountInput::check(['bank_account_number' => '123456'], $active, null, false);
        $this->assertSame(['bank_type', 'bank_account_name'], array_keys($errors), 'Salah satu diisi: ketiganya wajib.');

        [, $errors] = BankAccountInput::check([], $active, null, true);
        $this->assertSame('Bank wajib dipilih.', $errors['bank_type'] ?? null);
        $this->assertSame('Nomor rekening wajib diisi.', $errors['bank_account_number'] ?? null);
        $this->assertSame('Atas nama rekening wajib diisi.', $errors['bank_account_name'] ?? null);

        [, $errors] = BankAccountInput::check(['bank_type' => 'bni', 'bank_account_number' => '1234', 'bank_account_name' => str_repeat('a', 226)], $active, null, true);
        $this->assertSame('Pilih bank dari daftar.', $errors['bank_type'] ?? null);
        $this->assertSame('Nomor rekening harus 5-20 angka.', $errors['bank_account_number'] ?? null);
        $this->assertSame('Atas nama rekening maksimal 225 karakter.', $errors['bank_account_name'] ?? null);

        [$bank, $errors] = BankAccountInput::check(['bank_type' => ' BCA ', 'bank_account_number' => '123-456 7890', 'bank_account_name' => ' Andi   Wijaya '], $active, null, true);
        $this->assertSame([], $errors);
        $this->assertSame(['bank_type' => 'bca', 'bank_account_number' => '1234567890', 'bank_account_name' => 'Andi Wijaya'], $bank);

        [, $errors] = BankAccountInput::check(['bank_type' => 'lama', 'bank_account_number' => '123456', 'bank_account_name' => 'Andi'], $active, 'lama', true);
        $this->assertSame([], $errors, 'Bank tersimpan yang sudah nonaktif tetap diterima.');

        // Form request pemilik showroom: bentuk isian diperiksa sebelum service.
        try {
            (new UpsertSellerAffiliateRequest($this->request('PATCH', $this->payload('andi') + ['bank_account_name' => 'Andi'])))->validate();
            $this->assertTrue(false, 'Rekening setengah diisi seharusnya ditolak.');
        } catch (ValidationException $exception) {
            $this->assertSame(['bank_type', 'bank_account_number'], array_keys($exception->errors()));
        }
        $valid = (new UpsertSellerAffiliateRequest($this->request('PATCH', $this->payload('andi'))))->validate();
        $this->assertSame('andi', $valid['referral_code'], 'Tanpa rekening: form pemilik tetap lolos.');

        try {
            (new UpdateAffiliateBankAccountRequest($this->request('PATCH', [])))->validate();
            $this->assertTrue(false, 'Form rekening Profil kosong seharusnya ditolak.');
        } catch (ValidationException $exception) {
            $this->assertSame(['bank_type', 'bank_account_number', 'bank_account_name'], array_keys($exception->errors()));
        }
    }

    private function ownerFormBankIsOptionalButCompleteWhenFilled(): void
    {
        [$pdo, $service] = $this->fixture();

        $plain = $service->createManaged(self::SELLER, $this->payload('andi'));
        $this->assertSame(false, $plain['has_bank_account'], 'Marketing tanpa rekening boleh dibuat.');
        $this->assertSame(null, $plain['bank_type']);

        $this->expectException(ValidationException::class, fn () => $service->createManaged(self::SELLER, $this->payload('budi') + [
            'bank_type' => 'bca', 'bank_account_number' => '', 'bank_account_name' => '',
        ]), 'bank_account_number');
        $this->expectException(ValidationException::class, fn () => $service->createManaged(self::SELLER, $this->payload('budi') + [
            'bank_type' => 'lama', 'bank_account_number' => '123456', 'bank_account_name' => 'Budi',
        ]), 'bank_type');
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM affiliates')->fetchColumn(), 'Rekening salah: akun tidak dibuat.');

        $withBank = $service->createManaged(self::SELLER, $this->payload('budi') + [
            'bank_type' => 'mandiri', 'bank_account_number' => '1300 0123 4567', 'bank_account_name' => 'Budi Santoso',
        ]);
        $this->assertSame('mandiri', $withBank['bank_type']);
        $this->assertSame('130001234567', $withBank['bank_account_number']);
        $this->assertSame('Budi Santoso', $withBank['bank_account_name']);
        $this->assertSame(true, $withBank['has_bank_account']);

        $updated = $service->updateManaged(self::SELLER, (int) $plain['id'], $this->payload('andi') + [
            'bank_type' => 'bca', 'bank_account_number' => '7654321', 'bank_account_name' => 'Andi',
        ]);
        $this->assertSame('bca', $updated['bank_type'], 'Pemilik showroom bisa mengisi rekening Marketing lama.');
        $this->assertSame(true, $service->sellerDetail(self::SELLER, (int) $plain['id'])['has_bank_account']);
        $this->assertSame('bca', $this->listBank($service, (int) $plain['id']), 'Daftar Marketing pemilik membawa rekening.');
    }

    private function storedBankCannotBeEmptiedAndKeepsAnInactiveBank(): void
    {
        [$pdo, $service] = $this->fixture();
        $andi = $service->createManaged(self::SELLER, $this->payload('andi') + [
            'bank_type' => 'bca', 'bank_account_number' => '1234567', 'bank_account_name' => 'Andi',
        ]);
        $id = (int) $andi['id'];

        $this->expectException(ValidationException::class, fn () => $service->updateManaged(self::SELLER, $id, $this->payload('andi') + [
            'bank_type' => '', 'bank_account_number' => '', 'bank_account_name' => '',
        ]), 'bank_type');
        $this->assertSame('bca', $pdo->query("SELECT bank_type FROM affiliates WHERE id = {$id}")->fetchColumn(), 'Rekening tersimpan tidak bisa dikosongkan.');

        $statusOnly = $service->updateManaged(self::SELLER, $id, $this->payload('andi', 'inactive'));
        $this->assertSame('bca', $statusOnly['bank_type'], 'Tanpa isian rekening: rekening tidak berubah.');

        $pdo->exec("UPDATE affiliates SET bank_type = 'lama' WHERE id = {$id}");
        $kept = $service->updateManaged(self::SELLER, $id, $this->payload('andi') + [
            'bank_type' => 'lama', 'bank_account_number' => '1234567', 'bank_account_name' => 'Andi W',
        ]);
        $this->assertSame('lama', $kept['bank_type'], 'Bank yang sudah dinonaktifkan tetap boleh disimpan pemiliknya.');
        $this->assertSame('Andi W', $kept['bank_account_name']);
    }

    private function marketingSavesTheirOwnBankInProfile(): void
    {
        [$pdo, $service] = $this->fixture();
        $andi = $service->createManaged(self::SELLER, $this->payload('andi'));
        $marketing = ['id' => (int) $andi['user_id'], 'role' => 'affiliate_admin'];

        $this->expectException(ValidationException::class, fn () => $service->updateOwnBankAccount($marketing, []), 'bank_type');
        $this->expectException(ValidationException::class, fn () => $service->updateOwnBankAccount($marketing, [
            'bank_type' => 'bni', 'bank_account_number' => '123456', 'bank_account_name' => 'Andi',
        ]), 'bank_type');
        $this->expectException(ForbiddenException::class, fn () => $service->updateOwnBankAccount(self::SELLER, [
            'bank_type' => 'bca', 'bank_account_number' => '123456', 'bank_account_name' => 'Andi',
        ]));

        $saved = $service->updateOwnBankAccount($marketing, [
            'bank_type' => 'BCA', 'bank_account_number' => '0123 456 789', 'bank_account_name' => 'Andi Wijaya',
        ]);
        $this->assertSame('bca', $saved['bank_type']);
        $this->assertSame('0123456789', $saved['bank_account_number'], 'Angka nol di depan tetap ada.');
        $this->assertSame('Andi Wijaya', $saved['bank_account_name']);
        $this->assertSame('bca', (new AffiliateRepository($pdo))->findByUserId($marketing['id'])['bank_type'], 'Profil marketing (GET /api/affiliate/me) membaca rekeningnya.');
        $this->assertSame('0123456789', $service->sellerDetail(self::SELLER, (int) $andi['id'])['bank_account_number'], 'Pemilik showroom melihat rekening yang diisi Marketing.');
        $this->assertSame(1, (int) $pdo->query("SELECT COUNT(*) FROM affiliates WHERE bank_account_number = '0123456789'")->fetchColumn());
    }

    private function adminPayoutListsShowTheMarketingBank(): void
    {
        $ledgerKeys = array_fill_keys(['accrued_at', 'amount', 'base_amount', 'buyer_user_id', 'commission_amount', 'commission_type',
            'commission_value_snapshot', 'created_at', 'currency', 'entry_type', 'finality_event', 'ledger_status', 'notes', 'paid_out_at',
            'payment_type', 'pending_at', 'rule_source', 'seller_user_id', 'settlement_id', 'showroom_id', 'source_id', 'source_type',
            'status_reason', 'transaction_code', 'transaction_id', 'transaction_status', 'updated_at', 'voided_at'], null);
        $batchKeys = array_fill_keys(['affiliate_email', 'affiliate_user_id', 'approved_by', 'cancelled_at', 'cancelled_by', 'created_at',
            'currency', 'ledger_count', 'notes', 'paid_by', 'payment_method', 'payment_note', 'payment_reference', 'period_end',
            'period_start', 'proof_file_url', 'requested_amount', 'requested_at', 'requested_by', 'settled_at', 'settlement_code',
            'status', 'updated_at'], null);

        $ledger = AffiliateMapper::ledger($ledgerKeys + [
            'id' => 5, 'affiliate_id' => 3, 'affiliate_user_id' => 30, 'referral_code' => 'andi',
            'affiliate_name' => 'Andi', 'affiliate_email' => 'andi@example.test',
            'affiliate_bank_type' => 'bca', 'affiliate_bank_account_number' => '1234567', 'affiliate_bank_account_name' => 'Andi',
        ]);
        $this->assertSame('bca', $ledger['affiliate']['bank_type'], 'Komisi siap dicairkan membawa rekening Marketing.');
        $this->assertSame('1234567', $ledger['affiliate']['bank_account_number']);
        $this->assertSame(true, $ledger['affiliate']['has_bank_account']);

        $settlement = AffiliateMapper::settlement($batchKeys + [
            'id' => 8, 'affiliate_id' => 3, 'referral_code' => 'andi', 'affiliate_name' => 'Andi',
            'affiliate_bank_type' => null, 'affiliate_bank_account_number' => null, 'affiliate_bank_account_name' => null,
        ]);
        $this->assertSame(false, $settlement['affiliate']['has_bank_account'], 'Settlement: rekening belum diisi.');
        $this->assertSame(null, $settlement['affiliate']['bank_type']);

        $mine = AffiliateMapper::ledger($ledgerKeys + ['id' => 6, 'affiliate_id' => 3, 'affiliate_user_id' => 30, 'referral_code' => 'andi']);
        $this->assertSame(false, array_key_exists('bank_type', $mine['affiliate']), 'Query tanpa kolom rekening: tidak ada isian rekening.');
    }

    private function listBank(AffiliateService $service, int $affiliateId): ?string
    {
        foreach ($service->listBySeller(self::SELLER, 1, [])['affiliates'] as $affiliate) {
            if ((int) $affiliate['id'] === $affiliateId) {
                return $affiliate['bank_type'];
            }
        }

        return null;
    }

    private function payload(string $code, string $status = 'active'): array
    {
        return [
            'name' => ucfirst($code),
            'email' => $code . '@example.test',
            'phone_number' => '0812 3456 7890',
            'referral_code' => $code,
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
            'status' => $status,
        ];
    }

    private function request(string $method, array $body): Request
    {
        return new Request($method, '/api/seller/affiliates/1', '/api/seller/affiliates/1', [], $body);
    }

    /** @return array{0: PDO, 1: AffiliateService} */
    private function fixture(): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, name TEXT, phone_number TEXT, email TEXT, password_hash TEXT,
            address TEXT, account_status TEXT, is_approved INTEGER, created_at TEXT, updated_at TEXT, deleted_at TEXT
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES (1, 'seller', 'Pemilik', 'pemilik@example.test', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT NULL, name TEXT, address TEXT NULL, phone_number TEXT NULL,
            header_logo_url TEXT NULL, header_color TEXT NULL, icon_url TEXT NULL, tab_title TEXT NULL, city_name TEXT NULL, selected_plan_marketing_limit INTEGER NULL,
            selected_plan_allows_custom_domain INTEGER NULL, is_affiliate_chat_to_showroom INTEGER NOT NULL DEFAULT 0,
            created_at TEXT, deleted_at TEXT
        )');
        $pdo->exec("INSERT INTO showrooms (id, user_id, slug, name, created_at) VALUES (100, 1, 'focus-motor', 'Focus Motor', '2026-12-01 00:00:00')");
        $pdo->exec('CREATE TABLE affiliates (
            id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT,
            commission_type TEXT, commission_percent REAL, commission_flat REAL,
            total_clicks INTEGER DEFAULT 0, total_transactions INTEGER DEFAULT 0, total_commission REAL DEFAULT 0,
            status TEXT, created_at TEXT, updated_at TEXT, deleted_at TEXT,
            bank_type TEXT NULL, bank_account_number TEXT NULL, bank_account_name TEXT NULL
        )');
        $pdo->exec('CREATE TABLE api_versions (id INTEGER PRIMARY KEY, resource_name TEXT, display_name TEXT, version_number TEXT)');
        $pdo->exec('CREATE TABLE master_data (id INTEGER PRIMARY KEY AUTOINCREMENT, master_key TEXT NOT NULL, data_json TEXT NOT NULL, api_version_id INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL)');
        $stmt = $pdo->prepare("INSERT INTO master_data (master_key, data_json, created_at) VALUES ('payments.banks', :json, '2026-12-29 00:00:00')");
        $stmt->execute(['json' => json_encode(['banks' => [
            ['slug' => 'bca', 'bank_name' => 'BCA', 'status' => 'active'],
            ['slug' => 'mandiri', 'bank_name' => 'Bank Mandiri'],
            ['slug' => 'lama', 'bank_name' => 'Bank Lama', 'status' => 'inactive'],
        ]])]);

        $service = new AffiliateService(
            $pdo,
            new AffiliateRepository($pdo),
            new AffiliateClickLogRepository($pdo),
            new AffiliateCommissionLedgerRepository($pdo),
            new AffiliateCommissionRuleRepository($pdo),
            new AffiliateSettlementRepository($pdo),
            null,
            null,
            null,
            null,
            new BankMaster(new MasterDataRepository($pdo))
        );

        return [$pdo, $service];
    }
}
