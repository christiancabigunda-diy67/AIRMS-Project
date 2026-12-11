<?php

use Illuminate\Support\Facades\Route;

// Public Customer Website
Route::get('/', function () {
    return response()->file(public_path('index.html'));
});

// Restricted Staff Portal (Employee, Delivery Rider, Owner)
Route::get('/staff', function () {
    return response()->file(public_path('staff.html'));
});

Route::redirect('/login', '/staff');

// Fallback for shared hosting (e.g. InfinityFree) without `php artisan storage:link`
Route::get('/storage/{path}', function (string $path) {
    $root = realpath(storage_path('app/public'));
    $full = $root ? realpath($root.DIRECTORY_SEPARATOR.$path) : false;

    if (! $root || ! $full || ! str_starts_with($full, $root.DIRECTORY_SEPARATOR) || ! is_file($full)) {
        abort(404);
    }

    return response()->file($full);
})->where('path', '.*');
