<?php

declare(strict_types=1);

use App\Core\Application;
use App\Infrastructure\Database\ConnectionFactory;
use App\Infrastructure\Mail\MailConfig;
use App\Infrastructure\Mail\MailerInterface;
use App\Infrastructure\Mail\SmtpMailer;
use App\Infrastructure\Payment\Midtrans\MidtransConfig;
use App\Infrastructure\Payment\Midtrans\MidtransHttpClient;
use App\Infrastructure\Payment\Midtrans\MidtransPaymentAdapter;
use App\Infrastructure\Payment\PaymentProviderInterface;
use App\Infrastructure\Storage\LocalStorageService;
use App\Infrastructure\Storage\StorageServiceInterface;

require_once __DIR__ . '/helpers.php';

load_env(base_path('.env'));

require_once __DIR__ . '/autoload.php';

// display_errors di production membocorkan path file server & isi variabel
// langsung ke body response (ditemukan lewat warning PHP yang tercampur ke
// JSON API sungguhan) -- error tetap harus terlihat di local/staging untuk
// debugging, jadi ini environment-aware, bukan dimatikan total selamanya.
error_reporting(E_ALL);
ini_set('display_errors', config('app.env') === 'production' ? '0' : '1');
ini_set('log_errors', '1');

$app = new Application(base_path(), config('app', []));
// Container mengenali dirinya sendiri, supaya kelas yang perlu menyelesaikan
// dependensi secara malas bisa memintanya lewat konstruktor. Dipakai
// DiagnosticsController: ia harus tetap bisa menjawab saat PDO justru gagal
// dibuat, jadi PDO tidak boleh diminta lewat konstruktor.
$app->container()->instance(\App\Core\Container::class, $app->container());
$app->container()->singleton(\PDO::class, static fn () => ConnectionFactory::make());
$app->container()->singleton(MidtransConfig::class, static fn () => MidtransConfig::fromConfig());
$app->container()->singleton(MidtransHttpClient::class);
$app->container()->singleton(PaymentProviderInterface::class, MidtransPaymentAdapter::class);
$app->container()->singleton(MailConfig::class, static fn () => MailConfig::fromConfig());
$app->container()->singleton(MailerInterface::class, SmtpMailer::class);
// Satu antrean per request: email pembayaran dikumpulkan di sini dan baru
// dikirim setelah request selesai (lihat DeferredEmailQueue).
$app->container()->singleton(\App\Modules\Email\Services\DeferredEmailQueue::class);
$app->container()->singleton(StorageServiceInterface::class, static fn () => new LocalStorageService(
    (string) config('storage.uploads_path', base_path('storage/uploads')),
    (string) config('storage.public_uploads_prefix', '/storage/uploads')
));
$app->loadRoutes(base_path('routes/api.php'));

return $app;
