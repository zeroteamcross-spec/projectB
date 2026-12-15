<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Modules\Showrooms\Support\BillingCycle;
use Tests\TestCase;

/**
 * Siklus tagihan paket showroom diatur dari Master Harga: paket "/6 bulan"
 * aktif 6 bulan setelah dibayar dan tiap perpanjangannya juga 6 bulan.
 * Aturan baca teks ini harus sama dengan public/assets/js/utils/billingCycle.js.
 */
class BillingCycleTest extends TestCase
{
    public function run(): void
    {
        $this->monthsAreReadFromThePeriodText();
        $this->oldTextWithoutANumberIsReadAsBefore();
        $this->nextDueDateMovesByOneCycle();
    }

    private function monthsAreReadFromThePeriodText(): void
    {
        $this->assertSame(1, BillingCycle::months('/bulan'));
        $this->assertSame(3, BillingCycle::months('/3 bulan'));
        $this->assertSame(6, BillingCycle::months('/6 bulan'));
        $this->assertSame(18, BillingCycle::months('/18 bulan'));
        $this->assertSame(12, BillingCycle::months('/tahun'));
        $this->assertSame(24, BillingCycle::months('/2 tahun'));
        $this->assertSame(6, BillingCycle::months('Per 6 Bulan'));
    }

    private function oldTextWithoutANumberIsReadAsBefore(): void
    {
        $this->assertSame(1, BillingCycle::months('per bulan'));
        $this->assertSame(12, BillingCycle::months('Per tahun'));
        $this->assertSame(1, BillingCycle::months('sekali bayar'));
        $this->assertSame(1, BillingCycle::months('/0 bulan'));
        $this->assertSame(1, BillingCycle::months(''));
        $this->assertSame(1, BillingCycle::months(null));
    }

    private function nextDueDateMovesByOneCycle(): void
    {
        $anchor = '2026-12-15 10:30:00';

        $this->assertSame('2027-01-15 10:30:00', BillingCycle::nextDueAt($anchor, '/bulan'));
        $this->assertSame('2027-03-15 10:30:00', BillingCycle::nextDueAt($anchor, '/3 bulan'));
        $this->assertSame('2027-06-15 10:30:00', BillingCycle::nextDueAt($anchor, '/6 bulan'));
        $this->assertSame('2027-12-15 10:30:00', BillingCycle::nextDueAt($anchor, '/tahun'));
        $this->assertSame('2028-12-15 10:30:00', BillingCycle::nextDueAt($anchor, '/2 tahun'));
        // Sama dengan perilaku lama untuk paket bulanan & tahunan.
        $this->assertSame('2027-12-15 10:30:00', BillingCycle::nextDueAt($anchor, 'per tahun'));
        $this->assertSame('2027-01-15 10:30:00', BillingCycle::nextDueAt($anchor, 'sekali bayar'));
    }
}
