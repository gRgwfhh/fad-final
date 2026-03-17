<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Heads contact is currently int(20), but profile editing treats it as free-form text.
        DB::statement("ALTER TABLE heads MODIFY contact VARCHAR(255) NOT NULL DEFAULT ''");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE heads MODIFY contact INT(20) NOT NULL");
    }
};
