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
        // Changed 'Table' to 'Blueprint' so the migration runs successfully
        Schema::create('admins', function (Blueprint $table) {
            $table->id(); // Primary Key
            $table->string('firstname'); // Admin First Name
            $table->string('lastname'); // Admin Last Name
            $table->string('email')->unique(); // Unique Email Address
            $table->string('password'); // Hashed Password
            $table->timestamps(); // Adds created_at and updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admins');
    }
};