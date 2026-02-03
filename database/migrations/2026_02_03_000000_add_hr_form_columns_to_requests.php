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
        Schema::table('requests', function (Blueprint $table) {
            // Add HR request form specific columns
            $table->string('department')->nullable()->after('form_type'); // HR, Records, Budget, etc
            $table->longText('form_data')->nullable()->after('description'); // JSON form data
            $table->unsignedBigInteger('assigned_to')->nullable()->after('employee_id'); // Head responsible
            $table->string('assigned_role')->nullable()->after('assigned_to'); // The role (head)
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('requests', function (Blueprint $table) {
            $table->dropColumn(['department', 'form_data', 'assigned_to', 'assigned_role']);
        });
    }
};
