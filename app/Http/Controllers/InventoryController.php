<?php

namespace App\Http\Controllers;

use App\Models\InventoryItem;
use App\Services\InventoryService;
use Illuminate\Http\Request;
use RuntimeException;

class InventoryController extends Controller
{
    public function index()
    {
        $items = InventoryItem::orderBy('item_type')->orderBy('stock_state')->get();
        $alerts = $items->where('stock_state', 'filled')
            ->filter(fn ($i) => $i->quantity_on_hand <= $i->low_stock_threshold)
            ->values();

        return response()->json([
            'items' => $items,
            'low_stock_alerts' => $alerts,
        ]);
    }

    public function adjust(Request $request, int $itemId, InventoryService $inventory)
    {
        $data = $request->validate([
            'delta' => ['required', 'integer', 'not_in:0', 'min:-500', 'max:500'],
            'reason' => ['nullable', 'string', 'max:120'],
        ]);

        $item = InventoryItem::findOrFail($itemId);

        try {
            $updated = $inventory->adjustStock(
                $item,
                $data['delta'],
                $data['reason'] ?? 'Manual adjustment by '.$request->user()->full_name
            );
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json($updated);
    }

    public function updateThreshold(Request $request, int $itemId)
    {
        $data = $request->validate([
            'low_stock_threshold' => ['required', 'integer', 'min:0', 'max:999'],
        ]);

        $item = InventoryItem::findOrFail($itemId);
        $item->low_stock_threshold = $data['low_stock_threshold'];
        $item->save();

        return response()->json($item);
    }
}
