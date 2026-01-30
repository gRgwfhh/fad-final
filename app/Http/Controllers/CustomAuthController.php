<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Illuminate\Validation\Rule;

class CustomAuthController extends Controller
{
    /**
     * Handle custom login that checks `heads` first then `employees`.
     */
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $email = $data['email'];
        $password = $data['password'];

        // 1) Check heads table first
        $head = DB::table('heads')->where('email', $email)->first();

        if ($head && Hash::check($password, $head->password)) {
            // Store minimal session info and return client redirect
            $request->session()->regenerate();
            $request->session()->put(['user_id' => $head->id, 'role' => 'head']);

            return response()->json(['redirect' => '/head_dashboard']);
        }

        // 2) Check employees table
        $employee = DB::table('employees')->where('email', $email)->first();

        if ($employee && Hash::check($password, $employee->password)) {
            $request->session()->regenerate();
            $request->session()->put(['user_id' => $employee->id, 'role' => 'employee']);

            return response()->json(['redirect' => '/employee_dashboard']);
        }

        // If neither matched, return validation-like error (422)
        return response()->json([
            'errors' => [
                'email' => ['Invalid email or password.'],
            ],
        ], 422);
    }

    /**
     * Logout - clear session and redirect to login
     */
    public function logout(Request $request)
    {
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['redirect' => '/']);
    }

    /**
     * Reset password similar to your plain PHP flow: try heads first then employees
     */
    public function resetPassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'new_password' => ['required', 'string', 'min:8'],
            'confirm_password' => ['required', 'string', 'same:new_password'],
        ]);

        $email = $data['email'];
        $newPassword = $data['new_password'];
        $hashed = Hash::make($newPassword);

        // Try heads
        $updated = DB::table('heads')->where('email', $email)->update(['password' => $hashed]);

        if ($updated) {
            return response()->json(['message' => 'Head password updated successfully!', 'type' => 'green']);
        }

        // Try employees
        $updated = DB::table('employees')->where('email', $email)->update(['password' => $hashed]);

        if ($updated) {
            return response()->json(['message' => 'Employee password updated successfully!', 'type' => 'green']);
        }

        return response()->json(['errors' => ['email' => ['Email not found in our records.']]], 422);
    }

    // Render employee dashboard with employee data
    public function employeeDashboard(Request $request)
    {
        if ($request->session()->get('role') !== 'employee') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $emp = DB::table('employees')->where('id', $id)->first();

        if (! $emp) {
            return redirect('/login');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'last_name' => $emp->last_name,
            'email' => $emp->email,
            'profile_image' => $emp->profile_image,
        ];

        return Inertia::render('EmployeeDashboard', [
            'employee' => $employee,
            'status' => $request->query('status', null),
        ]);
    }

    // Update employee profile
    public function updateEmployeeProfile(Request $request)
    {
        if ($request->session()->get('role') !== 'employee') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'email' => ['required','email', Rule::unique('employees','email')->ignore($id)],
            'profile_image' => 'nullable|image|max:2048',
        ]);

        $update = [
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
        ];

        if ($request->hasFile('profile_image')) {
            $file = $request->file('profile_image');
            $filename = 'emp_'.time().'_'.uniqid().'.'.$file->getClientOriginalExtension();
            $file->move(public_path('uploads'), $filename);
            $update['profile_image'] = 'uploads/'.$filename;
        }

        DB::table('employees')->where('id', $id)->update($update);

        // Return JSON for AJAX requests, otherwise redirect for regular form submissions
        if ($request->wantsJson()) {
            return response()->json(['success' => true, 'message' => 'Profile updated successfully', 'profile_image' => $update['profile_image'] ?? null]);
        }

        return redirect()->route('employee.dashboard', ['status' => 'success']);
    }

    // Render head dashboard with head data
    public function headDashboard(Request $request)
    {
        if ($request->session()->get('role') !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $h = DB::table('heads')->where('id', $id)->first();

        if (! $h) {
            return redirect('/login');
        }

        $head = [
            'id' => $h->id,
            'first_name' => $h->first_name,
            'last_name' => $h->last_name,
            'email' => $h->email,
            'profile_image' => $h->profile_image,
        ];

        $categories = ['Human Resources', 'Budgeting', 'Accounting', 'Reports', 'Procurement', 'Supplies'];

        return Inertia::render('HeadDashboard', [
            'head' => $head,
            'categories' => $categories,
            'status' => $request->query('status', null),
        ]);
    }

    // Update head profile
    public function updateHeadProfile(Request $request)
    {
        if ($request->session()->get('role') !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'email' => ['required','email', Rule::unique('heads','email')->ignore($id)],
            'profile_image' => 'nullable|image|max:2048',
        ]);

        $update = [
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
        ];

        if ($request->hasFile('profile_image')) {
            $file = $request->file('profile_image');
            $filename = 'head_'.time().'_'.uniqid().'.'.$file->getClientOriginalExtension();
            $file->move(public_path('uploads'), $filename);
            $update['profile_image'] = 'uploads/'.$filename;
        }

        DB::table('heads')->where('id', $id)->update($update);

        // Return JSON for AJAX requests, otherwise redirect for regular form submissions
        if ($request->wantsJson()) {
            return response()->json(['success' => true, 'message' => 'Profile updated successfully', 'profile_image' => $update['profile_image'] ?? null]);
        }

        return redirect()->route('head.dashboard', ['status' => 'success']);
    }

    // Render review log page (Head users only)
    public function reviewLog(Request $request)
    {
        if ($request->session()->get('role') !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $h = DB::table('heads')->where('id', $id)->first();

        if (! $h) {
            return redirect('/login');
        }

        $head = [
            'id' => $h->id,
            'first_name' => $h->first_name,
            'last_name' => $h->last_name,
            'email' => $h->email,
            'profile_image' => $h->profile_image,
        ];

        return Inertia::render('ReviewLog', [
            'head' => $head,
        ]);
    }

    // Render requests page (Head users only)
    public function requestsPage(Request $request)
    {
        if ($request->session()->get('role') !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $h = DB::table('heads')->where('id', $id)->first();

        if (! $h) {
            return redirect('/login');
        }

        $head = [
            'id' => $h->id,
            'first_name' => $h->first_name,
            'last_name' => $h->last_name,
            'email' => $h->email,
            'profile_image' => $h->profile_image,
        ];

        return Inertia::render('RequestsPage', [
            'head' => $head,
        ]);
    }
}
