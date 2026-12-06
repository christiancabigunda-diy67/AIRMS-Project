<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $table = 'orders';
    protected $primaryKey = 'order_id';

    protected $fillable = [
        'tracking_id',
        'customer_name',
        'customer_contact_number',
        'customer_address',
        'container_size',
        'quantity',
        'fulfillment_type',
        'payment_method',
        'payment_status',
        'gcash_reference',
        'total_price',
        'status',
        'assigned_rider_id',
        'delivery_proof_image_url',
        'inventory_deducted',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'total_price' => 'float',
        'inventory_deducted' => 'boolean',
    ];

    public function rider()
    {
        return $this->belongsTo(UserAccount::class, 'assigned_rider_id', 'user_id');
    }

    public function statusHistory()
    {
        return $this->hasMany(OrderStatusHistory::class, 'order_id', 'order_id')->orderBy('changed_at');
    }

    public function smsLogs()
    {
        return $this->hasMany(SmsLog::class, 'order_id', 'order_id')->orderByDesc('sms_id');
    }

    public function transaction()
    {
        return $this->hasOne(Transaction::class, 'order_id', 'order_id');
    }

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class, 'order_id', 'order_id');
    }
}
