<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\UnauthorizedException;
use App\Core\Request;
use App\Infrastructure\Payment\Midtrans\MidtransCallbackHandler;
use App\Infrastructure\Payment\Midtrans\MidtransConfig;
use App\Modules\MasterData\Services\MasterAssetService;
use App\Modules\Showrooms\Controllers\ShowroomController;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Transactions\Controllers\TransactionController;
use App\Modules\Transactions\Services\TransactionService;
use ArrayObject;
use ReflectionClass;
use Tests\TestCase;

class MidtransCallbackEndpointTest extends TestCase
{
    public function run(): void
    {
        $controller = (new ReflectionClass(TransactionController::class))->newInstanceWithoutConstructor();
        $request = new Request(
            'POST',
            '/api/payments/midtrans/callbacks',
            '/api/payments/midtrans/callbacks',
            [],
            [],
            ['content-type' => 'application/json'],
            [],
            [],
            '{}'
        );

        $response = $controller->providerCallback($request);
        $payload = json_decode($response->body(), true);

        $this->assertSame(200, $response->statusCode());
        $this->assertSame(true, $payload['data']['acknowledged'] ?? null);
        $this->assertSame(false, $payload['data']['processed'] ?? null);

        $this->eachEndpointRoutesBothKindsOfOrder();
        $this->unsignedCallbackReachesNoService();
    }

    private function eachEndpointRoutesBothKindsOfOrder(): void
    {
        $cases = [
            'SUBSCR-42-1765000000-AB12' => 'subscription',
            'ORDER-TRX-20261214-184447-ABCDEF-0123456789ABCDEF' => 'transaction',
            'PELUNASAN-TRX-20261214-184447-ABCDEF-0123456789ABCDEF' => 'transaction',
        ];

        foreach ($cases as $orderId => $owner) {
            foreach (['callbacks', 'subscription-callbacks'] as $endpoint) {
                [$controller, $calls] = $this->controllerFor($endpoint);
                $response = $controller->providerCallback($this->callbackRequest($endpoint, $orderId, true));

                $this->assertSame(200, $response->statusCode());
                $this->assertSame([[$owner, $orderId]], $calls->getArrayCopy(), $orderId . ' via ' . $endpoint);
            }
        }
    }

    private function unsignedCallbackReachesNoService(): void
    {
        foreach (['callbacks', 'subscription-callbacks'] as $endpoint) {
            foreach (['SUBSCR-42-1765000000-AB12', 'ORDER-TRX-20261214-184447-ABCDEF'] as $orderId) {
                [$controller, $calls] = $this->controllerFor($endpoint);
                $rejected = false;
                try {
                    $controller->providerCallback($this->callbackRequest($endpoint, $orderId, false));
                } catch (UnauthorizedException $exception) {
                    $rejected = true;
                }

                $this->assertTrue($rejected);
                $this->assertSame([], $calls->getArrayCopy());
            }
        }
    }

    private function controllerFor(string $endpoint): array
    {
        $calls = new ArrayObject();
        $transactions = new class ($calls) extends TransactionService {
            private ArrayObject $calls;

            public function __construct(ArrayObject $calls)
            {
                $this->calls = $calls;
            }

            public function handleProviderCallback(array $payload): array
            {
                $this->calls->append(['transaction', $payload['order_id']]);

                return ['processed' => true];
            }
        };
        $showrooms = new class ($calls) extends ShowroomService {
            private ArrayObject $calls;

            public function __construct(ArrayObject $calls)
            {
                $this->calls = $calls;
            }

            public function handleSubscriptionMidtransCallback(array $payload): array
            {
                $this->calls->append(['subscription', $payload['order_id']]);

                return ['processed' => true];
            }
        };
        $handler = new MidtransCallbackHandler(new MidtransConfig([
            'server_key' => 'callback-test-key',
            'verify_signature' => true,
        ]));
        $assets = (new ReflectionClass(MasterAssetService::class))->newInstanceWithoutConstructor();

        return [
            $endpoint === 'callbacks'
                ? new TransactionController($transactions, $handler, $showrooms)
                : new ShowroomController($showrooms, $assets, $handler, $transactions),
            $calls,
        ];
    }

    private function callbackRequest(string $endpoint, string $orderId, bool $signed): Request
    {
        $payload = [
            'order_id' => $orderId,
            'transaction_status' => 'expire',
            'status_code' => '202',
            'gross_amount' => '5000000.00',
            'payment_type' => 'qris',
        ];
        $payload['signature_key'] = $signed
            ? hash('sha512', $orderId . '202' . '5000000.00' . 'callback-test-key')
            : 'palsu';
        $path = '/api/payments/midtrans/' . $endpoint;

        return new Request('POST', $path, $path, [], $payload, ['content-type' => 'application/json']);
    }
}
