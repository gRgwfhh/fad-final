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
        Schema::table('heads', function (Blueprint $table) {
            $table->boolean('is_online')->default(false)->after('profile_image');
            $table->timestamp('last_activity')->nullable()->after('is_online');
        });

        Schema::table('employees', function (Blueprint $table) {
            $table->boolean('is_online')->default(false)->after('profile_image');
            $table->timestamp('last_activity')->nullable()->after('is_online');
        });

        Schema::table('admins', function (Blueprint $table) {
            $table->boolean('is_online')->default(false)->after('lastname');
            $table->timestamp('last_activity')->nullable()->after('is_online');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('heads', function (Blueprint $table) {
            $table->dropColumn(['is_online', 'last_activity']);
        });

        Schema::table('employees', function (Blueprint $table) {
            $table->dropColumn(['is_online', 'last_activity']);
        });

        Schema::table('admins', function (Blueprint $table) {
            $table->dropColumn(['is_online', 'last_activity']);
        });
    }
};
