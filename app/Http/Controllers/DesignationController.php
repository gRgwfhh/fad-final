<?php

namespace App\Http\Controllers;

use App\Models\Designation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DesignationController extends Controller
{
    /**
     * Get all designations (for dropdowns)
     */
    public function getAll()
    {
        try {
            $designations = Designation::orderBy('name')->get();
            return response()->json($designations);
        } catch (\Exception $e) {
            return response()->json([], 200); // Return empty array if table doesn't exist
        }
    }

    /**
     * Search designations by name
     */
    public function search(Request $request)
    {
        try {
            $search = $request->query('q', '');
            
            $designations = Designation::query()
                ->where('name', 'like', "%{$search}%")
                ->orderBy('name')
                ->get();
            
            return response()->json($designations);
        } catch (\Exception $e) {
            return response()->json([], 200);
        }
    }

    /**
     * Store a new designation
     */
    public function store(Request $request)
    {
        $role = $request->session()->get('role');
        if ($role !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|unique:designations,name|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        try {
            $designation = Designation::create($validated);

            return response()->json([
                'success' => true,
                'designation' => $designation,
                'message' => 'Designation created successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to create designation',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update a designation
     */
    public function update(Request $request, $designationId)
    {
        $role = $request->session()->get('role');
        if ($role !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $designation = Designation::find($designationId);
        if (!$designation) {
            return response()->json(['error' => 'Designation not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'required|string|unique:designations,name,' . $designation->id . '|max:255',
            'description' => 'nullable|string|max:1000',
        ]);

        try {
            $designation->update($validated);

            return response()->json([
                'success' => true,
                'designation' => $designation,
                'message' => 'Designation updated successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update designation',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete a designation
     */
    public function destroy(Request $request, $designationId)
    {
        $role = $request->session()->get('role');
        if ($role !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $designation = Designation::find($designationId);
        if (!$designation) {
            return response()->json(['error' => 'Designation not found'], 404);
        }

        // Check if designation is in use
        $employeeCount = DB::table('employees')->where('designation_id', $designation->id)->count();
        $headCount = DB::table('heads')->where('designation_id', $designation->id)->count();
        
        if ($employeeCount > 0 || $headCount > 0) {
            return response()->json([
                'error' => 'Cannot delete designation in use',
                'message' => 'This designation is assigned to ' . ($employeeCount + $headCount) . ' accounts',
            ], 422);
        }

        try {
            $designation->delete();

            return response()->json([
                'success' => true,
                'message' => 'Designation deleted successfully',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to delete designation',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get designation with usage stats
     */
    public function list(Request $request)
    {
        $role = $request->session()->get('role');
        if ($role !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        try {
            $designations = DB::table('designations as d')
                ->leftJoin('employees', 'd.id', '=', 'employees.designation_id')
                ->leftJoin('heads', 'd.id', '=', 'heads.designation_id')
                ->selectRaw('d.id, d.name, d.description, d.created_at, COUNT(DISTINCT employees.id) as employee_count, COUNT(DISTINCT heads.id) as head_count')
                ->groupBy('d.id', 'd.name', 'd.description', 'd.created_at')
                ->orderBy('d.name')
                ->get()
                ->map(function ($d) {
                    return [
                        'id' => $d->id,
                        'name' => $d->name,
                        'description' => $d->description,
                        'total_usage' => $d->employee_count + $d->head_count,
                        'employee_count' => $d->employee_count,
                        'head_count' => $d->head_count,
                        'created_at' => $d->created_at,
                    ];
                });

            return response()->json($designations);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to load designations',
                'message' => $e->getMessage(),
                'designations' => [],
            ], 200); // Return 200 with error message but empty designations
        }
    }

    /**
     * Get users with specific designation
     */
    public function getUsers(Request $request, $designation)
    {
        $role = $request->session()->get('role');
        if ($role !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        try {
            $employees = DB::table('employees')
                ->join('users', 'employees.user_id', '=', 'users.id')
                ->where('employees.designation_id', $designation)
                ->select('users.id', 'users.first_name', 'users.last_name', 'users.email', DB::raw("'employee' as type"))
                ->get();

            $heads = DB::table('heads')
                ->join('users', 'heads.user_id', '=', 'users.id')
                ->where('heads.designation_id', $designation)
                ->select('users.id', 'users.first_name', 'users.last_name', 'users.email', DB::raw("'head' as type"))
                ->get();

            $users = $employees->merge($heads);

            return response()->json([
                'users' => $users,
                'total' => $users->count(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to load users',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
