<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InventoryItem extends Model
{
    protected $table = 'inventory_items';
    protected $primaryKey = 'item_id';
    public $timestamps = false;

    protected $fillable = [
        'item_type',
        'stock_state',
        'quantity_on_hand',
        'low_stock_threshold',
        'updated_at',
    ];

    protected $casts = [
        'quantity_on_hand' => 'integer',
        'low_stock_threshold' => 'integer',
        'updated_at' => 'datetime',
    ];

    public function movements()
    {
        return $this->hasMany(StockMovement::class, 'item_id', 'item_id')->orderByDesc('movement_id');
    }
}
