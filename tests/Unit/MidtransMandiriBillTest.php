<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Payment\Midtrans\MidtransConfig;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Infrastructure\Payment\Midtrans\MidtransPaymentAdapter;
use App\Modules\Showrooms\Support\MidtransChargeData;
use Tests\TestCase;

/**
 * Mandiri dibuat sebagai Mandiri Bill Payment (echannel), bukan bank_transfer:
 * untuk "bank" => "mandiri" Midtrans membuat VA Permata (dicek di sandbox
 * 2026-12-18). Pembeli dan showroom membayar dengan kode perusahaan
 * (biller_code) dan kode pembayaran (bill_key).
 */
class MidtransMandiriBillTest extends TestCase
{
    private const MANDIRI_RESPONSE = [
        'status_code' => '201',
        'status_message' => 'OK, Mandiri Bill transaction is successful',
        'transaction_id' => 'MID-MANDIRI-1',
        'payment_type' => 'echannel',
        'transaction_status' => 'pending',
        'gross_amount' => '5000000.00',
        'bill_key' => '123456789012',
        'biller_code' => '70012',
    ];

    public function run(): void
    {
        $this->showroomMandiriUsesBillPayment();
        $this->showroomOtherBanksStayVirtualAccounts();
        $this->showroomMandiriCodesAreKept();
        $this->emailRowsShowTheMandiriCodes();
        $this->bookingMandiriUsesBillPayment();
    }

    private function showroomMandiriUsesBillPayment(): void
    {
        $now = strtotime('2026-12-18 10:00:00');
        [$payload, $expiresAt] = MidtransChargeData::methodPayload('mandiri', $now);

        $this->assertSame('echannel', $payload['payment_type']);
        $this->assertTrue(! isset($payload['bank_transfer']), 'Mandiri must not be sent as bank_transfer');
        $this->assertTrue(strlen($payload['echannel']['bill_info1']) <= 10, 'bill_info1 is at most 10 characters');
        $this->assertTrue(strlen($payload['echannel']['bill_info2']) <= 30, 'bill_info2 is at most 30 characters');
        $this->assertSame(['expiry_duration' => 24, 'unit' => 'hour'], $payload['custom_expiry']);
        $this->assertSame('2026-12-19 10:00:00', $expiresAt);
    }

    private function showroomOtherBanksStayVirtualAccounts(): void
    {
        foreach (['bca', 'bni', 'bri'] as $bank) {
            [$payload] = MidtransChargeData::methodPayload($bank, time());
            $this->assertSame('bank_transfer', $payload['payment_type']);
            $this->assertSame(['bank' => $bank], $payload['bank_transfer']);
        }

        $this->assertSame(
            ['method' => 'va', 'va_number' => '12345', 'bank' => 'bca'],
            MidtransChargeData::virtualAccount(['va_numbers' => [['bank' => 'bca', 'va_number' => '12345']]])
        );
    }

    private function showroomMandiriCodesAreKept(): void
    {
        $this->assertSame([
            'method' => 'va',
            'bank' => 'mandiri',
            'va_number' => null,
            'bill_key' => '123456789012',
            'biller_code' => '70012',
        ], MidtransChargeData::virtualAccount(self::MANDIRI_RESPONSE));
    }

    private function emailRowsShowTheMandiriCodes(): void
    {
        $this->assertSame([
            'Bank' => 'MANDIRI',
            'Kode perusahaan' => '70012',
            'Kode pembayaran' => '123456789012',
        ], MidtransChargeData::instructionRows(MidtransChargeData::virtualAccount(self::MANDIRI_RESPONSE), 'lihat di halaman Tagihan'));

        $this->assertSame([
            'Bank' => 'BNI',
            'Nomor Virtual Account' => '9988',
        ], MidtransChargeData::instructionRows(['bank' => 'bni', 'va_number' => '9988'], 'lihat di halaman Tagihan'));

        $this->assertSame([
            'Bank' => 'BRI',
            'Nomor Virtual Account' => 'lihat di halaman Tagihan',
        ], MidtransChargeData::instructionRows(['bank' => 'bri'], 'lihat di halaman Tagihan'));
    }

    private function bookingMandiriUsesBillPayment(): void
    {
        $config = new MidtransConfig(['server_key' => 'test-server-key']);
        $http = new MidtransMandiriBillFakeHttpClient($config);
        $http->response = self::MANDIRI_RESPONSE;
        $adapter = new MidtransPaymentAdapter($config, $http);

        $session = $adapter->createInitialPayment([
            'id' => 1,
            'transaction_code' => 'TRX-MANDIRI',
            'car_id' => 10,
            'payment_type' => 'dp',
            'dp_amount' => 5000000,
            'car_price' => 200000000,
        ], ['name' => 'Pembeli', 'email' => 'pembeli@contoh.id'], 'mandiri_va', 'ORDER-MANDIRI-1');

        $sent = $http->payloads[0] ?? [];
        $this->assertSame('echannel', $sent['payment_type'] ?? null);
        $this->assertTrue(! isset($sent['bank_transfer']), 'Booking Mandiri must not be sent as bank_transfer');
        $this->assertTrue(strlen($sent['echannel']['bill_info1'] ?? '') <= 10, 'bill_info1 is at most 10 characters');
        $this->assertTrue(strlen($sent['echannel']['bill_info2'] ?? '') <= 30, 'bill_info2 is at most 30 characters');
        $this->assertSame('mandiri_va', $session['payment_method']);
        $this->assertSame('mandiri', $session['payment_data']['bank']);
        $this->assertSame('123456789012', $session['payment_data']['bill_key']);
        $this->assertSame('70012', $session['payment_data']['biller_code']);
        $this->assertSame(null, $session['payment_data']['va_number']);

        // BNI dan BRI tetap Virtual Account biasa.
        $http->response = ['transaction_status' => 'pending', 'va_numbers' => [['bank' => 'bni', 'va_number' => '8808']]];
        $adapter->createInitialPayment([
            'id' => 2,
            'transaction_code' => 'TRX-BNI',
            'car_id' => 10,
            'payment_type' => 'dp',
            'dp_amount' => 5000000,
            'car_price' => 200000000,
        ], ['name' => 'Pembeli', 'email' => 'pembeli@contoh.id'], 'bni_va', 'ORDER-BNI-1');
        $this->assertSame('bank_transfer', $http->payloads[1]['payment_type'] ?? null);
        $this->assertSame(['bank' => 'bni'], $http->payloads[1]['bank_transfer'] ?? null);
    }
}

class MidtransMandiriBillFakeHttpClient extends MidtransHttpClient
{
    public array $payloads = [];

    public array $response = [];

    public function get(string $path): array
    {
        return ['transaction_status' => 'pending'];
    }

    public function post(string $path, array $payload, ?string $idempotencyKey = null): array
    {
        $this->payloads[] = $payload;

        return $this->response + ['order_id' => $payload['transaction_details']['order_id'] ?? null];
    }
}
