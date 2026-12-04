<?php
declare(strict_types=1);

namespace ProPos;

/**
 * Kök dizindeki .env dosyasını okur (KEY=VALUE, # yorum, tırnaklı değer). Var olan ortam değişkenini EZMEZ
 * (sunucu/test ortamı önceliklidir). Değerler asla günlüğe/çıktıya yazılmaz.
 */
function loadDotEnv(string $file): void
{
    if (!is_file($file) || !is_readable($file)) {
        return;
    }
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) {
            continue;
        }
        [$k, $v] = explode('=', $line, 2);
        $k = trim($k);
        $v = trim($v);
        if (!preg_match('/^[A-Z][A-Z0-9_]*$/', $k) || env($k) !== false) {
            continue;
        }
        if (strlen($v) >= 2 && ($v[0] === '"' || $v[0] === "'") && substr($v, -1) === $v[0]) {
            $v = substr($v, 1, -1);
        }
        dotEnvStore([$k => $v]);
        $_ENV[$k] = $v;
        // Bazı paylaşımlı barındırmalar (InfinityFree) putenv'i kapatır: değer yine dotEnvStore'dan okunur.
        if (function_exists('putenv')) {
            @putenv("$k=$v");
        }
    }
}

/** .env'den okunan değerler (süreç içi). putenv kapalı ortamda tek kaynak budur. */
function dotEnvStore(?array $add = null): array
{
    static $store = [];
    if ($add !== null) {
        $store = $add + $store;
    }
    return $store;
}

/**
 * Ortam değişkeni: önce gerçek ortam (sunucu/test), yoksa .env. getenv() yerine HER YERDE bu kullanılır.
 * @return string|false
 */
function env(string $key)
{
    $v = getenv($key);
    if ($v !== false) {
        return $v;
    }
    $store = dotEnvStore();
    return array_key_exists($key, $store) ? (string)$store[$key] : false;
}
