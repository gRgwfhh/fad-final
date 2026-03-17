<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('heads', function (Blueprint $table) {
            if (!Schema::hasColumn('heads', 'place_of_birth')) {
                $table->string('place_of_birth')->nullable()->after('dob');
            }
        });
    }

    public function down(): void
    {
        Schema::table('heads', function (Blueprint $table) {
            if (Schema::hasColumn('heads', 'place_of_birth')) {
                $table->dropColumn('place_of_birth');
            }
        });
    }
};
