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
        if (! Schema::hasColumn('requests', 'rejection_reason')) {
            Schema::table('requests', function (Blueprint $table) {
                $table->text('rejection_reason')->nullable()->after('admin_notes');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('requests', function (Blueprint $table) {
            if (Schema::hasColumn('requests', 'rejection_reason')) {
                $table->dropColumn('rejection_reason');
            }
        });
    }
};
