<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DemandForecast extends Model
{
    protected $table = 'demand_forecasts';
    protected $primaryKey = 'forecast_id';
    public $timestamps = false;

    protected $fillable = [
        'forecast_date',
        'container_size',
        'predicted_quantity',
        'model_used',
        'generated_at',
    ];

    protected $casts = [
        'forecast_date' => 'date:Y-m-d',
        'predicted_quantity' => 'integer',
        'generated_at' => 'datetime',
    ];
}
