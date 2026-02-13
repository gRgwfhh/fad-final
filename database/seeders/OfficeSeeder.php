<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OfficeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $offices = [
            [
                'name' => 'Witness Protection Division',
                'code' => 'WPD',
                'description' => 'Handles witness protection and security',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Finance and Administrative Division',
                'code' => 'FAD',
                'description' => 'Manages financial and administrative operations',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Human Resource Management Office',
                'code' => 'HRMO',
                'description' => 'Oversees human resources and personnel management',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Records Management Office',
                'code' => 'RMO',
                'description' => 'Manages organizational records and documentation',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Budget Office',
                'code' => 'BO',
                'description' => 'Handles budget planning and allocation',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Accounting Office',
                'code' => 'AO',
                'description' => 'Manages accounting and financial reporting',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Procurement Office',
                'code' => 'PO',
                'description' => 'Oversees procurement and purchasing activities',
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('offices')->insert($offices);
    }
}

