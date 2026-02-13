<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('supplies_requests', function (Blueprint $table) {
            $table->unsignedBigInteger('requested_by_id')->nullable()->after('requested_by');
            $table->unsignedBigInteger('issued_by_id')->nullable()->after('issued_by');
            $table->unsignedBigInteger('received_by_id')->nullable()->after('received_by');

            $table->date('requested_at')->nullable()->after('requested_by_id');
            $table->date('approved_at')->nullable()->after('approved_by_id');
            $table->date('issued_at')->nullable()->after('issued_by_id');
            $table->date('received_at')->nullable()->after('received_by_id');

            $table->foreign('requested_by_id')->references('id')->on('users')->nullOnDelete();
            $table->foreign('approved_by_id')->references('id')->on('users')->nullOnDelete();
            $table->foreign('issued_by_id')->references('id')->on('users')->nullOnDelete();
            $table->foreign('received_by_id')->references('id')->on('users')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('supplies_requests', function (Blueprint $table) {
            $table->dropForeign(['requested_by_id']);
            $table->dropForeign(['approved_by_id']);
            $table->dropForeign(['issued_by_id']);
            $table->dropForeign(['received_by_id']);

            $table->dropColumn([
                'requested_by_id',
                'issued_by_id',
                'received_by_id',
                'requested_at',
                'approved_at',
                'issued_at',
                'received_at',
            ]);
        });
    }
};
