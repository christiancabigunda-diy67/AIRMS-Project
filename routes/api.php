<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\GcashWebhookController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PublicOrderController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\StaffAccountController;
use App\Http\Controllers\TransactionController;
use Illuminate\Support\Facades\Route;

// Public Customer Endpoints (No account required)
Route::prefix('public')->group(function () {
    Route::get('/prices', [PublicOrderController::class, 'prices']);
    Route::post('/orders', [PublicOrderController::class, 'store']);
    Route::get('/orders/{trackingId}', [PublicOrderController::class, 'show']);
    Route::post('/orders/recover', [PublicOrderController::class, 'recover']);
});

// GCash Payment Confirmation Webhook
Route::post('/webhooks/gcash', [GcashWebhookController::class, 'confirm']);

// Staff Authentication
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Employee, Rider & Owner: Orders
    Route::middleware('role:owner,employee,rider')->group(function () {
        Route::get('/orders', [OrderController::class, 'index']);
        Route::patch('/orders/{orderId}/status', [OrderController::class, 'updateStatus']);
    });

    // Employee & Owner: Assign Rider, SMS Resend, Transactions, Inventory Adjustments
    Route::middleware('role:owner,employee')->group(function () {
        Route::get('/riders', [StaffAccountController::class, 'riders']);
        Route::patch('/orders/{orderId}/assign-rider', [OrderController::class, 'assignRider']);
        Route::post('/sms/{smsId}/resend', [OrderController::class, 'resendSms']);
        Route::get('/transactions', [TransactionController::class, 'index']);
        Route::get('/inventory', [InventoryController::class, 'index']);
        Route::patch('/inventory/{itemId}/adjust', [InventoryController::class, 'adjust']);
    });

    // Owner Only: Thresholds, Sales Reports, CSV Export, Demand Forecasting, Staff Accounts
    Route::middleware('role:owner')->group(function () {
        Route::patch('/inventory/{itemId}/threshold', [InventoryController::class, 'updateThreshold']);
        Route::get('/reports/sales', [ReportController::class, 'sales']);
        Route::get('/reports/export', [ReportController::class, 'exportCsv']);
        Route::get('/reports/forecast', [ReportController::class, 'forecast']);
        Route::post('/reports/forecast/run', [ReportController::class, 'runForecast']);

        Route::get('/staff', [StaffAccountController::class, 'index']);
        Route::post('/staff', [StaffAccountController::class, 'store']);
        Route::patch('/staff/{userId}', [StaffAccountController::class, 'update']);
        Route::delete('/staff/{userId}', [StaffAccountController::class, 'destroy']);
    });
});
