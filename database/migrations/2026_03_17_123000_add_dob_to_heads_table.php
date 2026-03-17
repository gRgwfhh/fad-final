<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('heads', function (Blueprint $table) {
            if (!Schema::hasColumn('heads', 'dob')) {
                $table->date('dob')->nullable()->after('suffix');
            }
        });
    }

    public function down(): void
    {
        Schema::table('heads', function (Blueprint $table) {
            if (Schema::hasColumn('heads', 'dob')) {
                $table->dropColumn('dob');
            }
        });
    }
};
