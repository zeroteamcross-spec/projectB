<?php

declare(strict_types=1);

if (serveStorageUpload(dirname(__DIR__))) {
    return;
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (serveReleaseManifest(__DIR__, $path)) {
    return;
}

if (serveVersionedAsset(__DIR__, $path)) {
    return;
}

if (serveSpaShell(dirname(__DIR__), __DIR__, $path)) {
    return;
}

$app = require dirname(__DIR__) . '/bootstrap/app.php';
$app->run();

function serveSpaShell(string $basePath, string $publicPath, string $path): bool
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (! in_array($method, ['GET', 'HEAD'], true)) {
        return false;
    }

    if ($path === '/api' || strpos($path, '/api/') === 0 || $path === '/storage/uploads' || strpos($path, '/storage/uploads/') === 0) {
        return false;
    }

    $lockedDomainRedirect = planLockedCustomDomainRedirect($basePath, $path);
    if ($lockedDomainRedirect !== '') {
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Location: ' . $lockedDomainRedirect, true, 302);

        return true;
    }

    $entry = $publicPath . DIRECTORY_SEPARATOR . 'index.html';
    if (! is_file($entry)) {
        $entry = $publicPath . DIRECTORY_SEPARATOR . 'app.html';
    }

    if (! is_file($entry)) {
        return false;
    }

    $html = file_get_contents($entry);
    if ($html === false) {
        return false;
    }

    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');

    if ($method !== 'HEAD') {
        $theme = loadThemeConfig($basePath);
        $customDomainShowroomSlug = customDomainShowroomSlug($basePath, $path);
        $reservedRoutePrefixes = null;
        try {
            require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'helpers.php';
            require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'autoload.php';
            $reservedRoutePrefixes = \App\Modules\Showrooms\Services\SystemRouteSlugRegistry::reservedPrefixes();
        } catch (Throwable $exception) {
            error_log('Unable to derive reserved showroom route prefixes: ' . $exception->getMessage());
        }
        $assetVersion = assetVersionToken($publicPath);
        $html = str_replace('__ASSET_VER__', $assetVersion, $html);
        // Petunjuk unduh awal untuk file kode yang langsung diimpor app.js
        // (A3 audit kecepatan 2026-12-18). Lihat ModulePreloadHints.
        $html = \App\Shared\Frontend\ModulePreloadHints::injectIntoHtml(
            $html,
            \App\Shared\Frontend\ModulePreloadHints::readList($publicPath),
            $assetVersion
        );
        $html = str_replace('__ROLE_HOSTS__', roleHostsJson(), $html);
        $html = str_replace('__CUSTOM_DOMAIN_SERVER_IP__', customDomainServerIp(), $html);
        $html = str_replace('__CUSTOM_DOMAIN_SHOWROOM_SLUG__', json_encode($customDomainShowroomSlug, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?: '""', $html);
        $html = \App\Modules\Showrooms\Services\PublicRouteSlugBootstrap::injectIntoHtml(
            $html,
            $reservedRoutePrefixes
        );
        $html = str_replace('__THEME_CONFIG__', themeConfigJson($theme), $html);
        $metadata = loadPublicWebConfigMetadata($theme);
        $normalizedPath = '/' . trim($path, '/');
        $normalizedPath = $normalizedPath === '/' ? '/' : $normalizedPath;
        $isMainRegistrationPage = $normalizedPath === '/daftar-showroom'
            && $customDomainShowroomSlug === ''
            && isMainCarlynkHost();
        // Halaman utama carlynk.id/: judul, deskripsi, dan gambar dari menu
        // Meta Konfigurasi WEB saat link dibagikan (2026-12-28). Isian yang
        // kosong tetap Nama Web, Tagline, dan logo. Halaman lain tidak ikut.
        $isMainHomePage = $normalizedPath === '/'
            && $customDomainShowroomSlug === ''
            && isMainCarlynkHost();
        if ($isMainHomePage && class_exists(\App\Modules\Admin\Support\HomeShareMetadata::class)) {
            $metadata = array_merge($metadata, \App\Modules\Admin\Support\HomeShareMetadata::forPage($theme));
        }
        if ($isMainRegistrationPage) {
            $metadata['app_name'] = 'carlynk.id';
            $metadata['tagline'] = 'Pendaftaran showroom Carlynk';
            $metadata['icon_url'] = '/assets/v-' . $assetVersion . '/images/landing/favicon-carlynk.png';
            // Halaman daftar tetap memakai favicon Carlynk bawaan, bukan
            // favicon dari Konfigurasi WEB (keputusan 2026-12-22).
            $metadata['favicon_url'] = $metadata['icon_url'];
        }
        $metadataPath = $customDomainShowroomSlug !== ''
            ? '/' . rawurlencode($customDomainShowroomSlug) . ($path === '/' ? '' : $path)
            : $path;
        $ownBranding = array_filter(
            loadShowroomShareMetadata(
                $basePath,
                $metadataPath,
                is_array($reservedRoutePrefixes) ? $reservedRoutePrefixes : [],
                $customDomainShowroomSlug !== '' ? $customDomainShowroomSlug : null
            ),
            static fn ($value) => $value !== ''
        );
        $tabTitleOverride = ($normalizedPath === '/' || $isMainRegistrationPage)
            && $customDomainShowroomSlug === ''
            && isMainCarlynkHost()
            ? 'carlynk.id'
            : null;
        // Halaman mobil: "Nama mobil | Showroom" (CarShareMetadata).
        if (($ownBranding['tab_title'] ?? '') !== '') {
            $tabTitleOverride = $ownBranding['tab_title'];
        }
        $html = injectServerTabTitle($html, $normalizedPath, (string) ($ownBranding['tab_title'] ?? $ownBranding['app_name'] ?? ''));
        $pageMetadata = array_merge($metadata, $ownBranding);
        // Showroom/marketing yang punya ikon sendiri tetap memakainya di tab;
        // favicon Konfigurasi WEB hanya cadangan bila ikon itu kosong.
        if (($ownBranding['icon_url'] ?? '') !== '') {
            $pageMetadata['favicon_url'] = $ownBranding['icon_url'];
        }
        echo injectPublicMetadata($html, $pageMetadata, $tabTitleOverride);
    }

    return true;
}

/**
 * Resolves the active showroom behind a custom domain without changing the
 * browser URL. The SPA uses this value for the showroom catalog and buyer
 * account routes so direct page loads retain the showroom's branding.
 */
function customDomainShowroomSlug(string $basePath, string $path): string
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET' && ($_SERVER['REQUEST_METHOD'] ?? '') !== 'HEAD') {
        return '';
    }

    if (! isCustomDomainShowroomRequestPath($path)) {
        return '';
    }

    $host = strtolower(trim((string) ($_SERVER['HTTP_HOST'] ?? '')));
    $host = explode(':', $host)[0];

    if ($host === '') {
        return '';
    }

    try {
        require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'helpers.php';
        load_env($basePath . DIRECTORY_SEPARATOR . '.env');
        require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'autoload.php';

        $pdo = \App\Infrastructure\Database\ConnectionFactory::make();
        $showrooms = new \App\Modules\Showrooms\Repositories\ShowroomRepository($pdo);
        $showroom = $showrooms->findByCustomDomain($host);

        return $showroom && ! empty($showroom['slug']) ? (string) $showroom['slug'] : '';
    } catch (Throwable $exception) {
        return '';
    }
}

/**
 * Domain custom yang sudah aktif, tapi paket showroomnya tidak termasuk
 * Domain Custom (App\Modules\Showrooms\Support\PlanCustomDomain): domain itu
 * tidak lagi melayani showroom. Pengunjungnya diarahkan sementara (302) ke
 * halaman showroom di carlynk.id, karena domainnya jalan lagi begitu showroom
 * pindah ke paket yang termasuk Domain Custom. Kosong = tidak diarahkan.
 */
function planLockedCustomDomainRedirect(string $basePath, string $path): string
{
    if (! isCustomDomainShowroomRequestPath($path)) {
        return '';
    }

    $host = strtolower(trim((string) ($_SERVER['HTTP_HOST'] ?? '')));
    $host = explode(':', $host)[0];

    if ($host === '' || $host === 'carlynk.id' || substr($host, -strlen('.carlynk.id')) === '.carlynk.id') {
        return '';
    }

    try {
        require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'helpers.php';
        load_env($basePath . DIRECTORY_SEPARATOR . '.env');
        require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'autoload.php';

        $mainHost = '';
        foreach (['default', 'buyer'] as $role) {
            $candidate = strtolower(trim((string) config('app.role_hosts.' . $role, '')));
            if ($candidate !== '') {
                $mainHost = $candidate;
                break;
            }
        }
        if ($mainHost === '' || in_array($host, array_map('strtolower', array_filter((array) config('app.role_hosts', []))), true)) {
            return '';
        }

        $pdo = \App\Infrastructure\Database\ConnectionFactory::make();
        $showroom = (new \App\Modules\Showrooms\Repositories\ShowroomRepository($pdo))->findPlanLockedCustomDomain($host);

        return $showroom && ! empty($showroom['slug'])
            ? 'https://' . $mainHost . '/' . rawurlencode((string) $showroom['slug'])
            : '';
    } catch (Throwable $exception) {
        return '';
    }
}

function isCustomDomainShowroomRequestPath(string $path): bool
{
    return $path === '/'
        || (bool) preg_match('#^/cars/[^/]+$#', $path)
        || $path === '/transactions/new'
        || (bool) preg_match('#^/(?:buyer|notifications|profile)(?:/|$)#', $path)
        || $path === '/google-login/buyer';
}

/**
 * Kalau path ini milik showroom atau afiliasi (mis. "/hakim-mobilindo" atau
 * "/hakim-mobilindo/rohim"), kembalikan judul & ikon MILIK MEREKA SENDIRI --
 * bukan ikon aplikasi generik -- supaya link showroom/afiliasi yang dibagikan
 * (WhatsApp dsb) menampilkan identitas showroom itu di pratinjaunya, bukan
 * ikon carlynk.id. Ini murni untuk crawler/pratinjau: begitu JS SPA jalan di
 * peramban, publicContextService.js sudah menangani judul & favicon dengan
 * caranya sendiri -- fungsi ini cuma mengisi apa yang dilihat SEBELUM JS itu
 * sempat jalan.
 *
 * Prefix berasal dari route SPA/API dan entri document-root publik aktual,
 * sama dengan validasi slug showroom. Slug dari custom-domain aktif diteruskan
 * sebagai konteks tepercaya supaya slug legacy tetap mendapat branding SSR.
 */
function loadShowroomShareMetadata(
    string $basePath,
    string $path,
    array $registeredRoutePrefixes = [],
    ?string $trustedCustomDomainSlug = null
): array
{
    if ($registeredRoutePrefixes === [] && trim((string) $trustedCustomDomainSlug) === '') {
        return [];
    }

    $metadataTarget = \App\Modules\Showrooms\Services\ShowroomMetadataTargetResolver::resolve(
        $path,
        $registeredRoutePrefixes,
        $trustedCustomDomainSlug
    );
    $slug = $metadataTarget['slug'];
    $referralCode = $metadataTarget['referral_code'];

    if ($slug === null && $referralCode === null) {
        return [];
    }

    try {
        require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'helpers.php';
        load_env($basePath . DIRECTORY_SEPARATOR . '.env');
        require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'autoload.php';

        $pdo = \App\Infrastructure\Database\ConnectionFactory::make();

        // /{showroom}/{kode} memakai showroom-nya sendiri (URL marketing unik
        // per showroom). Hanya tautan lama /af/{kode} dicari dari kodenya.
        if ($referralCode !== null && $slug === null) {
            $affiliates = new \App\Modules\Affiliate\Repositories\AffiliateRepository($pdo);
            $context = $affiliates->findPublicContextByReferralCode($referralCode);

            if (! $context) {
                return [];
            }

            $title = trim((string) ($context['showroom_tab_title'] ?? '')) ?: (string) ($context['showroom_name'] ?? '');

            return [
                'app_name' => $title,
                'tagline' => (string) ($context['showroom_name'] ?? ''),
                'icon_url' => (string) ($context['showroom_icon_url'] ?? '') ?: (string) ($context['showroom_header_logo_url'] ?? ''),
            ];
        }

        $showrooms = new \App\Modules\Showrooms\Repositories\ShowroomRepository($pdo);
        $context = $showrooms->findPublicContextBySlug((string) $slug);

        if (! $context) {
            return [];
        }

        $title = trim((string) ($context['tab_title'] ?? '')) ?: (string) ($context['name'] ?? '');

        $branding = [
            'app_name' => $title,
            'tagline' => (string) ($context['name'] ?? ''),
            'icon_url' => (string) ($context['icon_url'] ?? '') ?: (string) ($context['header_logo_url'] ?? ''),
        ];

        // Halaman mobil: pratinjau dan judul tab memuat mobilnya (audit buyer
        // 2026-12-23, G). Showroom yang belum disetujui/nonaktif tetap
        // pratinjau showroom saja (halamannya menampilkan pemeliharaan).
        $carId = \App\Modules\Cars\Support\CarShareMetadata::carIdFromPath($path);
        if ($carId !== null && ! empty($context['seller_is_approved']) && ! empty($context['is_active'])) {
            $car = (new \App\Modules\Cars\Repositories\CarRepository($pdo))->findById($carId);
            if ($car && \App\Modules\Cars\Support\CarShareMetadata::belongsTo($car, $context, $referralCode !== null)) {
                $branding = array_merge($branding, \App\Modules\Cars\Support\CarShareMetadata::fromCar($car, $title));
            }
        }

        return $branding;
    } catch (Throwable $exception) {
        return [];
    }
}

/**
 * Peta host per peran untuk penjaga domain di frontend.
 *
 * Hanya entri yang benar-benar diisi yang diteruskan; sisanya dibuang supaya
 * peta kosong menghasilkan "{}" dan penjaganya diam.
 */
/**
 * IP server yang ditampilkan di instruksi "arahkan A record ke sini"
 * (SellerShowroomPage) -- sumbernya sama persis dengan yang dipakai
 * ShowroomService::checkCustomDomainDns() untuk verifikasi, supaya
 * instruksi yang dilihat showroom tidak pernah berbeda dari yang benar-benar
 * dicek backend.
 */
function customDomainServerIp(): string
{
    if (! function_exists('config')) {
        require_once dirname(__DIR__) . '/bootstrap/helpers.php';
        load_env(base_path('.env'));
    }

    return (string) config('app.custom_domain.server_ip', '');
}

function roleHostsJson(): string
{
    // Shell HTML dilayani sebelum bootstrap/app.php dijalankan, jadi config()
    // belum tentu ada. Helper dan .env dimuat seperlunya di sini; keduanya
    // memakai penjaga sehingga aman kalau nanti dimuat lagi oleh bootstrap.
    if (! function_exists('config')) {
        require_once dirname(__DIR__) . '/bootstrap/helpers.php';
        load_env(base_path('.env'));
    }

    $hosts = (array) config('app.role_hosts', []);
    $bersih = [];

    foreach ($hosts as $peran => $host) {
        $host = strtolower(trim((string) $host));

        if ($host !== '') {
            $bersih[(string) $peran] = $host;
        }
    }

    $json = json_encode($bersih === [] ? (object) [] : $bersih, JSON_UNESCAPED_SLASHES);

    return $json === false ? '{}' : $json;
}

/**
 * Token versi untuk jalur aset.
 *
 * Diambil dari mtime terbaru seluruh isi public/assets. Deploy mengubah berkas,
 * mtime naik, token berubah, dan setiap URL modul ikut berubah -- tidak ada
 * langkah manual yang bisa terlupa. Dihitung hanya saat melayani HTML, yang
 * terjadi sekali per buka halaman, bukan pada ratusan permintaan asetnya.
 */
function assetVersionToken(string $publicPath): string
{
    $akar = $publicPath . DIRECTORY_SEPARATOR . 'assets';

    if (! is_dir($akar)) {
        return '0';
    }

    $terbaru = 0;
    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($akar, FilesystemIterator::SKIP_DOTS)
    );

    foreach ($iterator as $item) {
        if (! $item->isFile()) {
            continue;
        }

        $waktu = (int) $item->getMTime();
        if ($waktu > $terbaru) {
            $terbaru = $waktu;
        }
    }

    return base_convert((string) $terbaru, 10, 36);
}

/**
 * /release-manifest.json dulu adalah berkas statis yang cuma berubah kalau
 * seseorang ingat menjalankan scripts/release/prepare-release.php sebelum
 * deploy. Tidak ada yang mengingatnya -- berkasnya diam di versi Juni sambil
 * puluhan deploy nyata lewat, jadi tombol "Muat Ulang" tidak pernah punya
 * versi baru untuk dibandingkan dan tidak pernah muncul.
 *
 * Sekarang dihitung di sini dari sumber yang sama dengan token aset
 * (assetVersionToken -- mtime terbaru public/assets), sehingga otomatis naik
 * kapan pun aset frontend benar-benar berubah, tanpa langkah manual yang bisa
 * terlupa lagi. Nginx tetap mencoba berkas fisik lebih dulu (lihat
 * rewrite/carlynk.id.conf), jadi berkas public/release-manifest.json yang
 * lama sengaja dihapus dari repo -- kalau dibiarkan ada, Nginx akan selalu
 * menjawab dari situ dan fungsi ini tidak akan pernah tercapai.
 */
function serveReleaseManifest(string $publicPath, string $path): bool
{
    if ($path !== '/release-manifest.json') {
        return false;
    }

    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (! in_array($method, ['GET', 'HEAD'], true)) {
        return false;
    }

    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');

    if ($method !== 'HEAD') {
        echo json_encode([
            'release_version' => assetVersionToken($publicPath),
            'channel' => 'production',
            'resources' => ['app'],
            'notes' => releaseNotes($publicPath),
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
    }

    return true;
}

/**
 * Catatan "apa yang baru" yang ditampilkan di modal tombol Muat Ulang --
 * pengguna tidak peduli angka versi, mereka mau tahu apa yang berubah.
 *
 * Ini murni kosmetik dan sengaja terpisah dari release_version di atas: kalau
 * berkas ini lupa diperbarui, modalnya cuma jatuh ke pesan generik, bukan
 * membuat tombolnya berhenti muncul seperti yang terjadi pada release_version
 * lama. Diperbarui manual di public/release-notes.json setiap kali ada
 * perubahan yang layak diceritakan ke pengguna.
 */
function releaseNotes(string $publicPath): array
{
    $path = $publicPath . DIRECTORY_SEPARATOR . 'release-notes.json';

    if (! is_file($path)) {
        return [];
    }

    $decoded = json_decode((string) file_get_contents($path), true);
    $catatan = is_array($decoded['notes'] ?? null) ? $decoded['notes'] : [];

    return array_values(array_filter(array_map('strval', $catatan), static fn ($item) => trim($item) !== ''));
}

/**
 * Menyajikan /assets/v-<token>/<jalur> dari berkas asli di /assets/<jalur>.
 *
 * Token tidak diperiksa isinya dengan sengaja. Gunanya bukan keamanan,
 * melainkan membuat URL berubah setiap deploy; berkas yang dilayani selalu yang
 * ada di disk sekarang. Token lama tetap dijawab -- halaman yang sudah telanjur
 * terbuka di tab pengguna tidak mendadak rusak.
 *
 * Di produksi Nginx yang menangani jalur ini langsung dari disk. Fungsi ini
 * dipakai server PHP bawaan saat pengembangan, dan jadi jaring pengaman kalau
 * aturan rewrite belum terpasang.
 */
function serveVersionedAsset(string $publicPath, string $path): bool
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (! in_array($method, ['GET', 'HEAD'], true)) {
        return false;
    }

    if (preg_match('~^/assets/v-[^/]+/(.+)$~', $path, $cocok) !== 1) {
        return false;
    }

    $relatif = str_replace('\\', '/', rawurldecode($cocok[1]));
    if ($relatif === '' || strpos($relatif, '..') !== false) {
        http_response_code(404);
        return true;
    }

    $akar = realpath($publicPath . DIRECTORY_SEPARATOR . 'assets');
    $berkas = realpath($publicPath . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relatif));

    if ($akar === false || $berkas === false || strpos($berkas, $akar . DIRECTORY_SEPARATOR) !== 0 || ! is_file($berkas)) {
        http_response_code(404);
        return true;
    }

    header('Content-Type: ' . assetContentType($berkas));
    header('Content-Length: ' . filesize($berkas));
    // Setahun dan immutable: token di URL yang membatalkannya, bukan waktu.
    header('Cache-Control: public, max-age=31536000, immutable');

    if ($method !== 'HEAD') {
        readfile($berkas);
    }

    return true;
}

/**
 * mime_content_type() menebak .js sebagai text/plain, dan peramban menolak
 * mengeksekusi modul dengan tipe itu. Jadi ekstensi yang kita sajikan sendiri
 * dipetakan eksplisit.
 */
function assetContentType(string $berkas): string
{
    $peta = [
        'js' => 'application/javascript; charset=utf-8',
        'mjs' => 'application/javascript; charset=utf-8',
        'css' => 'text/css; charset=utf-8',
        'json' => 'application/json; charset=utf-8',
        'svg' => 'image/svg+xml',
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'ico' => 'image/x-icon',
        'woff' => 'font/woff',
        'woff2' => 'font/woff2',
        'ttf' => 'font/ttf',
        'map' => 'application/json; charset=utf-8',
    ];

    $ekstensi = strtolower(pathinfo($berkas, PATHINFO_EXTENSION));

    return $peta[$ekstensi] ?? (mime_content_type($berkas) ?: 'application/octet-stream');
}

/**
 * Baris tema dari Konfigurasi WEB, atau array kosong kalau tidak terbaca.
 *
 * Dibaca sekali per penyajian HTML, lalu dipakai dua kali: untuk metadata
 * <head> dan untuk menyuntikkan temanya sendiri ke halaman.
 *
 * Kegagalan apa pun -- .env belum ada, database mati, JSON rusak -- menghasilkan
 * array kosong, dan frontend memakai DEFAULT_THEME. Shell tetap tersaji.
 */
function loadThemeConfig(string $basePath): array
{
    try {
        require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'helpers.php';
        load_env($basePath . DIRECTORY_SEPARATOR . '.env');

        $database = (string) env('DB_DATABASE', '');
        if ($database === '') {
            return [];
        }

        $host = (string) env('DB_HOST', '127.0.0.1');
        $port = (string) env('DB_PORT', '3306');
        $socket = (string) env('DB_SOCKET', '');
        $charset = (string) env('DB_CHARSET', 'utf8mb4');
        $dsn = $socket !== ''
            ? "mysql:unix_socket={$socket};dbname={$database};charset={$charset}"
            : "mysql:host={$host};port={$port};dbname={$database};charset={$charset}";
        $pdo = new PDO($dsn, (string) env('DB_USERNAME', ''), (string) env('DB_PASSWORD', ''), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => (int) env('DB_TIMEOUT', 3),
        ]);

        $stmt = $pdo->prepare(
            'SELECT data_json
             FROM master_data
             WHERE master_key = :master_key
             AND deleted_at IS NULL
             LIMIT 1'
        );
        $stmt->execute(['master_key' => 'design_studio.theme_config']);
        $row = $stmt->fetch();
        $theme = is_array($row) ? json_decode((string) ($row['data_json'] ?? ''), true) : null;

        return is_array($theme) ? $theme : [];
    } catch (Throwable $exception) {
        return [];
    }
}

/**
 * Tema yang siap ditanam di dalam <script> pada shell.
 *
 * Sebelumnya halaman mengambilnya lewat <script src="/api/theme/...js">, dan
 * itu rapuh karena satu alasan yang tidak kelihatan dari kode PHP mana pun:
 * Nginx di server punya aturan yang mencocokkan akhiran .js, tidak menemukan
 * berkasnya di disk, lalu meneruskan ke PHP tanpa mengembalikan statusnya --
 * jadi responsnya benar tapi berstatus 404, dan peramban membatalkan skripnya.
 * Akibatnya seluruh tema diam-diam kembali ke bawaan: nama aplikasi, warna,
 * dan logo yang diunggah lewat Konfigurasi WEB semuanya tidak terpakai.
 *
 * Ditanam langsung, tidak ada permintaan kedua yang bisa gagal, dan halaman
 * hemat satu perjalanan bolak-balik. Endpoint lamanya dibiarkan hidup untuk
 * pemanggil lain.
 *
 * JSON_HEX_TAG penting: tanpa itu string berisi "</script>" akan menutup blok
 * skripnya lebih awal.
 */
function themeConfigJson(array $theme): string
{
    if ($theme === []) {
        return '{}';
    }

    $json = json_encode($theme, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE);

    return $json === false ? '{}' : $json;
}

function loadPublicWebConfigMetadata(array $theme): array
{
    $defaults = [
        'app_name' => 'BeliMobil',
        'tagline' => 'Satu platform untuk manajemen Showroom Mobil',
        'icon_url' => '',
        'favicon_url' => '',
    ];

    $brand = is_array($theme['brand'] ?? null) ? $theme['brand'] : [];
    $iconUrl = trim((string) ($brand['iconUrl'] ?? $brand['logoMarkAsset'] ?? ''));
    $faviconUrl = trim((string) ($brand['faviconUrl'] ?? ''));

    return [
        'app_name' => trim((string) ($brand['appName'] ?? '')) ?: $defaults['app_name'],
        'tagline' => trim((string) ($brand['tagline'] ?? '')) ?: $defaults['tagline'],
        'icon_url' => isPublicShareableIconUrl($iconUrl) ? $iconUrl : '',
        'favicon_url' => isPublicShareableIconUrl($faviconUrl) ? $faviconUrl : '',
    ];
}

/**
 * Simpan judul showroom/afiliasi yang dirender untuk path ini supaya skrip
 * tema dan app.js tidak menimpanya dengan nama aplikasi selama halaman
 * showroom itu masih terbuka (lihat __PROJECTB_RESOLVE_TAB_TITLE__).
 */
function injectServerTabTitle(string $html, string $path, string $title): string
{
    $title = trim($title);
    if ($title === '') {
        return $html;
    }

    $payload = json_encode(
        ['path' => $path, 'title' => $title],
        JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE
    );
    if ($payload === false) {
        return $html;
    }

    $script = '<script>window.__PROJECTB_SERVER_TAB_TITLE__ = ' . $payload . ';</script>';

    return preg_replace_callback(
        '/<\/title>/i',
        static fn (array $match): string => $match[0] . "\n    " . $script,
        $html,
        1
    ) ?? $html;
}

function injectPublicMetadata(string $html, array $metadata, ?string $tabTitleOverride = null): string
{
    $appName = (string) ($metadata['app_name'] ?? 'BeliMobil');
    $tabTitle = trim((string) $tabTitleOverride) !== '' ? trim((string) $tabTitleOverride) : $appName;
    $tagline = (string) ($metadata['tagline'] ?? 'Satu platform untuk manajemen Showroom Mobil');
    $iconUrl = (string) ($metadata['icon_url'] ?? '');
    $absoluteIconUrl = $iconUrl !== '' ? absolutePublicMetadataUrl($iconUrl) : '';
    // Halaman mobil: judul, keterangan, dan foto mobilnya (CarShareMetadata).
    $shareTitle = (string) ($metadata['share_title'] ?? '') ?: $appName;
    $shareDescription = (string) ($metadata['share_description'] ?? '') ?: $tagline;
    $shareImageUrl = (string) ($metadata['share_image_url'] ?? '');
    $absoluteShareImageUrl = $shareImageUrl !== '' ? absolutePublicMetadataUrl($shareImageUrl) : $absoluteIconUrl;
    // Tab browser: favicon (Konfigurasi WEB atau ikon showroom), kalau belum
    // ada pakai logo. Gambar saat link dibagikan tetap logo.
    $faviconUrl = (string) ($metadata['favicon_url'] ?? '') ?: $iconUrl;

    $html = preg_replace('/<title>.*?<\/title>/is', '<title>' . htmlMetadataEscape($tabTitle) . '</title>', $html, 1) ?? $html;
    foreach ([
        ['name', 'application-name', $appName],
        ['name', 'apple-mobile-web-app-title', $appName],
        ['name', 'description', $shareDescription],
        ['property', 'og:site_name', $appName],
        ['property', 'og:title', $shareTitle],
        ['property', 'og:description', $shareDescription],
        ['name', 'twitter:title', $shareTitle],
        ['name', 'twitter:description', $shareDescription],
    ] as [$attribute, $key, $content]) {
        $html = upsertPublicHtmlMeta($html, $attribute, $key, $content);
    }

    if ($faviconUrl !== '') {
        $html = upsertPublicHtmlLink($html, 'icon', $faviconUrl);
        $html = upsertPublicHtmlLink($html, 'shortcut icon', $faviconUrl);
        $html = upsertPublicHtmlLink($html, 'apple-touch-icon', $faviconUrl);
    }

    if ($absoluteShareImageUrl !== '') {
        $html = upsertPublicHtmlMeta($html, 'property', 'og:image', $absoluteShareImageUrl);
        $html = upsertPublicHtmlMeta($html, 'name', 'twitter:image', $absoluteShareImageUrl);
    }
    if ($shareImageUrl !== '') {
        // Foto mobil dan gambar Meta halaman utama tampil besar di
        // pratinjau, bukan kotak kecil.
        $html = upsertPublicHtmlMeta($html, 'name', 'twitter:card', 'summary_large_image');
    }
    // Ukuran gambar Meta halaman utama sudah pasti (1200 x 630): disebutkan
    // supaya pratinjau langsung tampil saat link pertama kali dibagikan.
    $shareImageWidth = (string) ($metadata['share_image_width'] ?? '');
    $shareImageHeight = (string) ($metadata['share_image_height'] ?? '');
    if ($shareImageUrl !== '' && ctype_digit($shareImageWidth) && ctype_digit($shareImageHeight)) {
        $html = upsertPublicHtmlMeta($html, 'property', 'og:image:width', $shareImageWidth);
        $html = upsertPublicHtmlMeta($html, 'property', 'og:image:height', $shareImageHeight);
    }

    return $html;
}

function isMainCarlynkHost(): bool
{
    $host = strtolower(trim((string) ($_SERVER['HTTP_HOST'] ?? '')));
    $host = preg_replace('/:\\d+$/', '', $host) ?? $host;

    return in_array($host, ['carlynk.id', 'www.carlynk.id'], true);
}

function upsertPublicHtmlMeta(string $html, string $attribute, string $key, string $content): string
{
    $tag = '<meta ' . $attribute . '="' . htmlMetadataEscape($key) . '" content="' . htmlMetadataEscape($content) . '">';
    $pattern = '/<meta\s+' . preg_quote($attribute, '/') . '=["\']' . preg_quote($key, '/') . '["\'][^>]*>/i';

    return preg_match($pattern, $html) === 1
        ? (preg_replace($pattern, $tag, $html, 1) ?? $html)
        : (preg_replace('/<\/head>/i', '    ' . $tag . "\n  </head>", $html, 1) ?? $html);
}

function upsertPublicHtmlLink(string $html, string $rel, string $href): string
{
    $type = preg_match('/\.svg(?:[?#].*)?$/i', $href) === 1 ? 'image/svg+xml' : '';
    $tag = '<link rel="' . htmlMetadataEscape($rel) . '" href="' . htmlMetadataEscape($href) . '"' . ($type !== '' ? ' type="' . $type . '"' : '') . '>';
    $pattern = '/<link\s+rel=["\']' . preg_quote($rel, '/') . '["\'][^>]*>/i';

    return preg_match($pattern, $html) === 1
        ? (preg_replace($pattern, $tag, $html, 1) ?? $html)
        : (preg_replace('/<\/head>/i', '    ' . $tag . "\n  </head>", $html, 1) ?? $html);
}

function isPublicShareableIconUrl(string $url): bool
{
    if ($url === '' || strpos($url, 'brand.') === 0) {
        return false;
    }

    return preg_match('/^https?:\/\//i', $url) === 1
        || preg_match('/^\/(?!\/)[A-Za-z0-9._~!$&\'()*+,;=:@\/%-]+$/', $url) === 1;
}

function absolutePublicMetadataUrl(string $url): string
{
    if (preg_match('/^https?:\/\//i', $url) === 1) {
        return $url;
    }

    $scheme = (! empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    return $scheme . '://' . (string) ($_SERVER['HTTP_HOST'] ?? 'localhost') . $url;
}

function htmlMetadataEscape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function serveStorageUpload(string $basePath): bool
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (! in_array($method, ['GET', 'HEAD'], true)) {
        return false;
    }

    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $prefix = '/storage/uploads/';
    if (strpos($path, $prefix) !== 0) {
        return false;
    }

    $relative = rawurldecode(substr($path, strlen($prefix)));
    $relative = str_replace('\\', '/', $relative);
    if ($relative === '' || strpos($relative, '..') !== false) {
        http_response_code(404);
        return true;
    }

    $root = realpath($basePath . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'uploads');
    $file = realpath($basePath . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relative));
    if ($root === false || $file === false || strpos($file, $root . DIRECTORY_SEPARATOR) !== 0 || ! is_file($file)) {
        http_response_code(404);
        return true;
    }

    // Bukti transfer (transaksi, langganan showroom, komisi marketing, komisi
    // Mitra Carlynk), foto KTP pendaftar Marketing, dan foto bukti Visit
    // Dealer hanya dibuka lewat
    // endpoint API-nya, yang memeriksa siapa yang meminta.
    // Diperiksa dari lokasi berkas yang sebenarnya, supaya bentuk alamat
    // seperti "./transactions" ikut tertutup.
    $storedPath = str_replace(DIRECTORY_SEPARATOR, '/', substr($file, strlen($root) + 1));
    if (preg_match('#^(transactions|settlements|showrooms/[^/]+/subscription|partner-payouts|affiliate-applications|dealer-visits)/#', $storedPath) === 1) {
        http_response_code(404);
        return true;
    }

    // Versi kecil foto mobil (A6 audit kecepatan 2026-12-18): ?w=320, ?w=640
    // atau ?w=1280; banner slider: ?w=960 (audit buyer 2026-12-23); gambar
    // Upload Inspeksi (inspections/cars/..., 2026-12-28) sama dengan foto
    // mobil. Tanpa ?w, atau bila versinya tidak bisa dibuat, foto asli yang
    // dikirim. Lihat CarPhotoVariantService.
    $mime = null;
    $variantWidth = carPhotoRequestedWidth($_GET['w'] ?? null);
    if ($variantWidth !== null && preg_match('#^(cars/\d+|sliders(/showrooms/\d+)?|inspections/cars/\d+)/[^/]+$#', $storedPath) === 1) {
        header('Vary: Accept');
        try {
            require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'helpers.php';
            require_once $basePath . DIRECTORY_SEPARATOR . 'bootstrap' . DIRECTORY_SEPARATOR . 'autoload.php';
            $service = new \App\Modules\Images\Services\CarPhotoVariantService(
                $basePath . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'cache' . DIRECTORY_SEPARATOR . 'car-photos'
            );
            $variant = $service->variant(
                $file,
                $storedPath,
                $variantWidth,
                \App\Modules\Images\Services\CarPhotoVariantService::acceptsWebp($_SERVER['HTTP_ACCEPT'] ?? null)
            );
            if ($variant !== null) {
                $file = $variant['file'];
                $mime = $variant['mime'];
            }
        } catch (Throwable $exception) {
            error_log('Versi kecil foto mobil gagal dibuat (' . $storedPath . '): ' . $exception->getMessage());
        }
    }

    header('Content-Type: ' . ($mime ?? (mime_content_type($file) ?: 'application/octet-stream')));
    header('Content-Length: ' . filesize($file));
    header('Cache-Control: public, max-age=604800');
    if ($method !== 'HEAD') {
        readfile($file);
    }

    return true;
}

function carPhotoRequestedWidth($value): ?int
{
    // Sama dengan CarPhotoVariantService::ALL_WIDTHS; dicek di sini dulu
    // supaya permintaan foto biasa tidak perlu memuat kode aplikasi.
    return is_string($value) && in_array($value, ['320', '640', '960', '1280'], true) ? (int) $value : null;
}
