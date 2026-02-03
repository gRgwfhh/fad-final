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
        Schema::table('employees', function (Blueprint $table) {
            $table->string('middle_name')->nullable()->after('first_name');
            $table->string('place_of_birth')->nullable()->after('dob');
            $table->string('e_signature')->nullable()->after('profile_image'); // Path to e-signature image
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->dropColumn(['middle_name', 'place_of_birth', 'e_signature']);
        });
    }
};
