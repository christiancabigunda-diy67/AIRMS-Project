<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SmsLog extends Model
{
    protected $table = 'sms_logs';
    protected $primaryKey = 'sms_id';
    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'contact_number',
        'trigger_status',
        'message',
        'delivery_status',
        'attempts',
        'error_message',
        'sent_at',
    ];

    protected $casts = [
        'attempts' => 'integer',
        'sent_at' => 'datetime',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id', 'order_id');
    }
}
