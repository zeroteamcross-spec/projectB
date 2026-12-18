<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Payment\Midtrans\MidtransConfig;
use Tests\TestCase;

/**
 * Pindah ke Midtrans production cukup dengan MIDTRANS_IS_PRODUCTION=true:
 * alamat API ikut pindah kecuali sengaja ditimpa.
 */
class MidtransEnvironmentConfigTest extends TestCase
{
    private const KEYS = ['MIDTRANS_IS_PRODUCTION', 'MIDTRANS_SNAP_BASE_URL', 'MIDTRANS_CORE_API_BASE_URL'];

    public function run(): void
    {
        $this->sandboxModeUsesSandboxAddresses();
        $this->productionModeUsesProductionAddresses();
        $this->explicitAddressStillWins();
        $this->mismatchIsDetected();
    }

    private function sandboxModeUsesSandboxAddresses(): void
    {
        $config = $this->midtransConfig(['MIDTRANS_IS_PRODUCTION' => 'false']);
        $this->assertSame(false, $config['is_production']);
        $this->assertSame('https://api.sandbox.midtrans.com', $config['core_api_base_url']);
        $this->assertSame('https://app.sandbox.midtrans.com', $config['snap_base_url']);

        $unset = $this->midtransConfig([]);
        $this->assertSame('https://api.sandbox.midtrans.com', $unset['core_api_base_url'], 'Without the switch the app stays on sandbox.');
    }

    private function productionModeUsesProductionAddresses(): void
    {
        $config = $this->midtransConfig(['MIDTRANS_IS_PRODUCTION' => 'true']);
        $this->assertSame(true, $config['is_production']);
        $this->assertSame('https://api.midtrans.com', $config['core_api_base_url']);
        $this->assertSame('https://app.midtrans.com', $config['snap_base_url']);

        $empty = $this->midtransConfig(['MIDTRANS_IS_PRODUCTION' => 'true', 'MIDTRANS_CORE_API_BASE_URL' => '  ']);
        $this->assertSame('https://api.midtrans.com', $empty['core_api_base_url'], 'An empty address line counts as not set.');
        $this->assertTrue((new MidtransConfig($config))->apiMatchesEnvironment());
    }

    private function explicitAddressStillWins(): void
    {
        $config = $this->midtransConfig([
            'MIDTRANS_IS_PRODUCTION' => 'true',
            'MIDTRANS_CORE_API_BASE_URL' => 'https://api.midtrans.test',
        ]);
        $this->assertSame('https://api.midtrans.test', $config['core_api_base_url']);
        $this->assertSame('https://app.midtrans.com', $config['snap_base_url']);
    }

    private function mismatchIsDetected(): void
    {
        $productionToSandbox = new MidtransConfig(['is_production' => true, 'core_api_base_url' => 'https://api.sandbox.midtrans.com']);
        $this->assertTrue(! $productionToSandbox->apiMatchesEnvironment(), 'Production keys sent to sandbox are always refused.');

        $sandboxToProduction = new MidtransConfig(['is_production' => false, 'core_api_base_url' => 'https://api.midtrans.com']);
        $this->assertTrue(! $sandboxToProduction->apiMatchesEnvironment());

        $this->assertTrue((new MidtransConfig(['is_production' => false, 'core_api_base_url' => 'https://api.sandbox.midtrans.com']))->apiMatchesEnvironment());
    }

    /** config/payment.php dibaca ulang dengan isian .env yang diberikan. */
    private function midtransConfig(array $env): array
    {
        $saved = [];
        foreach (self::KEYS as $key) {
            $saved[$key] = [$_ENV[$key] ?? null, $_SERVER[$key] ?? null, getenv($key)];
            unset($_ENV[$key], $_SERVER[$key]);
            putenv($key);
            if (array_key_exists($key, $env)) {
                $_ENV[$key] = $env[$key];
            }
        }

        try {
            $payment = require base_path('config/payment.php');

            return $payment['midtrans'];
        } finally {
            foreach ($saved as $key => [$envValue, $serverValue, $processValue]) {
                unset($_ENV[$key], $_SERVER[$key]);
                if ($envValue !== null) {
                    $_ENV[$key] = $envValue;
                }
                if ($serverValue !== null) {
                    $_SERVER[$key] = $serverValue;
                }
                if ($processValue !== false) {
                    putenv($key . '=' . $processValue);
                }
            }
        }
    }
}
