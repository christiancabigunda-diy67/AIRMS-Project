<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id('item_id');
            $table->enum('item_type', ['Round gallon', 'Slim gallon']);
            $table->enum('stock_state', ['filled', 'empty']);
            $table->unsignedInteger('quantity_on_hand')->default(0);
            $table->unsignedInteger('low_stock_threshold')->default(8);
            $table->timestamp('updated_at')->useCurrent()->useCurrentOnUpdate();

            $table->unique(['item_type', 'stock_state']);
        });

        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id('movement_id');
            $table->unsignedBigInteger('item_id');
            $table->unsignedBigInteger('order_id')->nullable();
            $table->integer('quantity_change');
            $table->string('reason', 120);
            $table->timestamp('created_at')->useCurrent();

            $table->foreign('item_id')->references('item_id')->on('inventory_items')->cascadeOnDelete();
            $table->foreign('order_id')->references('order_id')->on('orders')->nullOnDelete();
        });

        Schema::create('demand_forecasts', function (Blueprint $table) {
            $table->id('forecast_id');
            $table->date('forecast_date');
            $table->enum('container_size', ['Round gallon', 'Slim gallon']);
            $table->unsignedInteger('predicted_quantity');
            $table->string('model_used', 60);
            $table->timestamp('generated_at')->useCurrent();

            $table->unique(['forecast_date', 'container_size']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demand_forecasts');
        Schema::dropIfExists('stock_movements');
        Schema::dropIfExists('inventory_items');
    }
};
