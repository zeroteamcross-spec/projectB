<?php

declare(strict_types=1);

namespace App\Modules\Cars\Services;

use App\Modules\Cars\Support\CarBodyTypes;
use App\Modules\MasterData\Repositories\MasterDataRepository;

/**
 * Membaca jenis bodi (SUV, MPV, ...) per merek+model dari master data
 * `cars.brands`. Mobil hanya menyimpan brand_name/model_name sebagai teks,
 * jadi pencocokan dilakukan dengan nama yang dinormalkan (huruf kecil,
 * tanpa spasi di ujung) -- sama seperti data mobil "TOYOTA" vs "Toyota".
 */
class CarBodyTypeService
{
    private const MASTER_KEY = 'cars.brands';

    private MasterDataRepository $masters;

    /** @var array<string, string>|null kunci "merek|model" => jenis */
    private ?array $map = null;

    public function __construct(MasterDataRepository $masters)
    {
        $this->masters = $masters;
    }

    public static function key(?string $brand, ?string $model): string
    {
        return strtolower(trim((string) $brand)) . '|' . strtolower(trim((string) $model));
    }

    /**
     * @return array<string, string> kunci "merek|model" => jenis. Model
     *         tanpa jenis tidak masuk peta (berarti "lainnya").
     */
    public function map(): array
    {
        if ($this->map !== null) {
            return $this->map;
        }

        $this->map = [];
        $master = $this->masters->findByKey(self::MASTER_KEY);
        $data = $master ? (json_decode((string) $master['data_json'], true) ?: []) : [];

        foreach ($data['brands'] ?? [] as $brand) {
            foreach ($brand['models'] ?? [] as $model) {
                $type = strtolower(trim((string) ($model['body_type'] ?? '')));
                if ($type === '' || ! array_key_exists($type, CarBodyTypes::LABELS)) {
                    continue;
                }

                $this->map[self::key($brand['name'] ?? '', $model['name'] ?? '')] = $type;
            }
        }

        return $this->map;
    }

    public function typeFor(?string $brand, ?string $model): string
    {
        return $this->map()[self::key($brand, $model)] ?? CarBodyTypes::OTHER;
    }

    /**
     * Filter repository untuk satu jenis. "lainnya" = model berjenis
     * lainnya ATAU model yang belum diberi jenis, jadi disaring dengan
     * mengecualikan semua model berjenis lain.
     *
     * @return array{brand_model_pairs?: list<array{0:string,1:string}>, exclude_brand_model_pairs?: list<array{0:string,1:string}>}
     */
    public function filtersFor(string $type): array
    {
        $type = CarBodyTypes::normalize($type);
        $matching = [];
        $others = [];

        foreach ($this->map() as $key => $modelType) {
            $pair = explode('|', $key, 2);
            if ($modelType === $type) {
                $matching[] = $pair;
            } elseif ($modelType !== CarBodyTypes::OTHER) {
                $others[] = $pair;
            }
        }

        return $type === CarBodyTypes::OTHER
            ? ['exclude_brand_model_pairs' => $others]
            : ['brand_model_pairs' => $matching];
    }

    /**
     * @param list<array{brand_name:?string, model_name:?string, total:int|string}> $rows
     * @return array<string, int> jumlah mobil per jenis (hanya yang > 0)
     */
    public function countByType(array $rows): array
    {
        $counts = [];

        foreach ($rows as $row) {
            $type = $this->typeFor($row['brand_name'] ?? '', $row['model_name'] ?? '');
            $counts[$type] = ($counts[$type] ?? 0) + (int) ($row['total'] ?? 0);
        }

        return array_filter($counts, static fn (int $total): bool => $total > 0);
    }
}
