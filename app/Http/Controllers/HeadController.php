<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class HeadController extends Controller
{
    // Show the head registration form
    public function create(Request $request)
    {
        // Check if user is admin
        if ($request->session()->get('role') !== 'admin') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');
        $admin = DB::table('admins')->where('id', $id)->first();

        if (!$admin) {
            return redirect('/login');
        }

        $adminData = [
            'id' => $admin->id,
            'firstname' => $admin->firstname,
            'lastname' => $admin->lastname,
            'first_name' => $admin->firstname,
            'middle_name' => $admin->middle_name ?? $admin->middlename ?? null,
            'middlename' => $admin->middlename ?? $admin->middle_name ?? null,
            'last_name' => $admin->lastname,
            'email' => $admin->email,
        ];

        return Inertia::render('RegisterHead', [
            'admin' => $adminData,
        ]);
    }

    // Store a new head into the heads table
    public function store(Request $request)
    {
        $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'department' => 'required|string|max:100',
            'designation_id' => 'nullable|exists:designations,id',
            'contact' => 'required|string|max:20',
            'email' => ['required', 'email', Rule::unique('heads', 'email')],
            'password' => 'required|confirmed|min:8',
        ]);

        DB::table('heads')->insert([
            'first_name' => $request->input('first_name'),
            'last_name' => $request->input('last_name'),
            'department' => $request->input('department'),
            'designation_id' => $request->input('designation_id'),
            'contact' => $request->input('contact'),
            'email' => $request->input('email'),
            'password' => Hash::make($request->input('password')),
            'created_at' => now(),
        ]);

        return redirect()->route('admin.dashboard')->with('success', 'Head account created successfully!');
    }
}
