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
        Schema::table('procurement_requests', function (Blueprint $table) {
            // Add new columns to match requests table structure
            $table->unsignedBigInteger('assigned_to')->nullable()->after('employee_id');
            $table->string('assigned_role')->nullable()->after('assigned_to');
            $table->string('title')->default('Purchase Request')->after('assigned_role');
            $table->string('form_type')->default('Procurement')->after('title');
            $table->text('description')->nullable()->after('form_type');
            $table->json('form_data')->nullable()->after('description');
            $table->timestamp('submitted_at')->nullable()->after('status');
            $table->timestamp('completed_at')->nullable()->after('submitted_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('procurement_requests', function (Blueprint $table) {
            $table->dropColumn(['assigned_to', 'assigned_role', 'title', 'form_type', 'description', 'form_data', 'submitted_at', 'completed_at']);
        });
    }
};
