<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Infrastructure\Storage\StorageServiceInterface;
use App\Modules\DealerVisits\Repositories\DealerVisitRepository;
use App\Modules\DealerVisits\Requests\RecordDealerVisitRequest;
use App\Modules\DealerVisits\Requests\ScheduleDealerVisitRequest;
use App\Modules\DealerVisits\Services\DealerVisitService;
use App\Modules\DealerVisits\Support\DealerVisitCheckInCode;
use App\Modules\DealerVisits\Support\DealerVisitTime;
use App\Modules\Notifications\Services\NotificationService;
use PDO;
use Tests\TestCase;

/**
 * Visit Dealer (keputusan pemilik produk 2026-12-29): pembeli menjadwalkan
 * datang setelah login, hanya pemilik showroom yang mencatat kedatangan
 * (termasuk pelanggan yang datang langsung), Marketing hanya melihat.
 */
class DealerVisitTest extends TestCase
{
    private const NOW = 1798765200; // 2027-01-01 08:00:00 Asia/Jakarta

    private const OWNER = ['id' => 10, 'role' => 'seller'];

    private const BUYER = ['id' => 50, 'role' => 'buyer', 'session_showroom_id' => 5];

    public function run(): void
    {
        // Jam kunjungan = jam lokal showroom, sama dengan Application.
        $zone = date_default_timezone_get();
        date_default_timezone_set('Asia/Jakarta');
        try {
            $this->scenarios();
        } finally {
            date_default_timezone_set($zone);
        }
    }

    private function scenarios(): void
    {
        $this->timeTextAndFormat();
        $this->requestsValidateInput();
        $this->buyerSchedulesAndReschedulesOneVisitPerCar();
        $this->scheduleRules();
        $this->buyerCancelsOwnSchedule();
        $this->onlyTheOwnerRecordsVisits();
        $this->ownerMarksScheduleVisitedOrNoShowAndDeletes();
        $this->marketingSeesOwnCustomersOnly();
        $this->reportReadsVisitedMarketingVisits();
        $this->checkInCodeFormat();
        $this->buyerSeesScheduledVisitsWithCheckInCode();
        $this->ownerAndBranchStaffCheckInByCode();
    }

    private function checkInCodeFormat(): void
    {
        $code = DealerVisitCheckInCode::generate();
        $this->assertSame(8, strlen($code));
        $this->assertTrue(ctype_digit($code));
        $this->assertSame('01234567', DealerVisitCheckInCode::normalize(' 0123-4567 '));
        $this->assertSame('01234567', DealerVisitCheckInCode::normalize('0123 4567'));
        $this->assertNull(DealerVisitCheckInCode::normalize('0123456'));
        $this->assertNull(DealerVisitCheckInCode::normalize('012345678'));
        // Kode huruf lama tidak berlaku lagi.
        $this->assertNull(DealerVisitCheckInCode::normalize('ACDFGHJK'));
        $this->assertNull(DealerVisitCheckInCode::normalize('https://contoh.id'));
        $this->assertTrue(DealerVisitCheckInCode::isValid('01234567'));
        $this->assertSame(false, DealerVisitCheckInCode::isValid('ACDFGHJK'));
        $this->assertSame(false, DealerVisitCheckInCode::isValid(null));
    }

    private function buyerSeesScheduledVisitsWithCheckInCode(): void
    {
        [$service, $pdo] = $this->make();
        $first = $service->schedule(self::BUYER, $this->schedule('2027-01-03 10:00', 'budi'), self::NOW);
        $second = $service->schedule(self::BUYER, ['car_id' => 2] + $this->schedule('2027-01-02 09:00'), self::NOW);
        $this->assertSame(8, strlen((string) $first['check_in_code']));
        $this->assertTrue(ctype_digit((string) $first['check_in_code']));
        $this->assertTrue($first['check_in_code'] !== $second['check_in_code']);
        $this->assertSame('Toyota Avanza G', $first['car_label']);
        // Menjadwalkan ulang: kode tetap sama.
        $again = $service->schedule(self::BUYER, $this->schedule('2027-01-04 11:00'), self::NOW);
        $this->assertSame($first['check_in_code'], $again['check_in_code']);

        // Jadwal lama tanpa kode (sebelum fitur ini) diberi kode saat Beranda dibuka.
        $pdo->exec("INSERT INTO dealer_visits (showroom_id, car_id, buyer_user_id, source, visit_status, customer_name, scheduled_at, created_at)
            VALUES (5, 3, 50, 'buyer', 'scheduled', 'Rudi', '2027-01-05 08:00:00', '2026-12-29 10:00:00')");
        // Jadwal yang sudah dibatalkan dan jadwal pembeli lain tidak ikut.
        $pdo->exec("INSERT INTO dealer_visits (showroom_id, car_id, buyer_user_id, source, visit_status, customer_name, scheduled_at, created_at, check_in_code)
            VALUES (5, 1, 50, 'buyer', 'cancelled', 'Rudi', '2027-01-01 09:00:00', '2026-12-29 10:00:00', 'CCCCCCCC'),
            (5, 1, 51, 'buyer', 'scheduled', 'Lain', '2027-01-01 09:00:00', '2026-12-29 10:00:00', 'DDDDDDDD')");
        // Kode huruf lama (2026-12-29) diganti kode angka saat Beranda dibuka.
        $pdo->exec("UPDATE dealer_visits SET check_in_code = 'RAMJGWPY' WHERE id = " . (int) $first['id']);
        $list = $service->buyerScheduled(self::BUYER);
        $this->assertSame([$second['id'], $first['id']], array_slice(array_column($list, 'id'), 0, 2));
        $this->assertTrue(ctype_digit((string) $list[1]['check_in_code']) && strlen((string) $list[1]['check_in_code']) === 8);
        $this->assertSame($list[1]['check_in_code'], $pdo->query('SELECT check_in_code FROM dealer_visits WHERE id = ' . (int) $first['id'])->fetchColumn());
        $this->assertSame($second['check_in_code'], $list[0]['check_in_code']);
        $this->assertSame(3, count($list));
        $this->assertSame(8, strlen((string) $list[2]['check_in_code']));
        $this->assertSame($list[2]['check_in_code'], $pdo->query('SELECT check_in_code FROM dealer_visits WHERE car_id = 3')->fetchColumn());
        $this->assertSame('/storage/uploads/cars/avanza-depan.webp', $list[1]['car_image_url']);
        $this->assertNull($list[0]['car_image_url']);
        $this->assertSame('Sinar Jaya', $list[0]['showroom_name']);
        // Showroom lain / bukan pembeli.
        $this->assertSame([], $service->buyerScheduled(['id' => 50, 'role' => 'buyer', 'session_showroom_id' => 6]));
        $this->expectException(ForbiddenException::class, fn () => $service->buyerScheduled(self::OWNER));
        // Setelah dibatalkan, kodenya tidak dikirim lagi.
        $this->assertNull($service->cancel(self::BUYER, $second['id'], self::NOW)['check_in_code']);
    }

    private function ownerAndBranchStaffCheckInByCode(): void
    {
        $notifications = new RecordingVisitNotifications();
        [$service, $pdo] = $this->make($notifications);
        $withMarketing = $service->schedule(self::BUYER, $this->schedule('2027-01-01 10:00', 'budi'), self::NOW);
        $plain = $service->schedule(self::BUYER, ['car_id' => 2] + $this->schedule('2027-01-01 11:00'), self::NOW);
        $notifications->visited = [];
        $code = (string) $withMarketing['check_in_code'];
        // Popup QR pembeli menanyakan status: masih menunggu.
        $this->assertSame('scheduled', $service->buyerVisitStatus(self::BUYER, $withMarketing['id'])['visit_status']);
        $this->expectException(NotFoundException::class, fn () => $service->buyerVisitStatus(['id' => 51, 'role' => 'buyer', 'session_showroom_id' => 5], $withMarketing['id']));
        $this->expectException(ForbiddenException::class, fn () => $service->buyerVisitStatus(self::OWNER, $withMarketing['id']));
        $this->expectException(NotFoundException::class, fn () => $service->buyerVisitStatus(self::BUYER, 9999));
        $staff = ['id' => 30, 'role' => 'seller_staff', 'staff_showroom_id' => 5];

        // Yang tidak berhak ditolak.
        $this->expectException(ForbiddenException::class, fn () => $service->checkIn(['id' => 31, 'role' => 'seller_staff', 'staff_showroom_id' => 6], 5, $code, self::NOW));
        $this->expectException(ForbiddenException::class, fn () => $service->checkIn(['id' => 70, 'role' => 'affiliate_admin'], 5, $code, self::NOW));
        $this->expectException(ForbiddenException::class, fn () => $service->checkIn(self::BUYER, 5, $code, self::NOW));
        // Kode showroom ini dipindai di showroom lain.
        $this->expectException(NotFoundException::class, fn () => $service->checkIn(['id' => 11, 'role' => 'seller'], 6, $code, self::NOW));
        $this->expectException(ValidationException::class, fn () => $service->checkIn($staff, 5, 'bukan kode', self::NOW), 'code');
        $this->expectException(ValidationException::class, fn () => $service->checkIn($staff, 5, 'ACDFGHJK', self::NOW), 'code');
        $this->expectException(NotFoundException::class, fn () => $service->checkIn($staff, 5, $code === '00000000' ? '00000001' : '00000000', self::NOW));
        $this->assertSame(0, (int) $pdo->query("SELECT COUNT(*) FROM dealer_visits WHERE visit_status = 'visited'")->fetchColumn());

        // Staf cabang ini, kode diketik dengan tanda hubung.
        $typed = substr($code, 0, 4) . '-' . substr($code, 4);
        $done = $service->checkIn($staff, 5, $typed, self::NOW);
        // Setelah dicatat hadir, popup QR pembeli melihat status visited.
        $status = $service->buyerVisitStatus(self::BUYER, $withMarketing['id']);
        $this->assertSame('visited', $status['visit_status']);
        $this->assertSame('2027-01-01 08:00:00', $status['visited_at']);
        $this->assertSame('visited', $done['visit_status']);
        $this->assertSame('2027-01-01 08:00:00', $done['visited_at']);
        $this->assertSame('Rudi', $done['customer_name']);
        $this->assertSame('Toyota Avanza G', $done['car_label']);
        $this->assertSame('Budi', $done['affiliate_name']);
        $this->assertSame(false, $done['already_visited']);
        $this->assertTrue($done['marketing_notified']);
        $this->assertSame(false, array_key_exists('customer_phone', $done));
        $this->assertSame(30, (int) $pdo->query('SELECT recorded_by_user_id FROM dealer_visits WHERE id = ' . (int) $done['id'])->fetchColumn());
        $this->assertSame([(int) $done['id']], $notifications->visited);

        // Dipindai lagi (misalnya oleh pemilik): tidak dicatat dua kali.
        $twice = $service->checkIn(self::OWNER, 5, $code, self::NOW + 600);
        $this->assertTrue($twice['already_visited']);
        $this->assertSame(false, $twice['marketing_notified']);
        $this->assertSame('2027-01-01 08:00:00', $twice['visited_at']);
        $this->assertSame([(int) $done['id']], $notifications->visited);

        // Tanpa Marketing: tercatat, tidak ada yang diberi tahu.
        $noMarketing = $service->checkIn(self::OWNER, 5, (string) $plain['check_in_code'], self::NOW);
        $this->assertNull($noMarketing['affiliate_name']);
        $this->assertSame(false, $noMarketing['marketing_notified']);
        $this->assertSame([(int) $done['id']], $notifications->visited);

        // Ditandai tidak datang, ternyata datang: masih bisa dipindai.
        $late = $service->schedule(self::BUYER, ['car_id' => 1] + $this->schedule('2027-01-02 10:00'), self::NOW);
        $service->markNoShow(self::OWNER, 5, $late['id'], self::NOW);
        $this->assertSame('visited', $service->checkIn(self::OWNER, 5, (string) $late['check_in_code'], self::NOW)['visit_status']);

        // Dibatalkan pembeli: ditolak.
        $cancelled = $service->schedule(self::BUYER, ['car_id' => 2] + $this->schedule('2027-01-03 10:00'), self::NOW);
        $service->cancel(self::BUYER, $cancelled['id'], self::NOW);
        $this->expectException(ValidationException::class, fn () => $service->checkIn(self::OWNER, 5, (string) $cancelled['check_in_code'], self::NOW), 'code');
    }

    private function timeTextAndFormat(): void
    {
        $this->assertSame('Sabtu, 2 Jan 2027 pukul 10.00', DealerVisitTime::label('2027-01-02 10:00:00'));
        $this->assertSame('Jumat, 1 Jan 2027', DealerVisitTime::label('2027-01-01'));
        $this->assertSame('', DealerVisitTime::label(null));
        $this->assertSame('2027-01-02 10:30:00', DealerVisitTime::normalize('2027-01-02T10:30'));
        $this->assertSame('2027-01-02 10:30:00', DealerVisitTime::normalize('2027-01-02 10:30:15'));
        $this->assertNull(DealerVisitTime::normalize('2027-02-30 10:00'));
        $this->assertNull(DealerVisitTime::normalize('2027-01-02'));
    }

    private function requestsValidateInput(): void
    {
        $this->expectException(ValidationException::class, fn () => (new ScheduleDealerVisitRequest($this->request([
            'car_id' => 1, 'customer_name' => '  ', 'customer_phone' => '0812', 'scheduled_at' => 'besok',
        ])))->validate(), 'customer_phone');
        $ok = (new ScheduleDealerVisitRequest($this->request([
            'car_id' => 1, 'customer_name' => 'Rudi', 'customer_phone' => '0812 3456 7890', 'scheduled_at' => '2027-01-02T10:00',
        ])))->validate();
        $this->assertSame('Rudi', $ok['customer_name']);

        $this->expectException(ValidationException::class, fn () => (new RecordDealerVisitRequest($this->request([
            'visited_at' => '2027-01-01T07:00', 'customer_name' => '',
        ]), true))->validate(), 'customer_name');
        $this->expectException(ValidationException::class, fn () => (new RecordDealerVisitRequest($this->request([
            'visited_at' => '2027-01-01T07:00', 'customer_name' => 'Sari', 'customer_phone' => '12',
        ]), true))->validate(), 'customer_phone');
        $walkIn = (new RecordDealerVisitRequest($this->request([
            'visited_at' => '2027-01-01T07:00', 'customer_name' => ' Sari  Dewi ', 'customer_phone' => '0812-1111-2222', 'car_id' => '1', 'affiliate_id' => '',
        ]), true))->validate();
        $this->assertSame('Sari Dewi', $walkIn['customer_name']);
        $this->assertSame('6281211112222', $walkIn['customer_phone']);
        $this->assertSame(1, $walkIn['car_id']);
        $this->assertNull($walkIn['affiliate_id']);
        $this->assertNull($walkIn['photo']);
        // Jadwal pembeli yang ditandai datang: nama dari jadwalnya, tidak perlu diisi.
        $arrival = (new RecordDealerVisitRequest($this->request(['visited_at' => '2027-01-01 07:00', 'note' => 'Tertarik kredit']), false))->validate();
        $this->assertSame('Tertarik kredit', $arrival['note']);
        $this->assertTrue(! array_key_exists('customer_name', $arrival));
        $this->expectException(ValidationException::class, fn () => (new RecordDealerVisitRequest($this->request(['visited_at' => '']), false))->validate(), 'visited_at');
    }

    private function buyerSchedulesAndReschedulesOneVisitPerCar(): void
    {
        [$service, $pdo] = $this->make();
        $visit = $service->schedule(self::BUYER, $this->schedule('2027-01-02 10:00', 'BUDI'), self::NOW);
        $this->assertSame('scheduled', $visit['visit_status']);
        $this->assertSame('6281234567890', $visit['customer_phone']);
        $this->assertSame('2027-01-02 10:00:00', $visit['scheduled_at']);
        $row = $pdo->query('SELECT * FROM dealer_visits')->fetch();
        $this->assertSame(1, (int) $row['affiliate_id']);
        $this->assertSame('buyer', $row['source']);
        $this->assertSame(5, (int) $row['showroom_id']);

        // Jadwal ulang tanpa link: baris yang sama, Marketing tetap.
        $again = $service->schedule(self::BUYER, $this->schedule('2027-01-03 13:30', ''), self::NOW);
        $this->assertSame($visit['id'], $again['id']);
        $this->assertSame('2027-01-03 13:30:00', $again['scheduled_at']);
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM dealer_visits')->fetchColumn());
        $this->assertSame(1, (int) $pdo->query('SELECT affiliate_id FROM dealer_visits')->fetchColumn());
        $this->assertSame($visit['id'], $service->buyerCurrent(self::BUYER, 1)['id']);
        $this->assertNull($service->buyerCurrent(self::BUYER, 2));
        // Login di showroom lain: tidak melihat jadwal showroom ini.
        $this->assertNull($service->buyerCurrent(['id' => 50, 'role' => 'buyer', 'session_showroom_id' => 6], 1));
    }

    private function scheduleRules(): void
    {
        [$service, $pdo] = $this->make();
        $this->expectException(ValidationException::class, fn () => $service->schedule(self::BUYER, $this->schedule('2027-01-01 07:00'), self::NOW), 'scheduled_at');
        $this->expectException(ValidationException::class, fn () => $service->schedule(self::BUYER, $this->schedule('2027-03-05 10:00'), self::NOW), 'scheduled_at');
        $this->expectException(ForbiddenException::class, fn () => $service->schedule(['id' => 50, 'role' => 'buyer', 'session_showroom_id' => 6], $this->schedule('2027-01-02 10:00'), self::NOW));
        $this->expectException(ForbiddenException::class, fn () => $service->schedule(self::OWNER, $this->schedule('2027-01-02 10:00'), self::NOW));
        $this->expectException(NotFoundException::class, fn () => $service->schedule(self::BUYER, ['car_id' => 3] + $this->schedule('2027-01-02 10:00'), self::NOW));
        // Kode Marketing nonaktif / milik pemilik lain diabaikan, jadwal tetap tercatat.
        $service->schedule(self::BUYER, $this->schedule('2027-01-02 10:00', 'cici'), self::NOW);
        $service->schedule(self::BUYER, ['car_id' => 2] + $this->schedule('2027-01-02 11:00', 'lain'), self::NOW);
        $this->assertSame(0, (int) $pdo->query('SELECT COUNT(*) FROM dealer_visits WHERE affiliate_id IS NOT NULL')->fetchColumn());
    }

    private function buyerCancelsOwnSchedule(): void
    {
        [$service] = $this->make();
        $visit = $service->schedule(self::BUYER, $this->schedule('2027-01-02 10:00'), self::NOW);
        $this->expectException(NotFoundException::class, fn () => $service->cancel(['id' => 51, 'role' => 'buyer', 'session_showroom_id' => 5], $visit['id'], self::NOW));
        $this->assertSame('cancelled', $service->cancel(self::BUYER, $visit['id'], self::NOW)['visit_status']);
        $this->expectException(ValidationException::class, fn () => $service->cancel(self::BUYER, $visit['id'], self::NOW), 'visit');
        $this->assertNull($service->buyerCurrent(self::BUYER, 1));
        // Setelah batal, menjadwalkan lagi membuat jadwal baru.
        $this->assertTrue($service->schedule(self::BUYER, $this->schedule('2027-01-04 10:00'), self::NOW)['id'] !== $visit['id']);
    }

    private function onlyTheOwnerRecordsVisits(): void
    {
        [$service, $pdo, $storage] = $this->make();
        $staff = ['id' => 30, 'role' => 'seller_staff'];
        $this->expectException(ForbiddenException::class, fn () => $service->listForShowroom($staff, 5));
        $this->expectException(ForbiddenException::class, fn () => $service->record(['id' => 70, 'role' => 'affiliate_admin'], 5, $this->walkIn(), self::NOW));

        $visit = $service->record(self::OWNER, 5, $this->walkIn(['affiliate_id' => 2, 'car_id' => 1, 'photo' => $this->photo()]), self::NOW);
        $this->assertSame('visited', $visit['visit_status']);
        $this->assertSame('showroom', $visit['source']);
        $this->assertSame('Ani', $visit['affiliate_name']);
        $this->assertSame('Toyota Avanza G', $visit['car_label']);
        $this->assertTrue($visit['has_photo']);
        $this->assertTrue(str_starts_with((string) $visit['photo_url'], '/api/showrooms/5/mine/dealer-visits/' . $visit['id'] . '/photo?v='));
        $this->assertSame(['dealer-visits/5'], $storage->directories);

        // Tanpa Marketing dan tanpa mobil juga boleh.
        $plain = $service->record(self::OWNER, 5, $this->walkIn(), self::NOW);
        $this->assertNull($plain['affiliate_id']);
        $this->assertNull($plain['car_label']);

        $this->expectException(ValidationException::class, fn () => $service->record(self::OWNER, 5, $this->walkIn(['affiliate_id' => 9]), self::NOW), 'affiliate_id');
        $this->expectException(ValidationException::class, fn () => $service->record(self::OWNER, 5, $this->walkIn(['affiliate_id' => 3]), self::NOW), 'affiliate_id');
        $this->expectException(ValidationException::class, fn () => $service->record(self::OWNER, 5, $this->walkIn(['car_id' => 4]), self::NOW), 'car_id');
        // Jam HP showroom di WIT (+2 jam) masih diterima; lebih dari itu ditolak.
        $this->assertSame('2027-01-01 10:00:00', $service->record(self::OWNER, 5, $this->walkIn(['visited_at' => '2027-01-01 10:00:00']), self::NOW)['visited_at']);
        $this->expectException(ValidationException::class, fn () => $service->record(self::OWNER, 5, $this->walkIn(['visited_at' => '2027-01-01 10:15:00']), self::NOW), 'visited_at');

        $list = $service->listForShowroom(self::OWNER, 5);
        $this->assertSame(3, count($list['visits']));
        $this->assertSame(['Ani', 'Budi'], array_column($list['affiliates'], 'name'));
        $this->assertSame([2, 1, 3], array_column($list['cars'], 'id'));
        $this->assertSame(3, (int) $pdo->query("SELECT COUNT(*) FROM dealer_visits WHERE visit_status = 'visited'")->fetchColumn());
    }

    private function ownerMarksScheduleVisitedOrNoShowAndDeletes(): void
    {
        [$service, $pdo, $storage] = $this->make();
        $first = $service->schedule(self::BUYER, $this->schedule('2027-01-01 09:00', 'budi'), self::NOW - 7200);
        $second = $service->schedule(self::BUYER, ['car_id' => 2] + $this->schedule('2027-01-01 09:30'), self::NOW - 7200);
        // Showroom lain tidak bisa menyentuh kunjungan showroom ini.
        $this->expectException(NotFoundException::class, fn () => $service->markVisited(['id' => 11, 'role' => 'seller'], 6, $first['id'], $this->arrival(), self::NOW));

        $visited = $service->markVisited(self::OWNER, 5, $first['id'], $this->arrival(['photo' => $this->photo()]), self::NOW);
        $this->assertSame('visited', $visited['visit_status']);
        $this->assertSame('2027-01-01 07:45:00', $visited['visited_at']);
        $this->assertSame('Tertarik kredit', $visited['note']);
        $this->assertSame('Rudi', $visited['customer_name']);
        $this->expectException(ValidationException::class, fn () => $service->markVisited(self::OWNER, 5, $first['id'], $this->arrival(), self::NOW), 'visit');

        $this->assertSame('no_show', $service->markNoShow(self::OWNER, 5, $second['id'], self::NOW)['visit_status']);
        $this->expectException(ValidationException::class, fn () => $service->markNoShow(self::OWNER, 5, $second['id'], self::NOW), 'visit');
        // Yang ditandai tidak datang ternyata datang: masih bisa ditandai datang.
        $this->assertSame('visited', $service->markVisited(self::OWNER, 5, $second['id'], $this->arrival(), self::NOW)['visit_status']);

        $this->assertSame(true, $service->remove(self::OWNER, 5, $second['id'], self::NOW)['deleted']);
        $this->assertSame([$first['id']], array_column($service->listForShowroom(self::OWNER, 5)['visits'], 'id'));
        $this->expectException(NotFoundException::class, fn () => $service->photo(self::OWNER, 5, $second['id']));
        $this->assertSame(['dealer-visits/5'], $storage->directories);
        $this->assertSame(1, (int) $pdo->query('SELECT COUNT(*) FROM dealer_visits WHERE deleted_at IS NOT NULL')->fetchColumn());
    }

    private function marketingSeesOwnCustomersOnly(): void
    {
        [$service] = $this->make();
        $service->schedule(self::BUYER, $this->schedule('2027-01-02 10:00', 'budi'), self::NOW);
        $cancelled = $service->schedule(self::BUYER, ['car_id' => 2] + $this->schedule('2027-01-02 11:00', 'budi'), self::NOW);
        $service->cancel(self::BUYER, $cancelled['id'], self::NOW);
        $service->record(self::OWNER, 5, $this->walkIn(['affiliate_id' => 2]), self::NOW);

        $budi = $service->forAffiliateUser(['id' => 70, 'role' => 'affiliate_admin']);
        $this->assertSame(1, count($budi));
        $this->assertSame('Rudi', $budi[0]['customer_name']);
        $this->assertSame('Toyota Avanza G', $budi[0]['car_label']);
        $this->assertSame('Sinar Jaya', $budi[0]['showroom_name']);
        $this->assertTrue(! array_key_exists('customer_phone', $budi[0]) && ! array_key_exists('note', $budi[0]) && ! array_key_exists('photo_url', $budi[0]));
        $this->assertSame(['Sari'], array_column($service->forAffiliateUser(['id' => 71, 'role' => 'affiliate_admin']), 'customer_name'));
        $this->expectException(ForbiddenException::class, fn () => $service->forAffiliateUser(self::BUYER));
    }

    private function reportReadsVisitedMarketingVisits(): void
    {
        [$service, $pdo] = $this->make();
        $repo = new DealerVisitRepository($pdo);
        $service->record(self::OWNER, 5, $this->walkIn(['affiliate_id' => 1]), self::NOW);
        $service->record(self::OWNER, 5, $this->walkIn(['affiliate_id' => 2, 'visited_at' => '2026-12-20 10:00:00']), self::NOW);
        $service->record(self::OWNER, 5, $this->walkIn(), self::NOW);
        $service->schedule(self::BUYER, $this->schedule('2027-01-02 10:00', 'budi'), self::NOW);

        $this->assertSame(2, count($repo->visitedForSeller(10, null, null)));
        $this->assertSame([1], array_map('intval', array_column($repo->visitedForSeller(10, '2027-01-01 00:00:00', '2027-02-01 00:00:00'), 'affiliate_id')));
        $this->assertSame([2], array_map('intval', array_column($repo->visitedForSeller(10, null, null, 2), 'affiliate_id')));
        $this->assertSame([], $repo->visitedForSeller(11, null, null));
    }

    /* ---------------- Bantuan ---------------- */

    private function schedule(string $at, string $code = ''): array
    {
        return ['car_id' => 1, 'customer_name' => 'Rudi', 'customer_phone' => '0812 3456 7890', 'scheduled_at' => $at, 'affiliate_referral_code' => $code];
    }

    private function walkIn(array $overrides = []): array
    {
        return $overrides + [
            'customer_name' => 'Sari',
            'customer_phone' => '6281211112222',
            'visited_at' => '2027-01-01 07:30:00',
            'note' => '',
            'car_id' => null,
            'affiliate_id' => null,
            'photo' => null,
            'photo_mime_type' => null,
        ];
    }

    private function arrival(array $overrides = []): array
    {
        return $overrides + ['visited_at' => '2027-01-01 07:45:00', 'note' => 'Tertarik kredit', 'photo' => null, 'photo_mime_type' => null];
    }

    /** File WebP palsu: WebpUpload hanya mengubah JPG/PNG, jadi file ini disimpan apa adanya. */
    private function photo(): array
    {
        $path = tempnam(sys_get_temp_dir(), 'visit');
        file_put_contents($path, 'RIFF0000WEBPVP8 ');

        return ['name' => 'bukti.webp', 'type' => 'image/webp', 'tmp_name' => $path, 'error' => UPLOAD_ERR_OK, 'size' => 16];
    }

    private function request(array $body): Request
    {
        return new Request('POST', '/api/dealer-visits', '/api/dealer-visits', [], $body);
    }

    /** @return array{0: DealerVisitService, 1: PDO, 2: RecordingVisitStorage} */
    private function make(?NotificationService $notifications = null): array
    {
        $pdo = $this->sqlite();
        $pdo->exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, role TEXT)');
        $pdo->exec('CREATE TABLE showrooms (id INTEGER PRIMARY KEY, user_id INTEGER, name TEXT, is_active INTEGER DEFAULT 1, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE cars (id INTEGER PRIMARY KEY, seller_user_id INTEGER, showroom_id INTEGER, listing_status TEXT, brand_name TEXT, model_name TEXT, sub_model_name TEXT NULL, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE affiliates (id INTEGER PRIMARY KEY, user_id INTEGER, seller_user_id INTEGER, referral_code TEXT, status TEXT, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE dealer_visits (
            id INTEGER PRIMARY KEY AUTOINCREMENT, showroom_id INTEGER NOT NULL, car_id INTEGER NULL, affiliate_id INTEGER NULL,
            buyer_user_id INTEGER NULL, source TEXT NOT NULL, visit_status TEXT NOT NULL, customer_name TEXT NOT NULL,
            customer_phone TEXT NULL, scheduled_at TEXT NULL, visited_at TEXT NULL, proof_photo_path TEXT NULL, note TEXT NULL,
            check_in_code TEXT NULL UNIQUE,
            recorded_by_user_id INTEGER NULL, created_at TEXT NOT NULL, updated_at TEXT NULL, deleted_at TEXT NULL)');
        $pdo->exec('CREATE TABLE car_images (id INTEGER PRIMARY KEY, car_id INTEGER, file_path TEXT, is_cover INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, deleted_at TEXT NULL)');
        $pdo->exec("INSERT INTO car_images (id, car_id, file_path, is_cover, sort_order, deleted_at) VALUES
            (1, 1, '/storage/uploads/cars/avanza-samping.webp', 0, 0, NULL), (2, 1, '/storage/uploads/cars/avanza-depan.webp', 1, 1, NULL),
            (3, 2, '/storage/uploads/cars/jazz-hapus.webp', 1, 0, '2026-12-01 00:00:00')");
        $pdo->exec("INSERT INTO users (id, name, role) VALUES (10, 'Pemilik', 'seller'), (11, 'Pemilik Lain', 'seller'), (50, 'Rudi', 'buyer'),
            (70, 'Budi', 'affiliate_admin'), (71, 'Ani', 'affiliate_admin'), (72, 'Cici', 'affiliate_admin'), (73, 'Lain', 'affiliate_admin')");
        $pdo->exec("INSERT INTO showrooms (id, user_id, name) VALUES (5, 10, 'Sinar Jaya'), (6, 11, 'Showroom Lain')");
        $pdo->exec("INSERT INTO cars (id, seller_user_id, showroom_id, listing_status, brand_name, model_name, sub_model_name) VALUES
            (1, 10, 5, 'published', 'Toyota', 'Avanza', 'G'), (2, 10, 5, 'published', 'Honda', 'Jazz', NULL),
            (3, 10, 5, 'sold', 'Suzuki', 'Ertiga', NULL), (4, 11, 6, 'published', 'Daihatsu', 'Xenia', NULL)");
        $pdo->exec("INSERT INTO affiliates (id, user_id, seller_user_id, referral_code, status) VALUES
            (1, 70, 10, 'budi', 'active'), (2, 71, 10, 'ani', 'active'), (3, 72, 10, 'cici', 'inactive'), (9, 73, 11, 'lain', 'active')");
        $storage = new RecordingVisitStorage();

        return [new DealerVisitService(new DealerVisitRepository($pdo), $storage, $notifications), $pdo, $storage];
    }
}

/** Mencatat kunjungan yang diberitahukan ke Marketing (tanpa database notifikasi). */
final class RecordingVisitNotifications extends NotificationService
{
    /** @var list<int> */
    public array $visited = [];

    public function __construct()
    {
    }

    public function createDealerVisitScheduledNotifications(array $visit, ?array $affiliate = null): void
    {
    }

    public function createDealerVisitVisitedNotification(array $visit, ?array $affiliate = null): ?array
    {
        $this->visited[] = (int) $visit['id'];

        return null;
    }
}

final class RecordingVisitStorage implements StorageServiceInterface
{
    /** @var list<string> */
    public array $directories = [];

    /** @var list<string> */
    public array $deleted = [];

    public function storeUploadedFile(array $file, string $directory): array
    {
        $this->directories[] = $directory;
        $name = 'visit-' . count($this->directories) . '.webp';

        return ['file_path' => '/storage/uploads/' . $directory . '/' . $name, 'storage_path' => $directory . '/' . $name, 'file_name' => $name];
    }

    public function read(string $relativePath): ?string
    {
        return null;
    }

    public function delete(string $relativePath): bool
    {
        $this->deleted[] = $relativePath;

        return true;
    }
}
