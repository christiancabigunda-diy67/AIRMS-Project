<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class GcashWebhookController extends Controller
{
    public function confirm(Request $request)
    {
        $data = $request->validate([
            'tracking_id' => ['required', 'string'],
            'reference_number' => ['required', 'string', 'max:64'],
        ]);

        $order = Order::where('tracking_id', strtoupper(trim($data['tracking_id'])))->firstOrFail();

        if ($order->payment_method !== 'gcash') {
            return response()->json(['message' => 'Order is not a GCash order.'], 422);
        }

        $order->payment_status = 'paid';
        $order->gcash_reference = $data['reference_number'];
        $order->save();

        return response()->json([
            'message' => 'GCash payment confirmed.',
            'tracking_id' => $order->tracking_id,
            'payment_status' => $order->payment_status,
        ]);
    }
}
