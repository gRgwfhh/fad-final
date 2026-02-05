<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RequestsSeeder extends Seeder
{
    public function run(): void
    {
        // Get employee ID (assuming we have one from TestAccountSeeder)
        $employee = DB::table('employees')->first();
        
        if (!$employee) {
            return; // Skip if no employees exist
        }

        $employeeId = $employee->id;

        // Create pending requests
        DB::table('requests')->insert([
            [
                'employee_id' => $employeeId,
                'title' => 'Leave Request - Annual Leave',
                'form_type' => 'Leave Application',
                'description' => 'Requesting annual leave for vacation',
                'status' => 'pending',
                'submitted_at' => now()->subHours(3),
                'completed_at' => null,
                'admin_notes' => null,
                'created_at' => now()->subHours(3),
                'updated_at' => now()->subHours(3),
            ],
            [
                'employee_id' => $employeeId,
                'title' => 'Travel Allowance Reimbursement',
                'form_type' => 'Expense Claim',
                'description' => 'Requesting reimbursement for business travel',
                'status' => 'pending',
                'submitted_at' => now()->subHours(6),
                'completed_at' => null,
                'admin_notes' => null,
                'created_at' => now()->subHours(6),
                'updated_at' => now()->subHours(6),
            ],
            [
                'employee_id' => $employeeId,
                'title' => 'Equipment Request - Laptop',
                'form_type' => 'Equipment Request',
                'description' => 'Requesting new laptop for work',
                'status' => 'pending',
                'submitted_at' => now()->subMinutes(45),
                'completed_at' => null,
                'admin_notes' => null,
                'created_at' => now()->subMinutes(45),
                'updated_at' => now()->subMinutes(45),
            ],
        ]);

        // Create approved/completed requests
        DB::table('requests')->insert([
            [
                'employee_id' => $employeeId,
                'title' => 'Sick Leave Request',
                'form_type' => 'Leave Application',
                'description' => 'Requested sick leave',
                'status' => 'approved',
                'submitted_at' => now()->subDays(5),
                'completed_at' => now()->subDays(4),
                'admin_notes' => 'Approved by admin',
                'created_at' => now()->subDays(5),
                'updated_at' => now()->subDays(4),
            ],
            [
                'employee_id' => $employeeId,
                'title' => 'Training Course Application',
                'form_type' => 'Training Request',
                'description' => 'Requesting enrollment in professional training',
                'status' => 'completed',
                'submitted_at' => now()->subDays(10),
                'completed_at' => now()->subDays(8),
                'admin_notes' => 'Training approved and scheduled',
                'created_at' => now()->subDays(10),
                'updated_at' => now()->subDays(8),
            ],
            [
                'employee_id' => $employeeId,
                'title' => 'Document Verification Request',
                'form_type' => 'Document Request',
                'description' => 'Requesting certified documents',
                'status' => 'approved',
                'submitted_at' => now()->subDays(3),
                'completed_at' => now()->subDays(2),
                'admin_notes' => 'Documents prepared and ready for pickup',
                'created_at' => now()->subDays(3),
                'updated_at' => now()->subDays(2),
            ],
        ]);

        // Create rejected/archived requests
        DB::table('requests')->insert([
            [
                'employee_id' => $employeeId,
                'title' => 'Special Equipment Request - Expensive Monitor',
                'form_type' => 'Equipment Request',
                'description' => 'Requesting expensive equipment outside budget',
                'status' => 'rejected',
                'submitted_at' => now()->subDays(7),
                'completed_at' => now()->subDays(6),
                'admin_notes' => 'Rejected due to budget constraints',
                'created_at' => now()->subDays(7),
                'updated_at' => now()->subDays(6),
            ],
        ]);
    }
}
