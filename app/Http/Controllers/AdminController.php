<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use App\Helpers\AuditLogger;

class AdminController extends Controller
{
    public function create()
    {
        return Inertia::render('Admin/CreateAdmin');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'firstname' => 'required|string|max:255',
            'lastname' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('admins', 'email')],
            'password' => 'required|string|min:8|confirmed',
        ]);

        DB::table('admins')->insert([
            'firstname' => $validated['firstname'],
            'lastname' => $validated['lastname'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return redirect()->back()->with('success', 'Admin account created successfully.');
    }

    public function showResetPassword()
    {
        return Inertia::render('Admin/ResetPassword');
    }

    public function resetPassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'new_password' => ['required', 'string', 'min:8'],
            'confirm_password' => ['required', 'string', 'same:new_password'],
        ]);

        $updated = DB::table('admins')
            ->where('email', $data['email'])
            ->update(['password' => Hash::make($data['new_password'])]);

        if ($updated) {
            return response()->json(['message' => 'Admin password updated successfully!', 'type' => 'green']);
        }

        return response()->json(['errors' => ['email' => ['Email not found in our records.']]], 422);
    }

    public function showChangePassword()
    {
        return Inertia::render('Admin/ChangePassword');
    }

    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'min:8'],
            'confirm_password' => ['required', 'string', 'same:new_password'],
        ]);

        $admin = DB::table('admins')->where('email', $data['email'])->first();

        if (! $admin) {
            return response()->json(['errors' => ['email' => ['Email not found in our records.']]], 422);
        }

        if (! Hash::check($data['current_password'], $admin->password)) {
            return response()->json(['errors' => ['current_password' => ['Current password is incorrect.']]], 422);
        }

        DB::table('admins')
            ->where('email', $data['email'])
            ->update(['password' => Hash::make($data['new_password'])]);

        // Log the password change
        $fullName = "{$admin->firstname} {$admin->lastname}";
        AuditLogger::log('admin', $fullName, 'Change Password', $admin->email);

        return response()->json(['message' => 'Admin password changed successfully!', 'type' => 'green']);
    }
}
