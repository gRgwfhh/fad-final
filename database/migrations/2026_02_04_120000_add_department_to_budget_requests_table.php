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
        Schema::table('budget_requests', function (Blueprint $table) {
            if (! Schema::hasColumn('budget_requests', 'department')) {
                $table->string('department')->default('Budget')->after('fund_cluster');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('budget_requests', function (Blueprint $table) {
            if (Schema::hasColumn('budget_requests', 'department')) {
                $table->dropColumn('department');
            }
        });
    }
};
