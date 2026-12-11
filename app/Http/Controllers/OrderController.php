<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\SmsLog;
use App\Models\Transaction;
use App\Models\UserAccount;
use App\Services\InventoryService;
use App\Services\SmsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Order::with(['rider:user_id,full_name', 'smsLogs'])
            ->whereNotIn('status', ['completed', 'cancelled'])
            ->orderByDesc('created_at');

        if ($user->role === 'rider') {
            $query->where('fulfillment_type', 'delivery')
                ->where('assigned_rider_id', $user->user_id);
        }

        return response()->json($query->get());
    }

    public function assignRider(Request $request, int $orderId)
    {
        $data = $request->validate([
            'assigned_rider_id' => ['nullable', 'exists:user_accounts,user_id'],
        ]);

        $order = Order::findOrFail($orderId);

        if ($order->fulfillment_type !== 'delivery') {
            return response()->json(['message' => 'Riders can only be assigned to delivery orders.'], 422);
        }

        if (in_array($order->status, ['completed', 'cancelled'], true)) {
            return response()->json(['message' => 'Cannot reassign rider on a finalized order.'], 422);
        }

        $riderId = $data['assigned_rider_id'] ?? null;
        if ($riderId !== null) {
            $rider = UserAccount::where('user_id', $riderId)
                ->where('role', 'rider')
                ->where('active', true)
                ->first();
            if (! $rider) {
                return response()->json(['message' => 'Selected user must be an active delivery rider.'], 422);
            }
        }

        $order->assigned_rider_id = $riderId;
        $order->save();

        return response()->json($order->load('rider:user_id,full_name'));
    }

    public function updateStatus(Request $request, int $orderId, InventoryService $inventory, SmsService $sms)
    {
        $data = $request->validate([
            'status' => ['required', 'in:preparing,ready_for_pickup,out_for_delivery,completed,cancelled'],
            'proof_photo' => ['nullable', 'image', 'max:15360'],
        ]);

        $user = $request->user();
        $order = Order::findOrFail($orderId);
        $next = $data['status'];

        if (in_array($order->status, ['completed', 'cancelled'], true)) {
            return response()->json(['message' => 'Completed or cancelled orders cannot be modified.'], 422);
        }

        if (($next === 'ready_for_pickup' && $order->fulfillment_type !== 'pickup')
            || ($next === 'out_for_delivery' && $order->fulfillment_type !== 'delivery')) {
            return response()->json(['message' => 'Status does not match the order fulfillment type.'], 422);
        }

        if ($user->role === 'rider') {
            if ($order->fulfillment_type !== 'delivery'
                || $order->assigned_rider_id !== $user->user_id
                || $order->status !== 'out_for_delivery'
                || $next !== 'completed') {
                return response()->json(['message' => 'Only the assigned rider can complete this delivery.'], 403);
            }
            if (! $request->hasFile('proof_photo') && ! $order->delivery_proof_image_url) {
                return response()->json(['message' => 'Upload a delivery proof photo before completing.'], 422);
            }
        }

        if ($user->role === 'employee' && $next === 'completed' && $order->fulfillment_type === 'delivery') {
            return response()->json(['message' => 'The assigned rider must complete delivery.'], 403);
        }

        $allowed = [
            'pending' => ['preparing', 'cancelled'],
            'preparing' => [$order->fulfillment_type === 'delivery' ? 'out_for_delivery' : 'ready_for_pickup', 'cancelled'],
            'ready_for_pickup' => ['completed'],
            'out_for_delivery' => ['completed'],
        ][$order->status] ?? [];

        if ($user->role !== 'owner' && ! in_array($next, $allowed, true)) {
            return response()->json(['message' => 'That status transition is not allowed.'], 422);
        }

        if ($next === 'out_for_delivery' && ! $order->assigned_rider_id) {
            return response()->json(['message' => 'Assign a delivery rider first.'], 422);
        }

        try {
            DB::transaction(function () use ($request, $order, $next, $user, $inventory) {
                if ($request->hasFile('proof_photo')) {
                    $path = $request->file('proof_photo')->store('proofs', 'public');
                    $order->delivery_proof_image_url = Storage::url($path);
                }

                if ($next === 'completed') {
                    $inventory->deductForCompletedOrder($order);
                    $order->payment_status = 'paid';

                    Transaction::firstOrCreate(
                        ['order_id' => $order->order_id],
                        [
                            'amount' => $order->total_price,
                            'payment_method' => $order->payment_method,
                            'processed_by' => $user->user_id,
                            'completed_at' => now(),
                        ]
                    );
                }

                $order->status = $next;
                $order->save();

                OrderStatusHistory::create([
                    'order_id' => $order->order_id,
                    'status' => $next,
                    'changed_by' => $user->user_id,
                ]);
            });
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        if (in_array($next, ['ready_for_pickup', 'out_for_delivery'], true)) {
            $sms->sendForOrder($order, $next);
        }

        return response()->json($order->fresh()->load(['rider:user_id,full_name', 'smsLogs', 'statusHistory']));
    }

    public function resendSms(int $smsId, SmsService $sms)
    {
        $log = SmsLog::findOrFail($smsId);
        return response()->json($sms->dispatch($log));
    }
}
