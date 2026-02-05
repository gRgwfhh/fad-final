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
        Schema::create('supplies_requests', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->index();
            $table->string('ris_no')->unique();
            $table->string('entity_name');
            $table->string('division');
            $table->string('office');
            $table->string('fund_cluster');
            $table->string('responsibility_center_code');
            $table->text('purpose');
            $table->json('items')->nullable();
            $table->json('requested_by')->nullable();
            $table->json('approved_by')->nullable();
            $table->json('issued_by')->nullable();
            $table->json('received_by')->nullable();
            $table->string('status')->default('submitted'); // submitted, approved, rejected
            $table->unsignedBigInteger('approved_by_id')->nullable();
            $table->unsignedBigInteger('rejected_by_id')->nullable();
            $table->text('approval_notes')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('supplies_requests');
    }
};
