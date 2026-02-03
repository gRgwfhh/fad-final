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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->string('recipient_role'); // 'head', 'admin', 'employee'
            $table->unsignedBigInteger('recipient_id'); // ID of the recipient
            $table->string('type'); // 'request_submitted', 'request_approved', 'request_rejected'
            $table->string('title');
            $table->text('message');
            $table->unsignedBigInteger('related_request_id')->nullable(); // Link to requests table
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
