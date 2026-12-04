<?php
declare(strict_types=1);

namespace ProPos;

/**
 * Sunucu teşhisi (SSH olmayan barındırma için). FTP ile data/TESHIS.txt yüklenince sonraki istekler
 * data/TESHIS-SONUC.txt dosyasına birer satır yazar; 10 satırdan sonra tetik dosyası silinir.
 * Sır YAZMAZ: yalnızca var/yok, uzunluk, dosya tarihleri; gizli yol "<YOL>" ile maskelenir.
 */
function diagnoseIfRequested(string $pathOnly, string $controlPrefix): void
{
    $trigger = PROPOS_DATA_DIR . DIRECTORY_SEPARATOR . 'TESHIS.txt';
    if (!is_file($trigger)) {
        return;
    }
    $out = PROPOS_DATA_DIR . DIRECTORY_SEPARATOR . 'TESHIS-SONUC.txt';
    $raw = env('PROPOS_CONTROL_PATH');
    $secret = is_string($raw) ? trim($raw, "/ \t\r\n") : '';
    $mask = static fn(string $s): string => $secret !== '' ? str_replace($secret, '<YOL>', $s) : $s;
    $root = PROPOS_ROOT_DIR . DIRECTORY_SEPARATOR;
    $ftime = static function (string $rel) use ($root): string {
        $f = $root . $rel;
        return is_file($f) ? date('Y-m-d H:i:s', (int)filemtime($f)) . ' ' . filesize($f) . 'B' : 'YOK';
    };
    $has = static function (string $rel, string $needle) use ($root): string {
        $f = $root . $rel;
        return is_file($f) && strpos((string)file_get_contents($f), $needle) !== false ? 'evet' : 'HAYIR';
    };
    $envFile = $root . '.env';
    $g = getenv('PROPOS_CONTROL_PATH');
    $info = [
        'zaman' => date('c'),
        'php' => PHP_VERSION . ' ' . PHP_SAPI,
        'REQUEST_URI' => $mask((string)($_SERVER['REQUEST_URI'] ?? '')),
        'yol' => $mask($pathOnly),
        'SCRIPT_NAME' => $mask((string)($_SERVER['SCRIPT_NAME'] ?? '')),
        'REDIRECT_URL' => $mask((string)($_SERVER['REDIRECT_URL'] ?? '')),
        'env(PATH)' => is_string($raw) ? 'metin ' . strlen($raw) . ' kr' : 'YOK',
        'getenv(PATH)' => $g === false ? 'false' : 'metin ' . strlen((string)$g) . ' kr',
        'gecerli' => $secret !== '' && preg_match('/^[A-Za-z0-9_-]{24,128}$/', $secret) ? 'evet' : 'HAYIR',
        'onek_aktif' => $controlPrefix !== '' ? 'evet' : 'HAYIR',
        'yol_onekle_basliyor' => $controlPrefix !== '' && strpos($pathOnly, $controlPrefix) === 0 ? 'evet' : 'HAYIR',
        'ip_izinli' => controlIpAllowed() ? 'evet' : 'HAYIR',
        '.env' => is_file($envFile) ? (is_readable($envFile) ? 'okunur ' . filesize($envFile) . 'B' : 'OKUNAMIYOR') : 'YOK',
        'supabase_url' => is_string(env('SUPABASE_URL')) && env('SUPABASE_URL') !== '' ? 'var' : 'yok',
        'router.php' => $ftime('backend/router.php') . ' panel-kodu:' . $has('backend/router.php', 'controlMountPrefix'),
        'config.php' => $ftime('backend/config.php') . ' env():' . $has('backend/config.php', "env('PROPOS_CONTROL_PATH')"),
        'env.php' => $ftime('backend/env.php') . ' depo:' . $has('backend/env.php', 'dotEnvStore'),
        'dist-admin' => $ftime('dist-admin/index.html'),
        'opcache' => function_exists('opcache_get_status') && @opcache_get_status(false) ? 'acik validate=' . ini_get('opcache.validate_timestamps') . ' freq=' . ini_get('opcache.revalidate_freq') : 'kapali',
    ];
    $line = [];
    foreach ($info as $k => $v) {
        $line[] = $k . '=' . str_replace(["\r", "\n", "\t"], ' ', (string)$v);
    }
    @file_put_contents($out, implode("\t", $line) . "\n", FILE_APPEND | LOCK_EX);
    $n = count((array)@file($out));
    if ($n >= 10) {
        @unlink($trigger);
    }
}
