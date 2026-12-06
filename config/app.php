<?php

return [
    'name' => env('APP_NAME', 'AIRMS AquaServ'),
    'env' => env('APP_ENV', 'local'),
    'debug' => (bool) env('APP_DEBUG', true),
    'url' => env('APP_URL', 'http://127.0.0.1:8000'),
    'timezone' => env('APP_TIMEZONE', 'Asia/Manila'),
    'locale' => 'en',
    'fallback_locale' => 'en',
    'key' => env('APP_KEY'),
    'cipher' => 'AES-256-CBC',
    'unit_price' => 35.00,
    'python_bin' => env('AIRMS_PYTHON_BIN', 'python'),
];
