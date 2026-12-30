<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Modules\Auth\Repositories\AuthUserRepository;
use App\Modules\MasterData\Services\MasterDataService;
use App\Modules\Showrooms\Repositories\ShowroomAddonRepository;
use App\Modules\Showrooms\Repositories\ShowroomRepository;
use App\Modules\Showrooms\Services\ShowroomAddonBilling;
use App\Modules\Showrooms\Services\ShowroomAddonService;
use App\Modules\Showrooms\Services\ShowroomService;
use App\Modules\Showrooms\Support\AddonCatalog;
use PDO;
use Tests\TestCase;

/**
 * Add-on paket (docs/TUGAS_ADDON_MASTER_HARGA.md): dibeli di tengah masa
 * paket = harga per bulan x sisa bulan penuh; naik = selisih x sisa bulan;
 * tagihan perpanjangan ikut menagih add-on dengan harga terbaru; turun dan
 * berhenti berlaku saat perpanjangan; ganti paket memperhitungkan sisa masa.
 */
class ShowroomAddonTest extends TestCase
{
    private const SELLER = ['id' => 1, 'role' => 'seller', 'name' => 'Pemilik', 'email' => 'p@example.test'];
    private const ADMIN = ['id' => 9, 'role' => 'admin', 'name' => 'Admin'];

    public function run(): void
    {
        $this->wholeMonthsAreRoundedDown();
        $this->buyingMidPeriodChargesTheRemainingWholeMonths();
        $this->confirmedProofActivatesTheAddonUntilThePlanEnds();
        $this->upgradeChargesOnlyThePriceDifference();
        $this->smallerOptionIsNotSoldAsAPurchase();
        $this->purchaseIsRefusedWhileThePlanIsDue();
        $this->purchaseIsRefusedWhenThePlanDoesNotAllowIt();
        $this->purchaseIsRefusedForAnUnlimitedPlan();
        $this->renewalBillAddsTheAddonAtTheLatestPrice();
        $this->upcomingRenewalBillCountsFromTheDueDate();
        $this->paidRenewalKeepsTheAddonUntilTheNewDueDate();
        $this->scheduledStopDropsTheAddonAtRenewal();
        $this->scheduledDowngradeAppliesAtRenewal();
        $this->renewalPlanIsLockedWhileTheBillIsBeingPaid();
        $this->planSwitchCreditsTheRemainingPaidMonths();
        $this->planSwitchIsRefusedWhileAnAddonPaymentIsOpen();
        $this->addonVirtualAccountIsConfirmedByTheCallbackOnce();
        $this->newVirtualAccountCancelsTheUnpaidOne();
        $this->rejectedProofKeepsTheAddonInactive();
        $this->activeAddonRaisesTheLimits();
        $this->freeOptionActivatesWithoutPayment();
    }

    private function wholeMonthsAreRoundedDown(): void
    {
        $now = strtotime('2026-12-17 10:00:00');
        $this->assertSame(7, AddonCatalog::wholeMonthsLeft('2027-07-27 10:00:00', $now), '7 months 10 days = 7.');
        $this->assertSame(0, AddonCatalog::wholeMonthsLeft('2027-01-10 10:00:00', $now));
        $this->assertSame(1, AddonCatalog::purchaseMonths('2027-01-10 10:00:00', $now), 'Less than a month still pays 1 month.');
        $this->assertSame(0, AddonCatalog::wholeMonthsLeft('2026-12-01 10:00:00', $now), 'A past date leaves nothing.');
    }

    private function buyingMidPeriodChargesTheRemainingWholeMonths(): void
    {
        [$pdo, , $addons] = $this->fixture(['due' => '+7 months +10 days']);

        $overview = $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => '']);

        $payment = $overview['open_payment'];
        $this->assertSame('pending_verification', $payment['status']);
        $this->assertSame(7, $payment['months']);
        $this->assertSame(700000, $payment['amount'], 'Rp 100.000/bulan x 7 bulan.');
        $this->assertSame('buy', $payment['kind']);
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM showroom_addons')->fetchColumn(), 'Not active before Admin confirms.');
    }

    private function confirmedProofActivatesTheAddonUntilThePlanEnds(): void
    {
        [$pdo, , $addons] = $this->fixture(['due' => '+7 months +10 days']);
        $overview = $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => '']);

        $payment = $addons->confirmPayment(self::ADMIN, $overview['open_payment']['id']);

        $this->assertSame('paid', $payment['status']);
        $row = $pdo->query("SELECT * FROM showroom_addons WHERE showroom_id = 100 AND addon_type = 'listing'")->fetch(PDO::FETCH_ASSOC);
        $this->assertSame('active', $row['status']);
        $this->assertSame(20, (int) $row['quantity']);
        $this->assertSame($this->dueAt($pdo), $row['period_ends_at'], 'The add-on ends with the plan.');

        $this->expectException(ValidationException::class, function () use ($addons, $payment): void {
            $addons->confirmPayment(self::ADMIN, $payment['id']);
        }, 'status');
    }

    private function upgradeChargesOnlyThePriceDifference(): void
    {
        [$pdo, , $addons] = $this->fixture(['due' => '+7 months +10 days']);
        $this->activeAddon($pdo, 'listing', 'l5', 5, 50000, $this->dueAt($pdo));

        $overview = $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => '']);

        $payment = $overview['open_payment'];
        $this->assertSame('upgrade', $payment['kind']);
        $this->assertSame(5, $payment['previous_quantity']);
        $this->assertSame(350000, $payment['amount'], '(Rp 100.000 - Rp 50.000) x 7 bulan.');

        $addons->confirmPayment(self::ADMIN, $payment['id']);
        $this->assertSame(20, (int) $pdo->query("SELECT quantity FROM showroom_addons WHERE addon_type = 'listing'")->fetchColumn());
    }

    private function smallerOptionIsNotSoldAsAPurchase(): void
    {
        [$pdo, , $addons] = $this->fixture(['due' => '+7 months']);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));

        $this->expectException(ValidationException::class, function () use ($addons): void {
            $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l5', 'proof' => ['name' => 'bukti.png'], 'note' => '']);
        }, 'addon_option_id');
    }

    private function purchaseIsRefusedWhileThePlanIsDue(): void
    {
        [, , $addons] = $this->fixture(['due' => '-1 day']);

        $this->expectException(ValidationException::class, function () use ($addons): void {
            $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => '']);
        }, 'addon_option_id');
        $overview = $addons->overview(self::SELLER);
        $this->assertSame(false, $overview['can_purchase']);
        $this->assertTrue(strpos((string) $overview['purchase_blocked_reason'], 'jatuh tempo') !== false, 'The page says why.');
    }

    private function purchaseIsRefusedWhenThePlanDoesNotAllowIt(): void
    {
        [, , $addons] = $this->fixture(['due' => '+3 months']);

        $this->expectException(ValidationException::class, function () use ($addons): void {
            $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'm2', 'proof' => ['name' => 'bukti.png'], 'note' => '']);
        }, 'addon_option_id');
    }

    private function purchaseIsRefusedForAnUnlimitedPlan(): void
    {
        [$pdo, , $addons] = $this->fixture(['due' => '+3 months']);
        $pdo->exec('UPDATE showrooms SET selected_plan_listing_limit = NULL WHERE id = 100');

        $this->expectException(ValidationException::class, function () use ($addons): void {
            $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => '']);
        }, 'addon_option_id');
    }

    private function renewalBillAddsTheAddonAtTheLatestPrice(): void
    {
        [$pdo, $showrooms, , $midtrans] = $this->fixture(['due' => '-1 day', 'plan' => 'Tahunan', 'l20_price' => 120000]);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));

        $showroom = $showrooms->mine(self::SELLER);
        $this->assertSame(1000000, $showroom['subscription_bill']['plan_amount']);
        $this->assertSame(1440000, $showroom['subscription_bill']['addons_amount'], 'Latest price Rp 120.000 x 12 bulan.');
        $this->assertSame(2440000, $showroom['subscription_bill']['total_amount']);

        $midtrans->response = ['transaction_id' => 'trx-1', 'va_numbers' => [['bank' => 'bca', 'va_number' => '123']]];
        $showroom = $showrooms->createSubscriptionMidtransPayment(self::SELLER, 'bca');

        $payload = $midtrans->calls[0][1];
        $this->assertSame(2440000, $payload['transaction_details']['gross_amount']);
        $this->assertSame(2, count($payload['item_details']));
        $this->assertSame(1440000, $payload['item_details'][1]['price']);
        $this->assertSame(2440000, $showroom['subscription_midtrans_payment_data']['amount']);
        $this->assertSame(true, $showroom['subscription_bill']['is_frozen'], 'The bill is fixed while the Virtual Account can be paid.');
    }

    private function upcomingRenewalBillCountsFromTheDueDate(): void
    {
        // Paket tahunan lunas, jatuh tempo 7 bulan lagi; add-on dibayar sampai
        // jatuh tempo itu. Perkiraan tagihan perpanjangan berikutnya menagih
        // add-on 12 bulan penuh, karena masa add-on habis bersamaan dengan paket.
        [$pdo, $showrooms, $addons] = $this->fixture(['due' => '+7 months +10 days', 'plan' => 'Tahunan']);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));

        $bill = $showrooms->mine(self::SELLER)['subscription_bill'];
        $this->assertSame(true, $bill['is_upcoming']);
        $this->assertSame(12, $bill['addons'][0]['months'], 'Bulan add-on dihitung dari tanggal jatuh tempo, bukan dari hari ini.');
        $this->assertSame(0, $bill['addons'][0]['credited_months']);
        $this->assertSame(1200000, $bill['addons_amount']);
        $current = $addons->overview(self::SELLER)['types'][0]['current'];
        $this->assertSame(12, $current['renewal_months']);
        $this->assertSame(1200000, $current['renewal_amount']);

        // Masa add-on 3 bulan lebih panjang dari paket (sisa dari ganti paket
        // sebelumnya): 3 bulan itu tidak ditagih lagi di perpanjangan berikutnya.
        $pdo->exec('DELETE FROM showroom_addons');
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, date('Y-m-d H:i:s', strtotime($this->dueAt($pdo) . ' +3 months')));
        $bill = $showrooms->mine(self::SELLER)['subscription_bill'];
        $this->assertSame(9, $bill['addons'][0]['months']);
        $this->assertSame(3, $bill['addons'][0]['credited_months']);
        $current = $addons->overview(self::SELLER)['types'][0]['current'];
        $this->assertSame(9, $current['renewal_months']);
        $this->assertSame(900000, $current['renewal_amount']);
    }

    private function paidRenewalKeepsTheAddonUntilTheNewDueDate(): void
    {
        [$pdo, $showrooms, , $midtrans] = $this->fixture(['due' => '-1 day', 'plan' => 'Tahunan', 'l20_price' => 120000]);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));
        $midtrans->response = ['transaction_id' => 'trx-1', 'va_numbers' => [['bank' => 'bca', 'va_number' => '123']]];
        $showroom = $showrooms->createSubscriptionMidtransPayment(self::SELLER, 'bca');

        $result = $showrooms->handleSubscriptionMidtransCallback([
            'order_id' => $showroom['subscription_midtrans_order_id'],
            'transaction_status' => 'settlement',
            'fraud_status' => 'accept',
        ]);

        $this->assertSame(true, $result['processed']);
        $row = $pdo->query("SELECT * FROM showroom_addons WHERE addon_type = 'listing'")->fetch(PDO::FETCH_ASSOC);
        $this->assertSame('active', $row['status']);
        $this->assertSame(120000, (int) $row['monthly_price'], 'Renewal moves the add-on to the latest price.');
        $this->assertSame($this->dueAt($pdo), $row['period_ends_at']);
        $this->assertSame(null, $row['billed_at']);
        $history = $pdo->query('SELECT addons_amount, addons_data FROM showroom_subscription_payments')->fetch(PDO::FETCH_ASSOC);
        $this->assertSame(1440000, (int) $history['addons_amount']);
        $this->assertSame(12, json_decode($history['addons_data'], true)[0]['months']);

        $history = $showrooms->subscriptionHistory(self::SELLER);
        $this->assertSame(2440000.0, $history[0]['total_amount']);
        $this->assertSame('+20 listing', $history[0]['addons'][0]['label']);
    }

    private function scheduledStopDropsTheAddonAtRenewal(): void
    {
        [$pdo, $showrooms, $addons] = $this->fixture(['due' => '+2 months']);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));
        $addons->setRenewal(self::SELLER, 'listing', ['action' => 'stop']);
        $pdo->exec("UPDATE showrooms SET subscription_next_due_at = '" . date('Y-m-d H:i:s', strtotime('-1 day')) . "' WHERE id = 100");
        $pdo->exec("UPDATE showroom_addons SET period_ends_at = '" . date('Y-m-d H:i:s', strtotime('-1 day')) . "'");

        $this->assertSame(0, $showrooms->mine(self::SELLER)['subscription_bill']['addons_amount'], 'A stopped add-on is not billed.');
        $showrooms->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $showrooms->confirmSubscriptionPayment(self::ADMIN, 100);

        $this->assertSame('stopped', $pdo->query("SELECT status FROM showroom_addons WHERE addon_type = 'listing'")->fetchColumn());
    }

    private function scheduledDowngradeAppliesAtRenewal(): void
    {
        [$pdo, $showrooms, $addons] = $this->fixture(['due' => '+2 months']);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));
        $overview = $addons->setRenewal(self::SELLER, 'listing', ['action' => 'change', 'addon_option_id' => 'l5']);
        $this->assertSame('+5 listing', $overview['types'][0]['current']['renewal_label']);

        // Memilih jumlah yang sekarang lagi = membatalkan jadwal turun.
        $overview = $addons->setRenewal(self::SELLER, 'listing', ['action' => 'change', 'addon_option_id' => 'l20']);
        $this->assertSame('keep', $overview['types'][0]['current']['renewal_action']);
        $addons->setRenewal(self::SELLER, 'listing', ['action' => 'change', 'addon_option_id' => 'l5']);

        [$smallPdo, , $smallAddons] = $this->fixture(['due' => '+2 months']);
        $this->activeAddon($smallPdo, 'listing', 'l5', 5, 50000, $this->dueAt($smallPdo));
        $this->expectException(ValidationException::class, function () use ($smallAddons): void {
            $smallAddons->setRenewal(self::SELLER, 'listing', ['action' => 'change', 'addon_option_id' => 'l20']);
        }, 'addon_option_id');

        $pdo->exec("UPDATE showrooms SET subscription_next_due_at = '" . date('Y-m-d H:i:s', strtotime('-1 day')) . "' WHERE id = 100");
        $pdo->exec("UPDATE showroom_addons SET period_ends_at = '" . date('Y-m-d H:i:s', strtotime('-1 day')) . "'");
        $this->assertSame(50000, $showrooms->mine(self::SELLER)['subscription_bill']['addons_amount'], '+5 at Rp 50.000 x 1 bulan.');
        $showrooms->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);
        $showrooms->confirmSubscriptionPayment(self::ADMIN, 100);

        $row = $pdo->query("SELECT * FROM showroom_addons WHERE addon_type = 'listing'")->fetch(PDO::FETCH_ASSOC);
        $this->assertSame(5, (int) $row['quantity']);
        $this->assertSame('keep', $row['renewal_action']);
    }

    private function renewalPlanIsLockedWhileTheBillIsBeingPaid(): void
    {
        [$pdo, $showrooms, $addons] = $this->fixture(['due' => '-1 day']);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));
        $showrooms->submitSubscriptionProof(self::SELLER, ['proof' => ['name' => 'bukti.png'], 'note' => '']);

        $this->expectException(ValidationException::class, function () use ($addons): void {
            $addons->setRenewal(self::SELLER, 'listing', ['action' => 'stop']);
        }, 'renewal');
    }

    private function planSwitchCreditsTheRemainingPaidMonths(): void
    {
        [$pdo, , , , $billing] = $this->fixture(['due' => '+3 months +10 days']);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));
        // Showroom pindah ke paket 12 bulan: tagihan pertamanya belum dibayar.
        $pdo->exec("UPDATE showrooms SET selected_plan_name = 'Tahunan', selected_plan_price = 1000000, selected_plan_billing_period = '/tahun',
            subscription_payment_status = 'unpaid', subscription_next_due_at = NULL WHERE id = 100");
        $showroom = $pdo->query('SELECT * FROM showrooms WHERE id = 100')->fetch(PDO::FETCH_ASSOC);

        $lines = $billing->cycleLines($showroom);
        $this->assertSame(3, $lines[0]['credited_months']);
        $this->assertSame(9, $lines[0]['months'], '12 bulan - 3 bulan yang sudah dibayar.');
        $this->assertSame(900000, $lines[0]['amount']);
    }

    private function planSwitchIsRefusedWhileAnAddonPaymentIsOpen(): void
    {
        [$pdo, $showrooms, $addons] = $this->fixture(['due' => '+3 months']);
        $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => '']);

        $this->expectException(ValidationException::class, function () use ($showrooms): void {
            $showrooms->upsertMine(self::SELLER, ['selected_plan_name' => 'Tahunan']);
        }, 'selected_plan_name');
        $this->assertSame('Basic', $pdo->query('SELECT selected_plan_name FROM showrooms WHERE id = 100')->fetchColumn());
    }

    private function addonVirtualAccountIsConfirmedByTheCallbackOnce(): void
    {
        [$pdo, $showrooms, $addons, $midtrans] = $this->fixture(['due' => '+7 months +10 days']);
        $midtrans->response = ['transaction_id' => 'trx-a', 'va_numbers' => [['bank' => 'bni', 'va_number' => '988']]];

        $overview = $addons->purchaseWithMidtrans(self::SELLER, ['addon_option_id' => 'l20', 'bank' => 'bni']);
        $payment = $overview['open_payment'];
        $this->assertSame('pending_payment', $payment['status']);
        $this->assertTrue(strpos((string) $payment['midtrans_order_id'], 'SUBSCR-ADDON-100-') === 0);
        $this->assertSame(700000, $midtrans->calls[0][1]['transaction_details']['gross_amount']);
        $this->assertSame('988', $payment['midtrans_payment_data']['va_number']);

        $callback = ['order_id' => $payment['midtrans_order_id'], 'transaction_status' => 'settlement', 'fraud_status' => 'accept', 'gross_amount' => '700000.00'];
        $this->assertSame(true, $showrooms->handleSubscriptionMidtransCallback($callback)['processed']);
        $this->assertSame(true, $showrooms->handleSubscriptionMidtransCallback($callback)['already_processed'] ?? false, 'A repeated callback does nothing.');
        $this->assertSame('active', $pdo->query("SELECT status FROM showroom_addons WHERE addon_type = 'listing'")->fetchColumn());
        $this->assertSame('paid', $addons->overview(self::SELLER)['latest_payment']['status']);
    }

    private function newVirtualAccountCancelsTheUnpaidOne(): void
    {
        [$pdo, , $addons, $midtrans] = $this->fixture(['due' => '+7 months']);
        $midtrans->response = ['transaction_id' => 'trx-a', 'va_numbers' => [['bank' => 'bni', 'va_number' => '988']]];
        $first = $addons->purchaseWithMidtrans(self::SELLER, ['addon_option_id' => 'l5', 'bank' => 'bni'])['open_payment'];

        $this->expectException(ValidationException::class, function () use ($addons): void {
            $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l5', 'proof' => ['name' => 'bukti.png'], 'note' => '']);
        }, 'payment_method');

        $second = $addons->purchaseWithMidtrans(self::SELLER, ['addon_option_id' => 'l20', 'bank' => 'bri'])['open_payment'];
        $this->assertSame('cancelled', $pdo->query('SELECT status FROM showroom_addon_payments WHERE id = ' . $first['id'])->fetchColumn());
        $this->assertSame('l20', $second['addon_option_id']);
    }

    private function rejectedProofKeepsTheAddonInactive(): void
    {
        [$pdo, , $addons] = $this->fixture(['due' => '+7 months']);
        $payment = $addons->purchaseWithProof(self::SELLER, ['addon_option_id' => 'l20', 'proof' => ['name' => 'bukti.png'], 'note' => ''])['open_payment'];

        $this->expectException(ValidationException::class, function () use ($addons, $payment): void {
            $addons->rejectPayment(self::ADMIN, $payment['id'], ['reason' => '']);
        }, 'reason');
        $rejected = $addons->rejectPayment(self::ADMIN, $payment['id'], ['reason' => 'Nominal tidak sesuai']);

        $this->assertSame('rejected', $rejected['status']);
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM showroom_addons')->fetchColumn());
        $overview = $addons->overview(self::SELLER);
        $this->assertSame(null, $overview['open_payment']);
        $this->assertSame('Nominal tidak sesuai', $overview['latest_payment']['rejected_reason']);
    }

    private function freeOptionActivatesWithoutPayment(): void
    {
        [$pdo, , $addons, $midtrans] = $this->fixture(['due' => '+3 months +2 days', 'l20_price' => 0, 'payment_mode' => 'manual']);

        $this->expectException(ValidationException::class, function () use ($addons): void {
            $addons->purchaseWithMidtrans(self::SELLER, ['addon_option_id' => 'l5', 'bank' => 'bca']);
        }, 'payment_method');

        $overview = $addons->purchaseWithMidtrans(self::SELLER, ['addon_option_id' => 'l20', 'bank' => 'qris']);

        $this->assertSame([], $midtrans->calls, 'Nothing to pay, so no Midtrans charge.');
        $this->assertSame(null, $overview['open_payment']);
        $this->assertSame('free', $overview['latest_payment']['payment_method']);
        $this->assertSame('paid', $overview['latest_payment']['status']);
        $this->assertSame(20, $overview['types'][0]['current']['quantity']);
        $this->assertSame($this->dueAt($pdo), $overview['types'][0]['current']['period_ends_at']);
    }

    private function activeAddonRaisesTheLimits(): void
    {
        [$pdo] = $this->fixture(['due' => '+7 months']);
        $this->activeAddon($pdo, 'listing', 'l20', 20, 100000, $this->dueAt($pdo));
        $this->activeAddon($pdo, 'marketing', 'm2', 2, 30000, $this->dueAt($pdo));
        $repository = new ShowroomAddonRepository($pdo);

        $this->assertSame(20, $repository->activeQuantity(100, 'listing'));
        $this->assertSame(2, $repository->activeQuantityForSeller(1, 'marketing'));
        $pdo->exec("UPDATE showroom_addons SET status = 'stopped' WHERE addon_type = 'listing'");
        $this->assertSame(0, $repository->activeQuantity(100, 'listing'), 'A stopped add-on adds nothing.');
    }

    // ------------------------------------------------------------------

    private function activeAddon(PDO $pdo, string $type, string $optionId, int $quantity, int $price, string $endsAt): void
    {
        $stmt = $pdo->prepare("INSERT INTO showroom_addons (showroom_id, addon_type, addon_option_id, quantity, monthly_price, status, period_ends_at,
            renewal_action, started_at, created_at) VALUES (100, :type, :option, :quantity, :price, 'active', :ends, 'keep', :now, :now)");
        $stmt->execute(['type' => $type, 'option' => $optionId, 'quantity' => $quantity, 'price' => $price, 'ends' => $endsAt, 'now' => date('Y-m-d H:i:s')]);
    }

    private function dueAt(PDO $pdo): string
    {
        return (string) $pdo->query('SELECT subscription_next_due_at FROM showrooms WHERE id = 100')->fetchColumn();
    }

    /**
     * Showroom #100 milik seller #1, paket Basic (Rp 500.000/bulan, batas 10
     * listing, batas 3 marketing) lunas sampai $options['due']. Paket
     * "Tahunan" (Rp 1.000.000/tahun) boleh membeli kedua jenis add-on,
     * Basic hanya listing.
     *
     * @return array{0: PDO, 1: ShowroomService, 2: ShowroomAddonService, 3: object, 4: ShowroomAddonBilling}
     */
    private function fixture(array $options): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (
            id INTEGER PRIMARY KEY, role TEXT, name TEXT, email TEXT NULL, account_status TEXT,
            is_approved INTEGER, approved_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $pdo->exec("INSERT INTO users (id, role, name, email, account_status, is_approved) VALUES
            (1, 'seller', 'Pemilik', 'p@example.test', 'active', 1),
            (9, 'admin', 'Admin', 'a@example.test', 'active', 1)");
        $pdo->exec('CREATE TABLE showrooms (
            id INTEGER PRIMARY KEY, user_id INTEGER, slug TEXT, custom_domain TEXT NULL, custom_domain_status TEXT NULL,
            custom_domain_requested_at TEXT NULL, custom_domain_verified_at TEXT NULL, custom_domain_activated_at TEXT NULL,
            name TEXT, address TEXT NULL, city_name TEXT NULL, phone_number TEXT NULL, bank_account_number TEXT NULL,
            bank_type TEXT NULL, bank_account_name TEXT NULL, icon_url TEXT NULL, header_logo_url TEXT NULL, header_color TEXT NULL, tab_title TEXT NULL, instagram_url TEXT NULL, facebook_url TEXT NULL, youtube_url TEXT NULL, tiktok_url TEXT NULL,
            selected_plan_name TEXT NULL, selected_plan_price REAL NULL, selected_plan_renewal_price REAL NULL, selected_plan_renewal_base_price REAL NULL, selected_plan_billing_period TEXT NULL,
            selected_plan_listing_limit INTEGER NULL, selected_plan_allows_multi_branch INTEGER NULL,
            selected_plan_staff_limit INTEGER NULL, selected_plan_marketing_limit INTEGER NULL, selected_plan_allows_custom_domain INTEGER NULL,
            selected_plan_selected_at TEXT NULL,
            subscription_payment_status TEXT NULL, subscription_proof_path TEXT NULL, subscription_proof_note TEXT NULL,
            subscription_proof_submitted_at TEXT NULL, subscription_confirmed_at TEXT NULL, subscription_confirmed_by INTEGER NULL,
            subscription_rejected_at TEXT NULL, subscription_rejected_reason TEXT NULL, subscription_next_due_at TEXT NULL,
            subscription_payment_method TEXT NULL, subscription_midtrans_order_id TEXT NULL,
            subscription_midtrans_transaction_id TEXT NULL, subscription_midtrans_payment_data TEXT NULL,
            subscription_midtrans_expires_at TEXT NULL, subscription_midtrans_paid_at TEXT NULL,
            is_active INTEGER NULL, deactivated_reason TEXT NULL, deactivated_at TEXT NULL, deactivated_by INTEGER NULL,
            created_at TEXT NULL, updated_at TEXT NULL, deleted_at TEXT NULL
        )');
        $plan = $options['plan'] ?? 'Basic';
        $stmt = $pdo->prepare("INSERT INTO showrooms (id, user_id, slug, name, is_active, subscription_payment_status, subscription_payment_method,
            selected_plan_name, selected_plan_price, selected_plan_billing_period, selected_plan_listing_limit, selected_plan_marketing_limit,
            subscription_confirmed_at, subscription_next_due_at, created_at)
            VALUES (100, 1, 'jaya', 'Jaya Motor', 1, 'paid', 'manual', :plan, :price, :period, 10, 3, '2026-12-01 09:00:00', :due, '2026-12-01 09:00:00')");
        $stmt->execute([
            'plan' => $plan,
            'price' => $plan === 'Tahunan' ? 1000000 : 500000,
            'period' => $plan === 'Tahunan' ? '/tahun' : '/bulan',
            'due' => date('Y-m-d H:i:s', strtotime($options['due'])),
        ]);
        $pdo->exec('CREATE TABLE showroom_subscription_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER, plan_name TEXT NULL, plan_price REAL NULL, plan_billing_period TEXT NULL,
            addons_amount REAL NULL, addons_data TEXT NULL, payment_method TEXT NULL, proof_path TEXT NULL, proof_note TEXT NULL,
            proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL, midtrans_transaction_id TEXT NULL, midtrans_payment_data TEXT NULL,
            midtrans_paid_at TEXT NULL, status TEXT, decided_at TEXT NULL, decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NULL
        )');
        $pdo->exec('CREATE TABLE showroom_addons (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, addon_type TEXT NOT NULL, addon_option_id TEXT NOT NULL,
            quantity INTEGER NOT NULL, monthly_price REAL NOT NULL, status TEXT NOT NULL DEFAULT \'active\', period_ends_at TEXT NULL,
            renewal_action TEXT NOT NULL DEFAULT \'keep\', renewal_option_id TEXT NULL, billed_option_id TEXT NULL, billed_quantity INTEGER NULL,
            billed_monthly_price REAL NULL, billed_months INTEGER NULL, billed_amount REAL NULL, billed_at TEXT NULL,
            started_at TEXT NOT NULL, stopped_at TEXT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL,
            UNIQUE (showroom_id, addon_type)
        )');
        $pdo->exec('CREATE TABLE showroom_addon_payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, addon_type TEXT NOT NULL, addon_option_id TEXT NOT NULL,
            quantity INTEGER NOT NULL, monthly_price REAL NOT NULL, previous_quantity INTEGER NULL, previous_monthly_price REAL NULL,
            months INTEGER NOT NULL, amount REAL NOT NULL, period_ends_at TEXT NOT NULL, payment_method TEXT NOT NULL, status TEXT NOT NULL,
            proof_path TEXT NULL, proof_note TEXT NULL, proof_submitted_at TEXT NULL, midtrans_order_id TEXT NULL UNIQUE,
            midtrans_transaction_id TEXT NULL, midtrans_payment_data TEXT NULL, midtrans_expires_at TEXT NULL, midtrans_paid_at TEXT NULL,
            decided_at TEXT NULL, decided_by INTEGER NULL, rejected_reason TEXT NULL, created_at TEXT NOT NULL, updated_at TEXT NULL
        )');

        $master = new class ($options['l20_price'] ?? 100000, $options['payment_mode'] ?? null) extends MasterDataService {
            private int $l20Price;

            private ?string $paymentMode;

            public function __construct(int $l20Price, ?string $paymentMode)
            {
                $this->l20Price = $l20Price;
                $this->paymentMode = $paymentMode;
            }

            public function get(string $masterKey): array
            {
                if ($masterKey === 'payments.subscription_destination' && $this->paymentMode !== null) {
                    return ['data' => ['payment_mode' => $this->paymentMode]];
                }
                if ($masterKey === 'pricing.plans') {
                    return ['data' => ['plans' => [
                        ['name' => 'Basic', 'price' => 500000, 'billing_period' => '/bulan', 'status' => 'active', 'listing_limit' => 10,
                            'marketing_limit' => 3, 'allows_listing_addon' => true, 'allows_marketing_addon' => false],
                        ['name' => 'Tahunan', 'price' => 1000000, 'billing_period' => '/tahun', 'status' => 'active', 'listing_limit' => 10,
                            'marketing_limit' => 3, 'allows_listing_addon' => true, 'allows_marketing_addon' => true],
                    ]]];
                }
                if ($masterKey === 'pricing.addons') {
                    return ['data' => ['addons' => [
                        ['id' => 'l5', 'type' => 'listing', 'quantity' => 5, 'monthly_price' => 50000, 'status' => 'active'],
                        ['id' => 'l20', 'type' => 'listing', 'quantity' => 20, 'monthly_price' => $this->l20Price, 'status' => 'active'],
                        ['id' => 'm2', 'type' => 'marketing', 'quantity' => 2, 'monthly_price' => 30000, 'status' => 'active'],
                        ['id' => 'bad', 'type' => 'listing', 'quantity' => 25, 'monthly_price' => 10, 'status' => 'active'],
                    ]]];
                }

                throw new NotFoundException('Master data tidak ditemukan.');
            }
        };

        $midtrans = new class extends MidtransHttpClient {
            /** @var array<int, array{0: string, 1: array}> */
            public array $calls = [];
            public array $response = [];

            public function __construct()
            {
            }

            public function post(string $path, array $payload, ?string $idempotencyKey = null): array
            {
                $this->calls[] = [$path, $payload];

                return $this->response;
            }
        };

        $showroomRepository = new ShowroomRepository($pdo);
        $billing = new ShowroomAddonBilling(new ShowroomAddonRepository($pdo), $master);
        $storage = new FakeManualTransferStorageService();
        $addons = new ShowroomAddonService($showroomRepository, new ShowroomAddonRepository($pdo), $billing, $master, $storage, $midtrans);
        $service = new ShowroomService($showroomRepository, $master, $storage, $midtrans, new AuthUserRepository($pdo), null, null, null, $addons);

        return [$pdo, $service, $addons, $midtrans, $billing];
    }
}
