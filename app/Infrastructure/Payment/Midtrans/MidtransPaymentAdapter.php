<?php

declare(strict_types=1);

namespace App\Infrastructure\Payment\Midtrans;

use App\Core\Exceptions\HttpException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\PaymentProviderException;
use App\Infrastructure\Payment\PaymentProviderInterface;
use Throwable;

class MidtransPaymentAdapter implements PaymentProviderInterface
{
    /** Tagihan Booking Fee (menit). */
    public const INITIAL_EXPIRY_MINUTES = 5;

    /** Tagihan pelunasan (menit): 24 jam. */
    public const COMPLETION_EXPIRY_MINUTES = 1440;

    private MidtransConfig $config;

    private MidtransHttpClient $http;

    public function __construct(?MidtransConfig $config = null, ?MidtransHttpClient $http = null)
    {
        $this->config = $config ?? MidtransConfig::fromConfig();
        $this->http = $http ?? new MidtransHttpClient($this->config);
    }

    public function createInitialPayment(
        array $transaction,
        array $customer,
        string $paymentMethod,
        ?string $providerOrderId = null,
        ?string $idempotencyKey = null
    ): array
    {
        $amount = ($transaction['payment_type'] ?? null) === 'dp'
            ? (int) $transaction['dp_amount']
            : (int) $transaction['car_price'];

        $orderId = $providerOrderId ?: $this->orderId('ORDER', $transaction);
        $payload = $this->basePayload($transaction, $customer, $orderId, $amount, 'initial_payment');
        $payload['item_details'] = [[
            'id' => 'CAR-' . (int) $transaction['car_id'],
            'price' => $amount,
            'quantity' => 1,
            'name' => $this->itemName($transaction),
        ]];

        $this->applyPaymentMethod($payload, $paymentMethod);

        return $this->formatSession(
            $transaction,
            $paymentMethod,
            $amount,
            $payload,
            $this->charge($payload, $paymentMethod, $amount, $idempotencyKey)
        );
    }

    public function createCompletionPayment(
        array $transaction,
        array $customer,
        string $paymentMethod,
        ?string $providerOrderId = null,
        ?string $idempotencyKey = null
    ): array
    {
        $amount = (int) ($transaction['remaining_amount'] ?? 0);

        if ($amount <= 0) {
            throw new ValidationException([
                'remaining_amount' => 'Transaction has no remaining payment amount.',
            ]);
        }

        $orderId = $providerOrderId ?: $this->orderId('PELUNASAN', $transaction);
        // Pelunasan bisa ratusan juta: pembeli butuh waktu (internet banking,
        // teller), jadi tagihannya berlaku 24 jam, bukan 5 menit.
        $payload = $this->basePayload($transaction, $customer, $orderId, $amount, 'completion_payment', self::COMPLETION_EXPIRY_MINUTES);
        $payload['item_details'] = [[
            'id' => 'PELUNASAN-' . (int) $transaction['id'],
            'price' => $amount,
            'quantity' => 1,
            'name' => 'Pelunasan Mobil',
        ]];

        $this->applyPaymentMethod($payload, $paymentMethod, 'Pelunasan mobil');

        return $this->formatSession(
            $transaction,
            $paymentMethod,
            $amount,
            $payload,
            $this->charge($payload, $paymentMethod, $amount, $idempotencyKey),
            self::COMPLETION_EXPIRY_MINUTES
        );
    }

    public function checkStatus(string $providerOrderId): array
    {
        return $this->http->get('/v2/' . rawurlencode($providerOrderId) . '/status');
    }

    public function cancelPending(string $providerOrderId, ?string $idempotencyKey = null): array
    {
        return $this->http->post('/v2/' . rawurlencode($providerOrderId) . '/cancel', [], $idempotencyKey);
    }

    private function charge(array $payload, string $paymentMethod, int $amount, ?string $idempotencyKey): array
    {
        try {
            return $this->http->post('/v2/charge', $payload, $idempotencyKey);
        } catch (Throwable $exception) {
            $responsePayload = [
                'error' => $exception->getMessage(),
                'exception' => get_class($exception),
            ];

            if ($exception instanceof HttpException) {
                $responsePayload['meta'] = $exception->meta();
            }

            throw new PaymentProviderException('Midtrans payment session failed.', [
                'provider_name' => 'midtrans',
                'provider_order_id' => $payload['transaction_details']['order_id'] ?? null,
                'provider_transaction_id' => null,
                'payment_method' => $paymentMethod,
                'transaction_status' => 'create_session_failed',
                'gross_amount' => $amount,
                'payload_request' => $payload,
                'payload_response' => $responsePayload,
            ]);
        }
    }

    private function basePayload(
        array $transaction,
        array $customer,
        string $orderId,
        int $amount,
        string $purpose,
        int $expiryMinutes = self::INITIAL_EXPIRY_MINUTES
    ): array {
        return [
            'transaction_details' => [
                'order_id' => $orderId,
                'gross_amount' => $amount,
            ],
            'customer_details' => [
                'first_name' => $customer['name'] ?? 'Customer',
                'email' => $customer['email'] ?? 'customer@example.com',
                'phone' => $customer['phone_number'] ?? null,
            ],
            'custom_expiry' => [
                'expiry_duration' => $expiryMinutes,
                'unit' => 'minute',
            ],
            'metadata' => [
                'purpose' => $purpose,
                'transaction_id' => (int) $transaction['id'],
                'transaction_code' => $transaction['transaction_code'],
                'car_id' => (int) $transaction['car_id'],
                'payment_type' => $transaction['payment_type'],
            ],
        ];
    }

    private function applyPaymentMethod(array &$payload, string $paymentMethod, string $billInfo = 'Booking Fee mobil'): void
    {
        // Untuk "bank" => "mandiri" Midtrans membuat VA Permata. Mandiri Bill
        // Payment (echannel) memberi kode perusahaan (biller_code) dan kode
        // pembayaran (bill_key); paymentData() menyimpan keduanya.
        if ($paymentMethod === 'mandiri_va') {
            $payload['payment_type'] = 'echannel';
            // bill_info1 paling panjang 10 huruf, bill_info2 30 huruf.
            $payload['echannel'] = [
                'bill_info1' => 'Pembayaran',
                'bill_info2' => $billInfo,
            ];
            return;
        }

        if (in_array($paymentMethod, ['bca_va', 'bni_va', 'bri_va'], true)) {
            $payload['payment_type'] = 'bank_transfer';
            $payload['bank_transfer'] = [
                'bank' => explode('_', $paymentMethod)[0],
            ];
            return;
        }

        if ($paymentMethod === 'qris') {
            $payload['payment_type'] = 'qris';
            return;
        }

        if ($paymentMethod === 'gopay') {
            $payload['payment_type'] = 'gopay';
            $payload['gopay'] = [
                'enable_callback' => true,
                'callback_url' => $this->config->callbackUrl(),
            ];
            return;
        }

        if ($paymentMethod === 'shopeepay') {
            $payload['payment_type'] = 'shopeepay';
            $payload['shopeepay'] = [
                'callback_url' => $this->config->callbackUrl(),
            ];
            return;
        }

        throw new ValidationException([
            'payment_method' => 'Unsupported Midtrans payment method.',
        ]);
    }

    private function formatSession(
        array $transaction,
        string $paymentMethod,
        int $amount,
        array $requestPayload,
        array $responsePayload,
        int $expiryMinutes = self::INITIAL_EXPIRY_MINUTES
    ): array {
        return [
            'provider_name' => 'midtrans',
            'provider_order_id' => $responsePayload['order_id'] ?? null,
            'provider_transaction_id' => $responsePayload['transaction_id'] ?? null,
            'payment_method' => $paymentMethod,
            'transaction_status' => $responsePayload['transaction_status'] ?? 'pending',
            // Keep the provider's amount as returned. The service compares
            // this raw value with the durable local intent using exact
            // decimal-string parsing; substituting $amount would hide a
            // mismatched or omitted Core API response field.
            'gross_amount' => $responsePayload['gross_amount'] ?? null,
            'midtrans_token' => $responsePayload['token'] ?? null,
            'midtrans_redirect_url' => $responsePayload['redirect_url'] ?? $this->redirectUrl($responsePayload),
            'expires_at' => date('Y-m-d H:i:s', time() + $expiryMinutes * 60),
            'payment_data' => $this->paymentData($responsePayload),
            'payload_request' => $requestPayload,
            'payload_response' => $responsePayload,
        ];
    }

    private function orderId(string $prefix, array $transaction): string
    {
        return $prefix . '-' . $transaction['transaction_code'] . '-' . strtoupper(bin2hex(random_bytes(2)));
    }

    private function itemName(array $transaction): string
    {
        $prefix = ($transaction['payment_type'] ?? null) === 'dp' ? 'Down Payment' : 'Pembayaran Full';

        return $prefix . ' Mobil';
    }

    private function redirectUrl(array $responsePayload): ?string
    {
        foreach (($responsePayload['actions'] ?? []) as $action) {
            if (($action['name'] ?? null) === 'deeplink-redirect' || ($action['name'] ?? null) === 'get-status') {
                return $action['url'] ?? null;
            }
        }

        return null;
    }

    private function paymentData(array $responsePayload): array
    {
        $data = [
            'va_number' => null,
            'bank' => null,
            'bill_key' => $responsePayload['bill_key'] ?? null,
            'biller_code' => $responsePayload['biller_code'] ?? null,
            'qr_string' => $responsePayload['qr_string'] ?? null,
            'deeplink_url' => null,
            'actions' => $responsePayload['actions'] ?? [],
        ];

        if (isset($responsePayload['va_numbers'][0])) {
            $data['bank'] = $responsePayload['va_numbers'][0]['bank'] ?? null;
            $data['va_number'] = $responsePayload['va_numbers'][0]['va_number'] ?? null;
        }

        if (isset($responsePayload['permata_va_number'])) {
            $data['bank'] = 'permata';
            $data['va_number'] = $responsePayload['permata_va_number'];
        }

        // Mandiri Bill Payment: kode perusahaan + kode pembayaran, tanpa nomor VA.
        if ($data['bank'] === null && is_string($data['bill_key']) && trim($data['bill_key']) !== '') {
            $data['bank'] = 'mandiri';
        }

        foreach (($responsePayload['actions'] ?? []) as $action) {
            if (($action['name'] ?? null) === 'generate-qr-code') {
                $data['qr_string'] = $action['url'] ?? $data['qr_string'];
            }

            if (($action['name'] ?? null) === 'deeplink-redirect') {
                $data['deeplink_url'] = $action['url'] ?? null;
            }
        }

        return $data;
    }
}
