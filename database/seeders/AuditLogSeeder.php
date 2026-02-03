<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AuditLogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        DB::table('audit_logs')->insert([
            [
                'admin_id' => 1,
                'role' => 'head',
                'user' => 'John Doe',
                'action' => 'Created Account',
                'logged_at' => $now->copy()->subDays(5),
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'admin_id' => 1,
                'role' => 'employee',
                'user' => 'Jane Smith',
                'action' => 'Created Account',
                'logged_at' => $now->copy()->subDays(4),
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'admin_id' => 1,
                'role' => 'head',
                'user' => 'Robert Johnson',
                'action' => 'Updated Profile',
                'logged_at' => $now->copy()->subDays(3),
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'admin_id' => 1,
                'role' => 'employee',
                'user' => 'Maria Garcia',
                'action' => 'Reset Password',
                'logged_at' => $now->copy()->subDays(2),
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'admin_id' => 1,
                'role' => 'head',
                'user' => 'Michael Brown',
                'action' => 'Deleted Account',
                'logged_at' => $now->copy()->subDays(1),
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'admin_id' => 1,
                'role' => 'employee',
                'user' => 'Sarah Williams',
                'action' => 'Created Account',
                'logged_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'admin_id' => 1,
                'role' => 'head',
                'user' => 'David Lee',
                'action' => 'Updated Profile',
                'logged_at' => $now->copy()->subHours(2),
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'admin_id' => 1,
                'role' => 'employee',
                'user' => 'Emma Wilson',
                'action' => 'Created Account',
                'logged_at' => $now->copy()->subHours(1),
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }
}
