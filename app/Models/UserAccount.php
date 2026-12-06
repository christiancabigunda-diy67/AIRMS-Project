<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class UserAccount extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'user_accounts';
    protected $primaryKey = 'user_id';

    protected $fillable = [
        'username',
        'password_hash',
        'role',
        'full_name',
        'contact_number',
        'active',
    ];

    protected $hidden = ['password_hash'];

    protected $casts = [
        'active' => 'boolean',
    ];

    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }

    public function assignedOrders()
    {
        return $this->hasMany(Order::class, 'assigned_rider_id', 'user_id');
    }

    public function processedTransactions()
    {
        return $this->hasMany(Transaction::class, 'processed_by', 'user_id');
    }

    public function statusChanges()
    {
        return $this->hasMany(OrderStatusHistory::class, 'changed_by', 'user_id');
    }
}
