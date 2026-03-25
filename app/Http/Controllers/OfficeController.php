<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class OfficeController extends Controller
{
    /**
     * Display the offices management page
     */
    public function index(Request $request)
    {
        if ($request->session()->get('role') !== 'admin') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');
        $a = DB::table('admins')->where('id', $id)->first();

        if (!$a) {
            return redirect('/login');
        }

        $admin = [
            'id' => $a->id,
            'firstname' => $a->firstname,
            'lastname' => $a->lastname,
            'middle_name' => $a->middle_name ?? $a->middlename ?? null,
            'middlename' => $a->middlename ?? $a->middle_name ?? null,
            'email' => $a->email,
        ];

        $offices = DB::table('offices')->orderBy('name')->get();
        
        return Inertia::render('Admin/Offices', [
            'admin' => $admin,
            'offices' => $offices
        ]);
    }

    /**
     * Get all offices (API endpoint)
     */
    public function getAll()
    {
        $offices = DB::table('offices')->orderBy('name')->get();
        return response()->json($offices);
    }

    /**
     * Store a new office
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:offices,name',
            'code' => 'nullable|string|max:50',
            'description' => 'nullable|string|max:500',
            'is_active' => 'boolean'
        ]);

        $officeId = DB::table('offices')->insertGetId([
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $office = DB::table('offices')->where('id', $officeId)->first();

        return response()->json([
            'message' => 'Office created successfully',
            'office' => $office
        ], 201);
    }

    /**
     * Update an existing office
     */
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:offices,name,' . $id,
            'code' => 'nullable|string|max:50',
            'description' => 'nullable|string|max:500',
            'is_active' => 'boolean'
        ]);

        DB::table('offices')->where('id', $id)->update([
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
            'updated_at' => now(),
        ]);

        $office = DB::table('offices')->where('id', $id)->first();

        return response()->json([
            'message' => 'Office updated successfully',
            'office' => $office
        ]);
    }

    /**
     * Delete an office
     */
    public function destroy($id)
    {
        $deleted = DB::table('offices')->where('id', $id)->delete();

        if ($deleted) {
            return response()->json([
                'message' => 'Office deleted successfully'
            ]);
        }

        return response()->json([
            'message' => 'Office not found'
        ], 404);
    }
}
