<?php

namespace App\Http\Controllers;

use App\Models\DemandForecast;
use App\Models\Order;
use App\Services\ForecastService;
use Carbon\Carbon;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function sales(Request $request)
    {
        $mode = $request->query('mode', 'week');
        $date = $request->query('date', today()->toDateString());
        $anchor = Carbon::parse($date);

        [$start, $end] = $this->periodRange($mode, $anchor);

        $orders = Order::where('status', 'completed')
            ->whereBetween('updated_at', [$start, $end])
            ->orderBy('updated_at')
            ->get();

        return response()->json([
            'mode' => $mode,
            'start' => $start->toIso8601String(),
            'end' => $end->toIso8601String(),
            'summary' => [
                'revenue' => (float) $orders->sum('total_price'),
                'completed_orders' => $orders->count(),
                'round_gallons' => (int) $orders->where('container_size', 'Round gallon')->sum('quantity'),
                'slim_gallons' => (int) $orders->where('container_size', 'Slim gallon')->sum('quantity'),
                'cash_orders' => $orders->where('payment_method', 'cash')->count(),
                'gcash_orders' => $orders->where('payment_method', 'gcash')->count(),
                'all_time_revenue' => (float) Order::where('status', 'completed')->sum('total_price'),
            ],
            'orders' => $orders,
        ]);
    }

    public function exportCsv(Request $request)
    {
        $mode = $request->query('mode', 'week');
        $date = $request->query('date', today()->toDateString());
        [$start, $end] = $this->periodRange($mode, Carbon::parse($date));

        $orders = Order::with('transaction.processor:user_id,full_name')
            ->where('status', 'completed')
            ->whereBetween('updated_at', [$start, $end])
            ->orderBy('updated_at')
            ->get();

        $safe = static function ($v): string {
            $s = (string) ($v ?? '');
            if (preg_match('/^[=+\-@]/', $s)) {
                $s = "'".$s;
            }
            return '"'.str_replace('"', '""', $s).'"';
        };

        $lines = [
            'Tracking number,Completed date,Customer,Fulfillment,Item,Quantity,Payment,Total (PHP),Processed by',
        ];

        foreach ($orders as $o) {
            $lines[] = implode(',', array_map($safe, [
                $o->tracking_id,
                $o->updated_at->format('Y-m-d h:i A'),
                $o->customer_name,
                $o->fulfillment_type,
                $o->container_size,
                $o->quantity,
                $o->payment_method,
                $o->total_price,
                $o->transaction?->processor?->full_name ?? '',
            ]));
        }

        $csv = "\xEF\xBB\xBF".implode("\r\n", $lines);

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => "attachment; filename=\"airms-sales-{$mode}-{$date}.csv\"",
        ]);
    }

    public function forecast()
    {
        return response()->json(
            DemandForecast::where('forecast_date', '>=', today()->toDateString())
                ->orderBy('forecast_date')
                ->get()
        );
    }

    public function runForecast(ForecastService $service)
    {
        return response()->json($service->generate(7));
    }

    private function periodRange(string $mode, Carbon $anchor): array
    {
        return match ($mode) {
            'today' => [today()->startOfDay(), today()->endOfDay()],
            'week' => [$anchor->copy()->startOfWeek(), $anchor->copy()->endOfWeek()],
            'month' => [$anchor->copy()->startOfMonth(), $anchor->copy()->endOfMonth()],
            '3' => [$anchor->copy()->subMonths(2)->startOfMonth(), $anchor->copy()->endOfMonth()],
            '6' => [$anchor->copy()->subMonths(5)->startOfMonth(), $anchor->copy()->endOfMonth()],
            'year' => [$anchor->copy()->subMonths(11)->startOfMonth(), $anchor->copy()->endOfMonth()],
            default => [$anchor->copy()->startOfWeek(), $anchor->copy()->endOfWeek()],
        };
    }
}
