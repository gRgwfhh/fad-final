<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validate the incoming data from your form
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name'  => 'required|string|max:255',
            'contact_no' => 'nullable|string|max:20',
            'email'      => 'required|email|unique:users,email',
            'password'   => 'required|confirmed|min:8',
        ]);

        // 2. Create the user in the database
        User::create([
            'first_name' => $validated['first_name'],
            'last_name'  => $validated['last_name'],
            'contact_no' => $validated['contact_no'],
            'email'      => $validated['email'],
            'password'   => Hash::make($validated['password']),
        ]);

        return redirect()->route('login')->with('success', 'Account created successfully! Please log in.');
    }
}