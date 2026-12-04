<?php
declare(strict_types=1);

// POS sunucusu: işletme cihazları. Kontrol paneli burada SERVİS EDİLMEZ (bkz. control.php).
require_once __DIR__ . '/bootstrap.php';

use ProPos\Controllers\ApiController;
use function ProPos\serveStatic;
use function ProPos\controlMountPrefix;
use function ProPos\controlIpAllowed;

$pathOnly = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// İsteğe bağlı: kontrol paneli bu sunucuda gizli bir yolda (paylaşımlı barındırma, ayrı port yok). Varsayılan KAPALI.
// .env: PROPOS_CONTROL_PATH=<en az 24 karakter rastgele> · PROPOS_CONTROL_IPS=1.2.3.4,5.6.7.8 (boşsa IP kısıtı yok).
$controlPrefix = controlMountPrefix();
require_once __DIR__ . '/diagnose.php';
\ProPos\diagnoseIfRequested($pathOnly, $controlPrefix); // yalnızca data/TESHIS.txt varsa çalışır
if ($controlPrefix !== '' && ($pathOnly === $controlPrefix || strpos($pathOnly, $controlPrefix . '/') === 0)) {
    if (!controlIpAllowed()) {
        http_response_code(404);
        exit;
    }
    if ($pathOnly === $controlPrefix) {
        header('Location: ' . $controlPrefix . '/', true, 302);
        exit;
    }
    $_SERVER['REQUEST_URI'] = substr((string)($_SERVER['REQUEST_URI'] ?? '/'), strlen($controlPrefix));
    require __DIR__ . '/control.php';
    exit;
}

if (strpos($pathOnly, '/api/') === 0) {
    (new ApiController())->handle($method, $pathOnly);
    exit;
}
serveStatic(PROPOS_DIST_DIR, $pathOnly);
