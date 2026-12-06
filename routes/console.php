<?php

use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Services\ForecastService;
use Illuminate\Support\Facades\Schedule;

// Daily Python demand forecast job
Schedule::call(function (ForecastService $forecast) {
    $forecast->generate(7);
})->dailyAt('00:05');

// Auto-cancel stale pending orders older than 24 hours
Schedule::call(function () {
    $stale = Order::where('status', 'pending')
        ->where('created_at', '<', now()->subHours(24))
        ->get();

    foreach ($stale as $order) {
        $order->status = 'cancelled';
        $order->save();

        OrderStatusHistory::create([
            'order_id' => $order->order_id,
            'status' => 'cancelled',
            'changed_by' => null,
        ]);
    }
})->hourly();
