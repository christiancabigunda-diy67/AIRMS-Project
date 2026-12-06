<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id('order_id');
            $table->string('tracking_id', 12)->unique();
            $table->string('customer_name', 80);
            $table->string('customer_contact_number', 20)->index();
            $table->string('customer_address', 180)->nullable();
            $table->enum('container_size', ['Round gallon', 'Slim gallon']);
            $table->unsignedInteger('quantity');
            $table->enum('fulfillment_type', ['pickup', 'delivery']);
            $table->enum('payment_method', ['cash', 'gcash']);
            $table->enum('payment_status', ['unpaid', 'paid'])->default('unpaid');
            $table->string('gcash_reference', 64)->nullable();
            $table->decimal('total_price', 10, 2);
            $table->enum('status', [
                'pending',
                'preparing',
                'ready_for_pickup',
                'out_for_delivery',
                'completed',
                'cancelled',
            ])->default('pending')->index();
            $table->unsignedBigInteger('assigned_rider_id')->nullable();
            $table->string('delivery_proof_image_url', 255)->nullable();
            $table->boolean('inventory_deducted')->default(false);
            $table->timestamps();

            $table->foreign('assigned_rider_id')
                ->references('user_id')
                ->on('user_accounts')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
