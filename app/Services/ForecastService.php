<?php

namespace App\Services;

use App\Models\DemandForecast;
use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Process\Process;

class ForecastService
{
    public function generate(int $horizonDays = 7): array
    {
        $history = Order::query()
            ->where('status', 'completed')
            ->where('updated_at', '>=', now()->subDays(90))
            ->selectRaw('DATE(updated_at) as day, container_size, SUM(quantity) as gallons')
            ->groupBy('day', 'container_size')
            ->orderBy('day')
            ->get()
            ->toArray();

        $predictions = $this->runPython($history, $horizonDays)
            ?? $this->fallbackMovingAverage($history, $horizonDays);

        foreach ($predictions as $row) {
            DemandForecast::updateOrCreate(
                [
                    'forecast_date' => $row['forecast_date'],
                    'container_size' => $row['container_size'],
                ],
                [
                    'predicted_quantity' => $row['predicted_quantity'],
                    'model_used' => $row['model_used'],
                    'generated_at' => now(),
                ]
            );
        }

        return DemandForecast::where('forecast_date', '>=', today()->toDateString())
            ->orderBy('forecast_date')
            ->get()
            ->toArray();
    }

    private function runPython(array $history, int $horizonDays): ?array
    {
        $script = base_path('python/forecast.py');
        if (! file_exists($script)) {
            return null;
        }

        $process = new Process([config('app.python_bin', 'python'), $script, (string) $horizonDays]);
        $process->setInput(json_encode($history));
        $process->setTimeout(15);
        $process->run();

        if (! $process->isSuccessful()) {
            return null;
        }

        $decoded = json_decode($process->getOutput(), true);
        return is_array($decoded) ? $decoded : null;
    }

    private function fallbackMovingAverage(array $history, int $horizonDays): array
    {
        $sizes = ['Round gallon', 'Slim gallon'];
        $results = [];

        foreach ($sizes as $size) {
            $rows = array_values(array_filter($history, fn ($r) => $r['container_size'] === $size));
            $recent = array_slice($rows, -7);
            $avg = count($recent) > 0
                ? (int) round(array_sum(array_column($recent, 'gallons')) / count($recent))
                : 0;

            for ($i = 1; $i <= $horizonDays; $i++) {
                $results[] = [
                    'forecast_date' => Carbon::today()->addDays($i)->toDateString(),
                    'container_size' => $size,
                    'predicted_quantity' => max(0, $avg),
                    'model_used' => 'php_7day_moving_avg',
                ];
            }
        }

        return $results;
    }
}
