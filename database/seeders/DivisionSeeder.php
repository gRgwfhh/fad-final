<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Division;

class DivisionSeeder extends Seeder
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
                'description' => 'Handles witness protection programs and safety protocols',
                'is_active' => true
            ],
            [
                'name' => 'Finance and Administrative Division',
                'code' => 'FAD',
                'description' => 'Manages financial operations and administrative functions',
                'is_active' => true
            ],
            [
                'name' => 'Human Resources Management Office',
                'code' => 'HRMO',
                'description' => 'Oversees human resources, recruitment, and employee relations',
                'is_active' => true
            ],
            [
                'name' => 'Records Management Office',
                'code' => 'RMO',
                'description' => 'Maintains and manages organizational records and archives',
                'is_active' => true
            ],
            [
                'name' => 'Budget Office',
                'code' => 'BO',
                'description' => 'Handles budget planning, allocation, and monitoring',
                'is_active' => true
            ],
            [
                'name' => 'Accounting Office',
                'code' => 'AO',
                'description' => 'Manages accounting and financial reporting',
                'is_active' => true
            ],
            [
                'name' => 'Procurement Office',
                'code' => 'PO',
                'description' => 'Handles procurement and supply chain management',
                'is_active' => true
            ],
        ];

        foreach ($offices as $office) {
            Division::firstOrCreate(
                ['name' => $office['name']],
                $office
            );
        }
    }
}
