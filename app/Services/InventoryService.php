<?php

namespace App\Services;

use App\Models\InventoryItem;
use App\Models\Order;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class InventoryService
{
    public function deductForCompletedOrder(Order $order): void
    {
        if ($order->inventory_deducted) {
            return;
        }

        DB::transaction(function () use ($order) {
            $filled = InventoryItem::where('item_type', $order->container_size)
                ->where('stock_state', 'filled')
                ->lockForUpdate()
                ->firstOrFail();

            $empty = InventoryItem::where('item_type', $order->container_size)
                ->where('stock_state', 'empty')
                ->lockForUpdate()
                ->firstOrFail();

            if ($filled->quantity_on_hand < $order->quantity) {
                throw new RuntimeException('Not enough filled containers in stock.');
            }

            $filled->quantity_on_hand -= $order->quantity;
            $filled->save();

            $empty->quantity_on_hand += $order->quantity;
            $empty->save();

            StockMovement::create([
                'item_id' => $filled->item_id,
                'order_id' => $order->order_id,
                'quantity_change' => -$order->quantity,
                'reason' => "Order {$order->tracking_id} completed",
            ]);

            StockMovement::create([
                'item_id' => $empty->item_id,
                'order_id' => $order->order_id,
                'quantity_change' => $order->quantity,
                'reason' => "Empty returned for {$order->tracking_id}",
            ]);

            $order->inventory_deducted = true;
            $order->save();
        });
    }

    public function adjustStock(InventoryItem $item, int $delta, string $reason): InventoryItem
    {
        return DB::transaction(function () use ($item, $delta, $reason) {
            $locked = InventoryItem::where('item_id', $item->item_id)->lockForUpdate()->firstOrFail();
            $next = $locked->quantity_on_hand + $delta;

            if ($next < 0) {
                throw new RuntimeException('Stock cannot go below zero.');
            }

            $locked->quantity_on_hand = $next;
            $locked->save();

            StockMovement::create([
                'item_id' => $locked->item_id,
                'order_id' => null,
                'quantity_change' => $delta,
                'reason' => $reason,
            ]);

            return $locked->fresh();
        });
    }
}
