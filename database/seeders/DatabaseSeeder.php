<?php

namespace Database\Seeders;

use App\Models\InventoryItem;
use App\Models\UserAccount;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['username' => 'owner', 'password' => 'owner123', 'role' => 'owner', 'full_name' => 'AquaServ Owner', 'contact_number' => '09170000001'],
            ['username' => 'employee', 'password' => 'staff123', 'role' => 'employee', 'full_name' => 'Marco Dela Cruz', 'contact_number' => '09170000002'],
            ['username' => 'rider', 'password' => 'rider123', 'role' => 'rider', 'full_name' => 'Delivery Rider', 'contact_number' => '09170000003'],
        ];

        foreach ($users as $u) {
            UserAccount::updateOrCreate(
                ['username' => $u['username']],
                [
                    'password_hash' => Hash::make($u['password']),
                    'role' => $u['role'],
                    'full_name' => $u['full_name'],
                    'contact_number' => $u['contact_number'],
                    'active' => true,
                ]
            );
        }

        $stock = [
            ['item_type' => 'Round gallon', 'stock_state' => 'filled', 'quantity_on_hand' => 32, 'low_stock_threshold' => 8],
            ['item_type' => 'Round gallon', 'stock_state' => 'empty', 'quantity_on_hand' => 18, 'low_stock_threshold' => 8],
            ['item_type' => 'Slim gallon', 'stock_state' => 'filled', 'quantity_on_hand' => 24, 'low_stock_threshold' => 8],
            ['item_type' => 'Slim gallon', 'stock_state' => 'empty', 'quantity_on_hand' => 14, 'low_stock_threshold' => 8],
        ];

        foreach ($stock as $item) {
            InventoryItem::updateOrCreate(
                ['item_type' => $item['item_type'], 'stock_state' => $item['stock_state']],
                [
                    'quantity_on_hand' => $item['quantity_on_hand'],
                    'low_stock_threshold' => $item['low_stock_threshold'],
                ]
            );
        }
    }
}
