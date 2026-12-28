<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Affiliate\Mappers\AffiliateMapper;
use App\Modules\Affiliate\Support\CommissionPayoutDeadline;
use Tests\TestCase;

/** Batas cair komisi Marketing: 14 hari kerja (Senin-Jumat) sejak pelunasan. */
final class CommissionPayoutDeadlineTest extends TestCase
{
    public function run(): void
    {
        // Senin 28 Des 2026 -> Jumat 15 Jan 2027.
        $this->assertSame('2027-01-15', CommissionPayoutDeadline::dueDate('2026-12-28 14:30:00'));
        // Sabtu tidak dihitung: mulai Senin 4 Jan.
        $this->assertSame('2027-01-21', CommissionPayoutDeadline::dueDate('2027-01-02 00:00:00'));
        $this->assertSame(null, CommissionPayoutDeadline::dueDate(null));
        $this->assertSame(null, CommissionPayoutDeadline::dueDate(''));

        $ledger = [
            'id' => 1, 'affiliate_id' => 2, 'entry_type' => 'commission', 'amount' => 1000, 'notes' => null,
            'created_at' => '2026-12-28 14:30:00', 'accrued_at' => '2026-12-28 14:30:00',
        ];
        $this->assertSame('2027-01-15', AffiliateMapper::ledger($ledger + ['ledger_status' => 'accrued'])['payout_due_date']);
        $this->assertSame('2027-01-15', AffiliateMapper::ledger($ledger + ['ledger_status' => 'pending'])['payout_due_date']);
        $this->assertSame(null, AffiliateMapper::ledger($ledger + ['ledger_status' => 'paid_out'])['payout_due_date']);
        $this->assertSame(null, AffiliateMapper::ledger($ledger + ['ledger_status' => 'voided'])['payout_due_date']);
    }
}
