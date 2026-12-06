<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $scope = $request->query('scope', 'today');
        $date = $request->query('date', today()->toDateString());
        $search = trim((string) $request->query('search', ''));

        $query = Order::with(['transaction.processor:user_id,full_name', 'rider:user_id,full_name'])
            ->orderByDesc('created_at');

        if ($scope === 'today') {
            $query->whereDate('created_at', today());
        } elseif ($scope === 'archive') {
            $query->whereDate('created_at', '<', today());
        } else {
            $query->whereDate('created_at', $date);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('tracking_id', 'like', "%{$search}%")
                    ->orWhere('customer_name', 'like', "%{$search}%");
            });
        }

        return response()->json($query->get());
    }
}
