<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function store(Request $request)
    {
        $table = 'employees';

        // Get actual columns from the employees table
        $columns = Schema::getColumnListing($table);

        // Build validation rules depending on the employees schema
        $rules = [
            'first_name' => 'required|string|max:255',
            'last_name'  => 'required|string|max:255',
            'dob'        => 'required|date',
            'place_of_birth' => 'required|string|max:255',
            'contact'    => 'required|string|max:20',
            'designation_id' => 'nullable|exists:designations,id',
            'email'      => ['required','email', Rule::unique($table, 'email')],
            'password'   => 'required|confirmed|min:8',
        ];

        $validated = $request->validate($rules);

        // Prepare insert data (only include fields that exist in the table)
        $insert = [
            'first_name' => $validated['first_name'],
            'last_name'  => $validated['last_name'],
            'dob'        => $validated['dob'],
            'place_of_birth' => $validated['place_of_birth'],
            'contact'    => $validated['contact'],
            'designation_id' => $validated['designation_id'] ?? null,
            'email'      => $validated['email'],
            'password'   => Hash::make($validated['password']),
            'created_at' => now(),
            'updated_at' => now(),
        ];

        // Only keep keys that are actual columns on the table
        $insert = array_intersect_key($insert, array_flip($columns));

        DB::table($table)->insert($insert);

        return redirect()->route('login')->with('success', 'Account created successfully! Please log in.');
    }
}