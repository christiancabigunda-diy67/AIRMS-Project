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
