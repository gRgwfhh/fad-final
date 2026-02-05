<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TestAccountSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin account
        DB::table('admins')->insert([
            'firstname' => 'Peter',
            'lastname' => 'Corpus',
            'email' => 'admin@example.com',
            'password' => Hash::make('password123'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create head account
        DB::table('heads')->insert([
            'first_name' => 'Maria',
            'last_name' => 'Santos',
            'department' => 'Human Resources',
            'email' => 'head@example.com',
            'password' => Hash::make('password123'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create employee account
        DB::table('employees')->insert([
            'first_name' => 'Juan',
            'last_name' => 'Dela Cruz',
            'dob' => '1990-05-15',
            'contact' => '09171234567',
            'email' => 'employee@example.com',
            'password' => Hash::make('password123'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
