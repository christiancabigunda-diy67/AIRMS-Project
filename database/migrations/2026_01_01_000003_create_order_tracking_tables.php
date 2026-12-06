<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('order_status_history', function (Blueprint $table) {
            $table->id('history_id');
            $table->unsignedBigInteger('order_id');
            $table->enum('status', [
                'pending',
                'preparing',
                'ready_for_pickup',
                'out_for_delivery',
                'completed',
                'cancelled',
            ]);
            $table->unsignedBigInteger('changed_by')->nullable();
            $table->timestamp('changed_at')->useCurrent();

            $table->foreign('order_id')->references('order_id')->on('orders')->cascadeOnDelete();
            $table->foreign('changed_by')->references('user_id')->on('user_accounts')->nullOnDelete();
        });

        Schema::create('sms_logs', function (Blueprint $table) {
            $table->id('sms_id');
            $table->unsignedBigInteger('order_id');
            $table->string('contact_number', 20);
            $table->enum('trigger_status', ['pending', 'ready_for_pickup', 'out_for_delivery', 'recovery']);
            $table->text('message');
            $table->enum('delivery_status', ['queued', 'sent', 'failed'])->default('queued');
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->string('error_message', 255)->nullable();
            $table->timestamp('sent_at')->nullable();

            $table->foreign('order_id')->references('order_id')->on('orders')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_logs');
        Schema::dropIfExists('order_status_history');
    }
};
