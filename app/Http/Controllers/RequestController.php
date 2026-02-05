<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Helpers\AuditLogger;

class RequestController extends Controller
{
    /**
     * Approve a request
     */
    public function approveRequest(Request $request)
    {
        $role = $request->session()->get('role');
        if (!in_array($role, ['admin', 'head'])) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'request_id' => 'required|integer|exists:requests,id',
        ]);

        $req = DB::table('requests')->where('id', $validated['request_id'])->first();

        if (!$req) {
            return response()->json(['error' => 'Request not found'], 404);
        }

        // Update request status
        DB::table('requests')
            ->where('id', $validated['request_id'])
            ->update(['status' => 'approved', 'updated_at' => now()]);

        // Get user info based on role
        $userId = $request->session()->get('user_id');
        if ($role === 'admin') {
            $user = DB::table('admins')->where('id', $userId)->first();
            $userName = "{$user->firstname} {$user->lastname}";
            $userEmail = $user->email;
        } else {
            $user = DB::table('heads')->where('id', $userId)->first();
            $userName = "{$user->first_name} {$user->last_name}";
            $userEmail = $user->email;
        }

        // Get employee info for logging
        $employee = DB::table('employees')->where('id', $req->employee_id)->first();
        $employeeName = $employee ? "{$employee->first_name} {$employee->last_name}" : 'Unknown';

        // Log the action
        AuditLogger::log($role, $userName, 'Approve Request', $userEmail, "Approved request #{$req->id} from {$employeeName}");

        return response()->json(['success' => true, 'message' => 'Request approved successfully']);
    }

    /**
     * Reject a request
     */
    public function rejectRequest(Request $request)
    {
        $role = $request->session()->get('role');
        if (!in_array($role, ['admin', 'head'])) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'request_id' => 'required|integer|exists:requests,id',
        ]);

        $req = DB::table('requests')->where('id', $validated['request_id'])->first();

        if (!$req) {
            return response()->json(['error' => 'Request not found'], 404);
        }

        // Update request status
        DB::table('requests')
            ->where('id', $validated['request_id'])
            ->update(['status' => 'rejected', 'updated_at' => now()]);

        // Get user info based on role
        $userId = $request->session()->get('user_id');
        if ($role === 'admin') {
            $user = DB::table('admins')->where('id', $userId)->first();
            $userName = "{$user->firstname} {$user->lastname}";
            $userEmail = $user->email;
        } else {
            $user = DB::table('heads')->where('id', $userId)->first();
            $userName = "{$user->first_name} {$user->last_name}";
            $userEmail = $user->email;
        }

        // Get employee info for logging
        $employee = DB::table('employees')->where('id', $req->employee_id)->first();
        $employeeName = $employee ? "{$employee->first_name} {$employee->last_name}" : 'Unknown';

        // Log the action
        AuditLogger::log($role, $userName, 'Reject Request', $userEmail, "Rejected request #{$req->id} from {$employeeName}");

        return response()->json(['success' => true, 'message' => 'Request rejected successfully']);
    }

    /**
     * Complete a request
     */
    public function completeRequest(Request $request)
    {
        if ($request->session()->get('role') !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'request_id' => 'required|integer|exists:requests,id',
        ]);

        $req = DB::table('requests')->where('id', $validated['request_id'])->first();

        if (!$req) {
            return response()->json(['error' => 'Request not found'], 404);
        }

        // Update request status and completed_at
        DB::table('requests')
            ->where('id', $validated['request_id'])
            ->update(['status' => 'completed', 'completed_at' => now(), 'updated_at' => now()]);

        // Get admin info
        $adminId = $request->session()->get('user_id');
        $admin = DB::table('admins')->where('id', $adminId)->first();
        $adminName = "{$admin->firstname} {$admin->lastname}";

        // Get employee info for logging
        $employee = DB::table('employees')->where('id', $req->employee_id)->first();
        $employeeName = $employee ? "{$employee->first_name} {$employee->last_name}" : 'Unknown';

        // Log the action
        AuditLogger::log('admin', $adminName, 'Complete Request', $admin->email, "Completed request #{$req->id} from {$employeeName}");

        return response()->json(['success' => true, 'message' => 'Request completed successfully']);
    }

    /**
     * Submit a new request (for employees)
     */
    public function submitRequest(Request $request)
    {
        if ($request->session()->get('role') !== 'employee') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'form_type' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'form_data' => 'nullable|array',
        ]);

        $employeeId = $request->session()->get('user_id');
        $employee = DB::table('employees')->where('id', $employeeId)->first();

        // Get HR head if this is an HR request
        $assignedToId = null;
        $assignedRole = null;
        
        if (isset($validated['department']) && $validated['department'] === 'Human Resources') {
            $head = DB::table('heads')->where('department', 'Human Resources')->first();
            if ($head) {
                $assignedToId = $head->id;
                $assignedRole = 'head';
            }
        }

        // Create the request
        $requestId = DB::table('requests')->insertGetId([
            'employee_id' => $employeeId,
            'title' => $validated['title'] ?? 'HR Document Request',
            'description' => $validated['description'] ?? null,
            'form_type' => $validated['form_type'] ?? 'HR Request',
            'department' => $validated['department'] ?? null,
            'form_data' => isset($validated['form_data']) ? json_encode($validated['form_data']) : null,
            'assigned_to' => $assignedToId,
            'assigned_role' => $assignedRole,
            'status' => 'pending',
            'submitted_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Create notification for the assigned head
        if ($assignedToId && $assignedRole === 'head') {
            DB::table('notifications')->insert([
                'recipient_role' => 'head',
                'recipient_id' => $assignedToId,
                'type' => 'request_submitted',
                'title' => 'New Request Submitted',
                'message' => "{$employeeName} submitted a new {$validated['form_type']} request to {$validated['department']}",
                'related_request_id' => $requestId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Log the action
        $employeeName = "{$employee->first_name} {$employee->last_name}";
        AuditLogger::log('employee', $employeeName, 'Submit Request', $employee->email, "Submitted request #{$requestId} - HR Document Request");

        return response()->json(['success' => true, 'message' => 'Request submitted successfully', 'request_id' => $requestId]);
    }
}
