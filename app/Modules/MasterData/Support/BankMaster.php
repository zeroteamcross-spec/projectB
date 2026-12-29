<?php

declare(strict_types=1);

namespace App\Modules\MasterData\Support;

use App\Modules\MasterData\Repositories\MasterDataRepository;

/**
 * Daftar bank dari Master Bank (`master_data.payments.banks`, diatur admin).
 * Rekening disimpan sebagai slug bank (mis. "bca"); hanya bank aktif yang
 * boleh dipilih untuk rekening baru. Dibaca sekali per request.
 */
final class BankMaster
{
    public const MASTER_KEY = 'payments.banks';

    private MasterDataRepository $masters;

    /** @var list<array<string, mixed>>|null */
    private ?array $banks = null;

    public function __construct(MasterDataRepository $masters)
    {
        $this->masters = $masters;
    }

    /** @return list<string> slug bank yang aktif (huruf kecil). */
    public function activeSlugs(): array
    {
        $slugs = [];
        foreach ($this->banks() as $bank) {
            $slug = strtolower(trim((string) ($bank['slug'] ?? '')));
            if ($slug !== '' && ($bank['status'] ?? 'active') !== 'inactive') {
                $slugs[] = $slug;
            }
        }

        return $slugs;
    }

    /** @return list<array<string, mixed>> */
    private function banks(): array
    {
        if ($this->banks === null) {
            $master = $this->masters->findByKey(self::MASTER_KEY);
            $data = $master ? json_decode((string) ($master['data_json'] ?? ''), true) : null;
            $banks = is_array($data) ? ($data['banks'] ?? []) : [];
            $this->banks = is_array($banks) ? array_values(array_filter($banks, 'is_array')) : [];
        }

        return $this->banks;
    }
}
