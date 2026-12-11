<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropForeign(['processed_by']);
            $table->unsignedBigInteger('processed_by')->nullable()->change();
            $table->foreign('processed_by')
                ->references('user_id')
                ->on('user_accounts')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropForeign(['processed_by']);
            $table->unsignedBigInteger('processed_by')->nullable(false)->change();
            $table->foreign('processed_by')
                ->references('user_id')
                ->on('user_accounts');
        });
    }
};
