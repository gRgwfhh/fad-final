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
        Schema::create('budget_requests', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->index();
            $table->string('pcv_no')->unique();
            $table->date('pcv_date');
            $table->string('entity_name');
            $table->string('fund_cluster');
            $table->string('payee_office');
            $table->text('address');
            $table->string('responsibility_center_code');
            $table->json('particulars')->nullable();
            $table->json('amounts')->nullable();
            $table->string('requested_by_name');
            $table->string('requested_by_position');
            $table->string('approved_by_name');
            $table->string('approved_by_position');
            $table->string('paid_by_name');
            $table->string('paid_by_position');
            $table->string('cash_received_by');
            $table->string('payee_name');
            $table->date('payee_date');
            $table->string('total_amount_granted');
            $table->string('or_invoice_no');
            $table->string('amount_refunded');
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
        Schema::dropIfExists('budget_requests');
    }
};
