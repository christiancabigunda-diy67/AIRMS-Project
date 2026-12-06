<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Services\SmsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicOrderController extends Controller
{
    public function prices()
    {
        return response()->json([
            'unit_price' => (float) config('app.unit_price', 35),
            'delivery_fee' => 0,
            'products' => [
                ['container_size' => 'Round gallon', 'water_type' => 'Purified', 'unit_price' => 35],
                ['container_size' => 'Slim gallon', 'water_type' => 'Purified', 'unit_price' => 35],
            ],
        ]);
    }

    public function store(Request $request, SmsService $sms)
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'max:80'],
            'customer_contact_number' => ['required', 'regex:/^09\d{9}$/'],
            'container_size' => ['required', 'in:Round gallon,Slim gallon'],
            'quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'fulfillment_type' => ['required', 'in:pickup,delivery'],
            'customer_address' => ['required_if:fulfillment_type,delivery', 'nullable', 'string', 'max:180'],
            'payment_method' => ['required', 'in:cash,gcash'],
        ]);

        // Defense safeguard: max 1 active pending order per contact number
        $hasPending = Order::where('customer_contact_number', $data['customer_contact_number'])
            ->where('status', 'pending')
            ->exists();

        if ($hasPending) {
            return response()->json([
                'message' => 'You already have a pending order for this contact number.',
            ], 422);
        }

        $unitPrice = (float) config('app.unit_price', 35);

        $order = DB::transaction(function () use ($data, $unitPrice) {
            $trackingId = $this->generateTrackingId();

            $order = Order::create([
                'tracking_id' => $trackingId,
                'customer_name' => trim($data['customer_name']),
                'customer_contact_number' => $data['customer_contact_number'],
                'customer_address' => $data['fulfillment_type'] === 'delivery' ? trim($data['customer_address']) : null,
                'container_size' => $data['container_size'],
                'quantity' => $data['quantity'],
                'fulfillment_type' => $data['fulfillment_type'],
                'payment_method' => $data['payment_method'],
                'total_price' => $data['quantity'] * $unitPrice,
                'status' => 'pending',
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->order_id,
                'status' => 'pending',
                'changed_by' => null,
            ]);

            return $order;
        });

        $sms->sendForOrder($order, 'pending');

        return response()->json($order->load('smsLogs'), 201);
    }

    public function show(string $trackingId)
    {
        $order = Order::with(['statusHistory', 'smsLogs'])
            ->where('tracking_id', strtoupper(trim($trackingId)))
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Order not found.'], 404);
        }

        return response()->json($order);
    }

    public function recover(Request $request, SmsService $sms)
    {
        $data = $request->validate([
            'customer_contact_number' => ['required', 'regex:/^09\d{9}$/'],
        ]);

        $order = Order::where('customer_contact_number', $data['customer_contact_number'])
            ->whereNotIn('status', ['completed', 'cancelled'])
            ->latest('created_at')
            ->first();

        if (! $order) {
            return response()->json(['message' => 'No active order found for that number.'], 404);
        }

        $log = $sms->sendForOrder($order, 'recovery');

        return response()->json([
            'message' => 'Tracking ID resent via SMS.',
            'sms_status' => $log->delivery_status,
        ]);
    }

    private function generateTrackingId(): string
    {
        $chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        do {
            $code = 'AQ-';
            for ($i = 0; $i < 6; $i++) {
                $code .= $chars[random_int(0, strlen($chars) - 1)];
            }
        } while (Order::where('tracking_id', $code)->exists());

        return $code;
    }
}
