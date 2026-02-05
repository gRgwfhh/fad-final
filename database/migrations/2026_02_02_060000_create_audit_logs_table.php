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
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->string('role'); // 'admin', 'head', or 'employee'
            $table->string('user_name'); // full name of the user
            $table->string('email')->nullable(); // email of the user
            $table->string('action'); // e.g., 'Login', 'Logout', 'Created Account', 'Reset Password'
            $table->text('details')->nullable(); // Additional details about the action
            $table->timestamp('created_at')->useCurrent();
            $table->timestamp('updated_at')->nullable();

            $table->index('created_at');
            $table->index('role');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
