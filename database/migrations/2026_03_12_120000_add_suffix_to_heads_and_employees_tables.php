<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            if (!Schema::hasColumn('employees', 'suffix')) {
                $table->string('suffix', 20)->nullable()->after('last_name');
            }
        });

        Schema::table('heads', function (Blueprint $table) {
            if (!Schema::hasColumn('heads', 'suffix')) {
                $table->string('suffix', 20)->nullable()->after('last_name');
            }
        });
    }

    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            if (Schema::hasColumn('employees', 'suffix')) {
                $table->dropColumn('suffix');
            }
        });

        Schema::table('heads', function (Blueprint $table) {
            if (Schema::hasColumn('heads', 'suffix')) {
                $table->dropColumn('suffix');
            }
        });
    }
};
