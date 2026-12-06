<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderStatusHistory extends Model
{
    protected $table = 'order_status_history';
    protected $primaryKey = 'history_id';
    public $timestamps = false;

    protected $fillable = ['order_id', 'status', 'changed_by', 'changed_at'];

    protected $casts = ['changed_at' => 'datetime'];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }

    public function actor()
    {
        return $this->belongsTo(UserAccount::class, 'changed_by', 'user_id');
    }
}
