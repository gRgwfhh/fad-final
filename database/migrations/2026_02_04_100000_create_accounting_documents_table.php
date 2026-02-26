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
        Schema::create('accounting_documents', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->index();
            $table->string('document_type'); // coaf or cnpca
            
            // Certificate of Availability of Funds (COAF) fields
            $table->date('coaf_date')->nullable();
            $table->text('coaf_procurement_description')->nullable();
            $table->string('coaf_total_amount')->nullable();
            $table->string('coaf_issued_date')->nullable();
            $table->string('coaf_signatory_name')->nullable();
            $table->string('coaf_signatory_position')->nullable();
            
            // Certification of No Pending Cash Advance (CNPCA) fields
            $table->string('cnpca_employee_name')->nullable();
            $table->string('cnpca_employee_position')->nullable();
            $table->string('cnpca_issued_date')->nullable();
            $table->string('cnpca_signatory_name')->nullable();
            $table->string('cnpca_signatory_position')->nullable();
            $table->string('cnpca_issued_place')->nullable();
            
            // Status and approval fields
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending'); // submitted, approved, rejected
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
        Schema::dropIfExists('accounting_documents');
    }
};
