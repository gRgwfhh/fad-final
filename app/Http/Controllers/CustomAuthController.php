<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use App\Helpers\AuditLogger;
use App\Helpers\OnlineStatusHelper;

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

        // 1) Check admins table first
        $admin = DB::table('admins')->where('email', $email)->first();

        if ($admin && Hash::check($password, $admin->password)) {
            $request->session()->regenerate();
            $request->session()->put(['user_id' => $admin->id, 'role' => 'admin']);

            // Mark admin as online
            OnlineStatusHelper::markOnline('admin', $admin->id);

            // Log the login
            $fullName = "{$admin->firstname} {$admin->lastname}";
            AuditLogger::log('admin', $fullName, 'Login', $admin->email);

            return response()->json(['redirect' => '/admin/dashboard']);
        }

        // 2) Check heads table
        $head = DB::table('heads')->where('email', $email)->first();

        if ($head && Hash::check($password, $head->password)) {
            // Store minimal session info and return client redirect
            $request->session()->regenerate();
            $request->session()->put(['user_id' => $head->id, 'role' => 'head']);

            // Mark head as online
            OnlineStatusHelper::markOnline('head', $head->id);

            // Log the login
            $fullName = "{$head->first_name} {$head->last_name}";
            AuditLogger::log('head', $fullName, 'Login', $head->email);

            return response()->json(['redirect' => '/head_dashboard']);
        }

        // 3) Check employees table
        $employee = DB::table('employees')->where('email', $email)->first();

        if ($employee && Hash::check($password, $employee->password)) {
            $request->session()->regenerate();
            $request->session()->put(['user_id' => $employee->id, 'role' => 'employee']);

            // Mark employee as online
            OnlineStatusHelper::markOnline('employee', $employee->id);

            // Log the login
            $fullName = "{$employee->first_name} {$employee->last_name}";
            AuditLogger::log('employee', $fullName, 'Login', $employee->email);

            return response()->json(['redirect' => '/employee_dashboard']);
        }

        // If neither matched, return validation-like error (422)
        return response()->json([
            'errors' => [
                'email' => ['Invalid email or password.'],
            ],
        ], 422);
    }

    // Render admin dashboard with admin data
    public function adminDashboard(Request $request)
    {
        if ($request->session()->get('role') !== 'admin') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $a = DB::table('admins')->where('id', $id)->first();

        if (! $a) {
            return redirect('/login');
        }

        $admin = [
            'id' => $a->id,
            'firstname' => $a->firstname,
            'lastname' => $a->lastname,
            'first_name' => $a->firstname,
            'last_name' => $a->lastname,
            'email' => $a->email,
        ];

        // Get real statistics from all request tables
        $hrRequests = DB::table('requests')->count();
        $procurementRequests = DB::table('procurement_requests')->count();
        $suppliesRequests = DB::table('supplies_requests')->count();
        $budgetRequests = DB::table('budget_requests')->count();
        $accountingDocuments = DB::table('accounting_documents')->count();
        $totalRequests = $hrRequests + $procurementRequests + $suppliesRequests + $budgetRequests + $accountingDocuments;

        $pendingRequests_count = DB::table('requests')->where('status', 'pending')->count() +
                               DB::table('procurement_requests')->where('status', 'submitted')->count() +
                               DB::table('supplies_requests')->where('status', 'submitted')->count() +
                               DB::table('budget_requests')->where('status', 'submitted')->count() +
                               DB::table('accounting_documents')->where('status', 'submitted')->count();

        $completedRequests_count = DB::table('requests')->whereIn('status', ['approved', 'completed'])->count() +
                                 DB::table('procurement_requests')->where('status', 'approved')->count() +
                                 DB::table('supplies_requests')->where('status', 'approved')->count() +
                                 DB::table('budget_requests')->where('status', 'approved')->count() +
                                 DB::table('accounting_documents')->where('status', 'approved')->count();

        $rejectedRequests_count = DB::table('requests')->where('status', 'rejected')->count() +
                                 DB::table('procurement_requests')->where('status', 'rejected')->count() +
                                 DB::table('supplies_requests')->where('status', 'rejected')->count() +
                                 DB::table('budget_requests')->where('status', 'rejected')->count() +
                                 DB::table('accounting_documents')->where('status', 'rejected')->count();

        $statistics = [
            'total_requests' => $totalRequests,
            'pending_requests' => $pendingRequests_count,
            'completed_requests' => $completedRequests_count,
            'rejected_requests' => $rejectedRequests_count,
            'totalHeads' => DB::table('heads')->count(),
            'totalEmployees' => DB::table('employees')->count(),
            'totalAdmins' => DB::table('admins')->count(),
        ];

        // Get audit logs from all actions
        $auditLogs = DB::table('audit_logs')
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        // Get all pending requests from all modules
        $pendingRequests = [];

        // HR Requests
        $hrPending = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.status', 'pending')
            ->select(
                'requests.id',
                'requests.created_at as submitted_at',
                DB::raw("'HR Request' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $pendingRequests = array_merge($pendingRequests, $hrPending->toArray());

        // Procurement Requests
        $procPending = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'pending')
            ->select(
                'procurement_requests.id',
                'procurement_requests.created_at as submitted_at',
                DB::raw("'Procurement Request' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $pendingRequests = array_merge($pendingRequests, $procPending->toArray());

        // Supplies Requests
        $supPending = DB::table('supplies_requests')
            ->join('employees', 'supplies_requests.user_id', '=', 'employees.id')
            ->where('supplies_requests.status', 'submitted')
            ->select(
                'supplies_requests.id',
                'supplies_requests.created_at as submitted_at',
                DB::raw("'Supplies RIS' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $pendingRequests = array_merge($pendingRequests, $supPending->toArray());

        // Budget Requests
        $budPending = DB::table('budget_requests')
            ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
            ->where('budget_requests.status', 'submitted')
            ->select(
                'budget_requests.id',
                'budget_requests.created_at as submitted_at',
                DB::raw("'Budget PCV' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $pendingRequests = array_merge($pendingRequests, $budPending->toArray());

        // Accounting Documents
        $accPending = DB::table('accounting_documents')
            ->join('employees', 'accounting_documents.user_id', '=', 'employees.id')
            ->where('accounting_documents.status', 'submitted')
            ->select(
                'accounting_documents.id',
                'accounting_documents.created_at as submitted_at',
                DB::raw("CONCAT(accounting_documents.document_type, ' Document') as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $pendingRequests = array_merge($pendingRequests, $accPending->toArray());

        // Sort by submitted_at descending
        usort($pendingRequests, function($a, $b) {
            return strtotime($b->submitted_at) - strtotime($a->submitted_at);
        });

        // Get all completed requests from all modules
        $completedRequests = [];

        // HR Completed
        $hrCompleted = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->whereIn('requests.status', ['approved', 'completed'])
            ->select(
                'requests.id',
                'requests.created_at as submitted_at',
                'requests.updated_at as completed_at',
                DB::raw("'HR Request' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $completedRequests = array_merge($completedRequests, $hrCompleted->toArray());

        // Procurement Completed
        $procCompleted = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'approved')
            ->select(
                'procurement_requests.id',
                'procurement_requests.created_at as submitted_at',
                'procurement_requests.approved_at as completed_at',
                DB::raw("'Procurement Request' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $completedRequests = array_merge($completedRequests, $procCompleted->toArray());

        // Supplies Completed
        $supCompleted = DB::table('supplies_requests')
            ->join('employees', 'supplies_requests.user_id', '=', 'employees.id')
            ->where('supplies_requests.status', 'approved')
            ->select(
                'supplies_requests.id',
                'supplies_requests.created_at as submitted_at',
                'supplies_requests.updated_at as completed_at',
                DB::raw("'Supplies RIS' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $completedRequests = array_merge($completedRequests, $supCompleted->toArray());

        // Budget Completed
        $budCompleted = DB::table('budget_requests')
            ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
            ->where('budget_requests.status', 'approved')
            ->select(
                'budget_requests.id',
                'budget_requests.created_at as submitted_at',
                'budget_requests.updated_at as completed_at',
                DB::raw("'Budget PCV' as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $completedRequests = array_merge($completedRequests, $budCompleted->toArray());

        // Accounting Completed
        $accCompleted = DB::table('accounting_documents')
            ->join('employees', 'accounting_documents.user_id', '=', 'employees.id')
            ->where('accounting_documents.status', 'approved')
            ->select(
                'accounting_documents.id',
                'accounting_documents.created_at as submitted_at',
                'accounting_documents.updated_at as completed_at',
                DB::raw("CONCAT(accounting_documents.document_type, ' Document') as form_type"),
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $completedRequests = array_merge($completedRequests, $accCompleted->toArray());

        // Sort by completed_at descending
        usort($completedRequests, function($a, $b) {
            return strtotime($b->completed_at) - strtotime($a->completed_at);
        });

        // Get all archived/rejected requests from all modules
        $archivedRequests = [];

        // HR Archived
        $hrArchived = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.status', 'rejected')
            ->select(
                'requests.id',
                'requests.created_at',
                DB::raw("'HR Request' as title"),
                'requests.status',
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $archivedRequests = array_merge($archivedRequests, $hrArchived->toArray());

        // Procurement Archived
        $procArchived = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'rejected')
            ->select(
                'procurement_requests.id',
                'procurement_requests.created_at',
                DB::raw("'Procurement Request' as title"),
                'procurement_requests.status',
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $archivedRequests = array_merge($archivedRequests, $procArchived->toArray());

        // Supplies Archived
        $supArchived = DB::table('supplies_requests')
            ->join('employees', 'supplies_requests.user_id', '=', 'employees.id')
            ->where('supplies_requests.status', 'rejected')
            ->select(
                'supplies_requests.id',
                'supplies_requests.created_at',
                DB::raw("'Supplies RIS' as title"),
                'supplies_requests.status',
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $archivedRequests = array_merge($archivedRequests, $supArchived->toArray());

        // Budget Archived
        $budArchived = DB::table('budget_requests')
            ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
            ->where('budget_requests.status', 'rejected')
            ->select(
                'budget_requests.id',
                'budget_requests.created_at',
                DB::raw("'Budget PCV' as title"),
                'budget_requests.status',
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $archivedRequests = array_merge($archivedRequests, $budArchived->toArray());

        // Accounting Archived
        $accArchived = DB::table('accounting_documents')
            ->join('employees', 'accounting_documents.user_id', '=', 'employees.id')
            ->where('accounting_documents.status', 'rejected')
            ->select(
                'accounting_documents.id',
                'accounting_documents.created_at',
                DB::raw("CONCAT(accounting_documents.document_type, ' Document') as title"),
                'accounting_documents.status',
                'employees.first_name',
                'employees.last_name'
            )
            ->get();
        $archivedRequests = array_merge($archivedRequests, $accArchived->toArray());

        // Sort by created_at descending
        usort($archivedRequests, function($a, $b) {
            return strtotime($b->created_at) - strtotime($a->created_at);
        });

        return Inertia::render('Admin/AdminDashboard', [
            'admin' => $admin,
            'statistics' => $statistics,
            'auditLogs' => $auditLogs,
            'pendingRequests' => $pendingRequests,
            'completedRequests' => $completedRequests,
            'archivedRequests' => $archivedRequests,
        ]);
    }

    // Update admin profile
    public function updateAdminProfile(Request $request)
    {
        if ($request->session()->get('role') !== 'admin') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'email' => ['required','email', Rule::unique('admins','email')->ignore($id)],
        ]);

        $update = [
            'firstname' => $validated['first_name'],
            'lastname' => $validated['last_name'],
            'email' => $validated['email'],
        ];

        DB::table('admins')->where('id', $id)->update($update);

        // Log the profile edit
        $fullName = "{$validated['first_name']} {$validated['last_name']}";
        AuditLogger::log('admin', $fullName, 'Edit Profile', $validated['email']);

        if ($request->wantsJson()) {
            return response()->json(['success' => true, 'message' => 'Profile updated successfully']);
        }

        return redirect()->route('admin.dashboard', ['status' => 'success']);
    }

    /**
     * Logout - clear session and redirect to login
     */
    public function logout(Request $request)
    {
        // Get user info before invalidating session
        $userId = $request->session()->get('user_id');
        $role = $request->session()->get('role');

        if ($userId && $role) {
            // Mark user as offline
            OnlineStatusHelper::markOffline($role, $userId);

            // Fetch user details based on role
            $fullName = '';
            $email = '';

            if ($role === 'admin') {
                $user = DB::table('admins')->where('id', $userId)->first();
                if ($user) {
                    $fullName = "{$user->firstname} {$user->lastname}";
                    $email = $user->email;
                }
            } elseif ($role === 'head') {
                $user = DB::table('heads')->where('id', $userId)->first();
                if ($user) {
                    $fullName = "{$user->first_name} {$user->last_name}";
                    $email = $user->email;
                }
            } elseif ($role === 'employee') {
                $user = DB::table('employees')->where('id', $userId)->first();
                if ($user) {
                    $fullName = "{$user->first_name} {$user->last_name}";
                    $email = $user->email;
                }
            }

            // Log the logout
            if ($fullName) {
                AuditLogger::log($role, $fullName, 'Logout', $email);
            }
        }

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

        // Try admins first
        $updated = DB::table('admins')->where('email', $email)->update(['password' => $hashed]);

        if ($updated) {
            return response()->json(['message' => 'Admin password updated successfully!', 'type' => 'green']);
        }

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

    // Change password for head or employee (with current password verification)
    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'current_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'min:8'],
            'confirm_password' => ['required', 'string', 'same:new_password'],
        ]);

        $role = $request->session()->get('role');
        
        // Determine the correct table based on role
        if ($role === 'admin') {
            $table = 'admins';
        } elseif ($role === 'head') {
            $table = 'heads';
        } else {
            $table = 'employees';
        }

        $user = DB::table($table)->where('email', $data['email'])->first();

        if (!$user) {
            return response()->json(['errors' => ['email' => ['Email not found in our records.']]], 422);
        }

        if (!Hash::check($data['current_password'], $user->password)) {
            return response()->json(['errors' => ['current_password' => ['Current password is incorrect.']]], 422);
        }

        DB::table($table)->where('email', $data['email'])->update(['password' => Hash::make($data['new_password'])]);

        // Log the password change
        $fullName = '';
        if ($role === 'admin') {
            $fullName = "{$user->firstname} {$user->lastname}";
        } else {
            $fullName = "{$user->first_name} {$user->last_name}";
        }
        AuditLogger::log($role, $fullName, 'Change Password', $data['email']);

        return response()->json(['success' => true, 'message' => 'Password changed successfully!']);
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

        $unreadCount = DB::table('notifications')
            ->where('recipient_role', 'employee')
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        // Fetch approved requests
        $approvedRequests = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.employee_id', $id)
            ->where('requests.status', 'approved')
            ->orderBy('requests.submitted_at', 'desc')
            ->select(
                'requests.id',
                'requests.title',
                'requests.form_type',
                'requests.description',
                'requests.submitted_at',
                'requests.status',
                'requests.request_code',
                'requests.form_data',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                'employees.contact',
                'employees.dob'
            )
            ->get()
            ->map(function ($request) {
                return [
                    'id' => $request->id,
                    'title' => $request->title,
                    'form_type' => $request->form_type,
                    'description' => $request->description,
                    'date' => date('Y-m-d', strtotime($request->submitted_at)),
                    'status' => $request->status,
                    'request_code' => $request->request_code,
                    'form_data' => $request->form_data ? json_decode($request->form_data, true) : null,
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'email' => $request->email,
                    'contact' => $request->contact,
                    'dob' => $request->dob,
                ];
            });

        // Fetch rejected requests
        $rejectedRequests = DB::table('requests')
            ->where('employee_id', $id)
            ->where('status', 'rejected')
            ->orderBy('submitted_at', 'desc')
            ->select('id', 'title', 'form_type', 'submitted_at', 'rejection_reason')
            ->get()
            ->map(function ($request) {
                return [
                    'id' => $request->id,
                    'title' => $request->title,
                    'form_type' => $request->form_type,
                    'date' => date('Y-m-d', strtotime($request->submitted_at)),
                    'rejection_reason' => $request->rejection_reason ?? 'No reason provided',
                    'requestType' => 'hr',
                ];
            });

        // Fetch pending requests
        $pendingRequests = DB::table('requests')
            ->where('employee_id', $id)
            ->where('status', 'pending')
            ->orderBy('submitted_at', 'desc')
            ->select('id', 'title', 'form_type', 'submitted_at')
            ->get()
            ->map(function ($request) {
                return [
                    'id' => $request->id,
                    'title' => $request->title,
                    'form_type' => $request->form_type,
                    'date' => date('Y-m-d', strtotime($request->submitted_at)),
                    'requestType' => 'hr',
                ];
            });

        // Fetch approved PCV (Budget) requests
        $approvedPcvRequests = DB::table('budget_requests')
            ->where('user_id', $id)
            ->where('status', 'approved')
            ->orderBy('updated_at', 'desc')
            ->select('id', 'pcv_no', 'updated_at')
            ->get()
            ->map(function ($req) {
                return [
                    'id' => $req->id,
                    'title' => 'Petty Cash Voucher (PCV)',
                    'form_type' => 'Budget PCV',
                    'date' => date('Y-m-d', strtotime($req->updated_at)),
                    'requestType' => 'pcv',
                ];
            });

        // Fetch rejected PCV (Budget) requests
        $rejectedPcvRequests = DB::table('budget_requests')
            ->where('user_id', $id)
            ->where('status', 'rejected')
            ->orderBy('updated_at', 'desc')
            ->select('id', 'pcv_no', 'updated_at', 'rejection_reason')
            ->get()
            ->map(function ($req) {
                return [
                    'id' => $req->id,
                    'title' => 'Petty Cash Voucher (PCV)',
                    'form_type' => 'Budget PCV',
                    'date' => date('Y-m-d', strtotime($req->updated_at)),
                    'rejection_reason' => $req->rejection_reason ?? 'No reason provided',
                    'requestType' => 'pcv',
                ];
            });

        // Fetch pending PCV (Budget) requests
        $pendingPcvRequests = DB::table('budget_requests')
            ->where('user_id', $id)
            ->where('status', 'submitted')
            ->orderBy('created_at', 'desc')
            ->select('id', 'pcv_no', 'created_at')
            ->get()
            ->map(function ($req) {
                return [
                    'id' => $req->id,
                    'title' => 'Petty Cash Voucher (PCV)',
                    'form_type' => 'Budget PCV',
                    'date' => date('Y-m-d', strtotime($req->created_at)),
                    'requestType' => 'pcv',
                ];
            });

        // Fetch approved RIS (Request for Supplies/Issuance) requests
        // Fetch approved RIS (Request for Supplies/Issuance) requests
        $approvedRisRequests = DB::table('supplies_requests')
            ->where('user_id', $id)
            ->where('status', 'approved')
            ->orderBy('updated_at', 'desc')
            ->select('id', 'ris_no', 'entity_name', 'division', 'office', 'fund_cluster', 'responsibility_center_code', 'purpose', 'items', 'requested_by', 'approved_by', 'issued_by', 'received_by', 'updated_at', 'created_at')
            ->get()
            ->map(function ($req) {
                return [
                    'id' => $req->id,
                    'ris_no' => $req->ris_no,
                    'title' => 'Request for Supplies/Issuance (RIS)',
                    'form_type' => 'RIS Request',
                    'date' => date('Y-m-d', strtotime($req->updated_at)),
                    'requestType' => 'ris',
                    'entity_name' => $req->entity_name,
                    'division' => $req->division,
                    'office' => $req->office,
                    'fund_cluster' => $req->fund_cluster,
                    'responsibility_center_code' => $req->responsibility_center_code,
                    'purpose' => $req->purpose,
                    'items' => $req->items ? json_decode($req->items, true) : [],
                    'requested_by' => $req->requested_by ? json_decode($req->requested_by, true) : null,
                    'approved_by' => $req->approved_by ? json_decode($req->approved_by, true) : null,
                    'issued_by' => $req->issued_by ? json_decode($req->issued_by, true) : null,
                    'received_by' => $req->received_by ? json_decode($req->received_by, true) : null,
                ];
            });

        // Fetch rejected RIS (Request for Supplies/Issuance) requests
        $rejectedRisRequests = DB::table('supplies_requests')
            ->where('user_id', $id)
            ->where('status', 'rejected')
            ->orderBy('updated_at', 'desc')
            ->select('id', 'ris_no', 'updated_at', 'rejection_reason')
            ->get()
            ->map(function ($req) {
                return [
                    'id' => $req->id,
                    'title' => 'Request for Supplies/Issuance (RIS)',
                    'form_type' => 'RIS Request',
                    'date' => date('Y-m-d', strtotime($req->updated_at)),
                    'rejection_reason' => $req->rejection_reason ?? 'No reason provided',
                    'requestType' => 'ris',
                ];
            });

        // Fetch pending RIS (Request for Supplies/Issuance) requests
        $pendingRisRequests = DB::table('supplies_requests')
            ->where('user_id', $id)
            ->where('status', 'submitted')
            ->orderBy('created_at', 'desc')
            ->select('id', 'ris_no', 'created_at')
            ->get()
            ->map(function ($req) {
                return [
                    'id' => $req->id,
                    'title' => 'Request for Supplies/Issuance (RIS)',
                    'form_type' => 'RIS Request',
                    'date' => date('Y-m-d', strtotime($req->created_at)),
                    'requestType' => 'ris',
                ];
            });

        // Merge RIS, PCV requests with HR requests and sort by date
        $approvedRequests = collect($approvedRequests)->concat($approvedPcvRequests)->concat($approvedRisRequests)->sortByDesc('date')->values();
        $rejectedRequests = collect($rejectedRequests)->concat($rejectedPcvRequests)->concat($rejectedRisRequests)->sortByDesc('date')->values();
        $pendingRequests = collect($pendingRequests)->concat($pendingPcvRequests)->concat($pendingRisRequests)->sortByDesc('date')->values();

        return Inertia::render('EmployeeDashboard', [
            'employee' => $employee,
            'unreadNotifications' => $unreadCount,
            'status' => $request->query('status', null),
            'approvedRequests' => $approvedRequests,
            'rejectedRequests' => $rejectedRequests,
            'pendingRequests' => $pendingRequests,
        ]);
    }

    // Render human resources request form (Employee only)
    public function employeeHumanResourcesRequest(Request $request)
    {
        $role = $request->session()->get('role');
        if ($role !== 'employee' && $role !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        if ($role === 'employee') {
            $emp = DB::table('employees')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->select('employees.*', 'designations.name as designation_name')
                ->where('employees.id', $id)
                ->first();
        } else {
            $emp = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->select('heads.*', 'designations.name as designation_name')
                ->where('heads.id', $id)
                ->first();
        }

        if (! $emp) {
            return redirect('/login');
        }

        $designationName = null;
        if (!empty($emp->designation_id)) {
            $designationName = DB::table('designations')
                ->where('id', $emp->designation_id)
                ->value('name');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'email' => $emp->email,
            'dob' => $emp->dob ?? null,
            'contact' => $emp->contact ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'profile_image' => $emp->profile_image ?? null,
            'designation' => $designationName,
        ];

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', $notifRole)
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Employee/HumanResourcesRequest', [
            'employee' => $employee,
            'role' => $role,
            'unreadNotifications' => $unreadCount,
        ]);
    }

    // Render procurement request forms (Employee and Head)
    public function employeeProcurementRequest(Request $request)
    {
        $role = $request->session()->get('role');
        if ($role !== 'employee' && $role !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        if ($role === 'employee') {
            $emp = DB::table('employees')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->select('employees.*', 'designations.name as designation_name')
                ->where('employees.id', $id)
                ->first();
        } else {
            $emp = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->select('heads.*', 'designations.name as designation_name')
                ->where('heads.id', $id)
                ->first();
        }

        if (! $emp) {
            return redirect('/login');
        }

        $designationName = null;
        if (!empty($emp->designation_id)) {
            $designationName = DB::table('designations')
                ->where('id', $emp->designation_id)
                ->value('name');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'email' => $emp->email,
            'dob' => $emp->dob ?? null,
            'contact' => $emp->contact ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'profile_image' => $emp->profile_image ?? null,
            'designation' => $designationName,
        ];

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', $notifRole)
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Employee/ProcurementRequest', [
            'employee' => $employee,
            'role' => $role,
            'unreadNotifications' => $unreadCount,
        ]);
    }

    // Render supplies request page (RIS - Requisition and Issue Slip) (Employee and Head)
    public function employeeSuppliesRequest(Request $request)
    {
        $role = $request->session()->get('role');
        if ($role !== 'employee' && $role !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        if ($role === 'employee') {
            $emp = DB::table('employees')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->select('employees.*', 'designations.name as designation_name')
                ->where('employees.id', $id)
                ->first();
        } else {
            $emp = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->select('heads.*', 'designations.name as designation_name')
                ->where('heads.id', $id)
                ->first();
        }

        if (! $emp) {
            return redirect('/login');
        }

        $designationName = null;
        if (!empty($emp->designation_id)) {
            $designationName = DB::table('designations')
                ->where('id', $emp->designation_id)
                ->value('name');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'email' => $emp->email,
            'dob' => $emp->dob ?? null,
            'contact' => $emp->contact ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'profile_image' => $emp->profile_image ?? null,
            'designation' => $designationName ?? $emp->designation_name ?? $emp->designation ?? null,
        ];

        // Get employee's supplies requests
        $mySuppliesRequests = DB::table('supplies_requests')
            ->where('user_id', $id)
            ->orderBy('created_at', 'desc')
            ->get();

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', $notifRole)
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Employee/SuppliesPage', [
            'employee' => $employee,
            'mySuppliesRequests' => $mySuppliesRequests,
            'role' => $role,
            'unreadNotifications' => $unreadCount,
        ]);
    }

    // Render budget request page (Petty Cash Voucher) (Employee and Head)
    public function employeeBudgetRequest(Request $request, $requestId = null)
    {
        $role = $request->session()->get('role');
        if ($role !== 'employee' && $role !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        if ($role === 'employee') {
            $emp = DB::table('employees')->where('id', $id)->first();
        } else {
            $emp = DB::table('heads')->where('id', $id)->first();
        }

        if (! $emp) {
            return redirect('/login');
        }

        // Build employee array with conditional field access for different table structures
        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => isset($emp->middle_name) ? $emp->middle_name : null,
            'last_name' => $emp->last_name,
            'email' => $emp->email ?? null,
            'dob' => isset($emp->dob) ? $emp->dob : null,
            'contact' => isset($emp->contact) ? $emp->contact : null,
            'place_of_birth' => isset($emp->place_of_birth) ? $emp->place_of_birth : null,
            'profile_image' => $emp->profile_image ?? null,
        ];

        $budgetRequest = null;
        $isApproved = false;

        if ($requestId) {
            $budgetRequest = DB::table('budget_requests')
                ->where('id', $requestId)
                ->where('user_id', $id)
                ->first();

            if ($budgetRequest) {
                $isApproved = ($budgetRequest->status === 'approved');
            }
        }

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', $notifRole)
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Employee/BudgetRequest', [
            'employee' => $employee,
            'budgetRequest' => $budgetRequest,
            'isApproved' => $isApproved,
            'role' => $role,
            'unreadNotifications' => $unreadCount,
        ]);
    }

    // Render accounting request page (COAF and CNPCA) (Employee and Head)
    public function employeeAccountingRequest(Request $request)
    {
        $role = $request->session()->get('role');
        if ($role !== 'employee' && $role !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        if ($role === 'employee') {
            $emp = DB::table('employees')->where('id', $id)->first();
        } else {
            $emp = DB::table('heads')->where('id', $id)->first();
        }

        if (! $emp) {
            return redirect('/login');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'email' => $emp->email,
            'dob' => $emp->dob ?? null,
            'contact' => $emp->contact ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'profile_image' => $emp->profile_image ?? null,
            'designation' => $emp->designation_name ?? null,
        ];

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', $notifRole)
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        return Inertia::render('Employee/AccountingRequest', [
            'employee' => $employee,
            'role' => $role,
            'unreadNotifications' => $unreadCount,
        ]);
    }

    // Render procurement requests page (Procurement Head only)
    public function headProcurementRequests(Request $request)
    {
        if ($request->session()->get('role') !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');
        $headRecord = DB::table('heads')->where('id', $id)->first();

        if (! $headRecord) {
            return redirect('/login');
        }

        if (!in_array($headRecord->department, ['Procurement', 'Supplies'])) {
            return redirect('/head_dashboard');
        }

        $head = [
            'id' => $headRecord->id,
            'first_name' => $headRecord->first_name,
            'last_name' => $headRecord->last_name,
            'department' => $headRecord->department,
            'email' => $headRecord->email,
            'profile_image' => $headRecord->profile_image,
        ];

        $unreadCount = DB::table('notifications')
            ->where('recipient_role', 'head')
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        $pendingRequests = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'pending')
            ->select(
                'procurement_requests.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email'
            )
            ->orderBy('procurement_requests.created_at', 'desc')
            ->get();

        $approvedRequests = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'approved')
            ->select(
                'procurement_requests.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email'
            )
            ->orderBy('procurement_requests.approved_at', 'desc')
            ->get();

        $rejectedRequests = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'rejected')
            ->select(
                'procurement_requests.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email'
            )
            ->orderBy('procurement_requests.completed_at', 'desc')
            ->get();

        return Inertia::render('Head/ProcurementRequests', [
            'head' => $head,
            'unreadNotifications' => $unreadCount,
            'pendingRequests' => $pendingRequests,
            'approvedRequests' => $approvedRequests,
            'rejectedRequests' => $rejectedRequests,
        ]);
    }

    public function headRFQRequests(Request $request)
    {
        if ($request->session()->get('role') !== 'head') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');
        $headRecord = DB::table('heads')->where('id', $id)->first();

        if (! $headRecord) {
            return redirect('/login');
        }

        if (!in_array($headRecord->department, ['Procurement', 'Supplies'])) {
            return redirect('/head_dashboard');
        }

        $head = [
            'id' => $headRecord->id,
            'first_name' => $headRecord->first_name,
            'last_name' => $headRecord->last_name,
            'department' => $headRecord->department,
            'email' => $headRecord->email,
            'profile_image' => $headRecord->profile_image,
        ];

        $unreadCount = DB::table('notifications')
            ->where('recipient_role', 'head')
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        $pendingRequests = DB::table('rfq')
            ->join('employees', 'rfq.employee_id', '=', 'employees.id')
            ->join('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
            ->where('rfq.status', 'pending')
            ->select(
                'rfq.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                'procurement_requests.pr_number'
            )
            ->orderBy('rfq.created_at', 'desc')
            ->get();

        $approvedRequests = DB::table('rfq')
            ->join('employees', 'rfq.employee_id', '=', 'employees.id')
            ->join('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
            ->where('rfq.status', 'approved')
            ->select(
                'rfq.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                'procurement_requests.pr_number'
            )
            ->orderBy('rfq.updated_at', 'desc')
            ->get();

        $rejectedRequests = DB::table('rfq')
            ->join('employees', 'rfq.employee_id', '=', 'employees.id')
            ->join('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
            ->where('rfq.status', 'rejected')
            ->select(
                'rfq.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                'procurement_requests.pr_number'
            )
            ->orderBy('rfq.updated_at', 'desc')
            ->get();

        return Inertia::render('Head/RFQRequests', [
            'head' => $head,
            'unreadNotifications' => $unreadCount,
            'pendingRequests' => $pendingRequests,
            'approvedRequests' => $approvedRequests,
            'rejectedRequests' => $rejectedRequests,
        ]);
    }

    // Upload employee e-signature
    public function uploadEmployeeSignature(Request $request)
    {
        // E-signature feature has been removed
        return response()->json(['error' => 'E-signature upload feature is no longer available'], 404);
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

        // Log the profile edit
        $fullName = "{$validated['first_name']} {$validated['last_name']}";
        AuditLogger::log('employee', $fullName, 'Edit Profile', $validated['email']);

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
            'department' => $h->department,
            'email' => $h->email,
            'profile_image' => $h->profile_image,
        ];

        // Get unread notifications count
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', 'head')
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        $categories = ['Human Resources', 'Budgeting', 'Accounting', 'Reports', 'Procurement', 'Supplies'];

        $pendingCounts = DB::table('requests')
            ->select('department', DB::raw('COUNT(*) as total'))
            ->where('assigned_to', $id)
            ->where('assigned_role', 'head')
            ->where('status', 'pending')
            ->groupBy('department')
            ->pluck('total', 'department')
            ->toArray();

        $procurementPending = DB::table('procurement_requests')
            ->where('status', 'pending')
            ->count();

        $budgetPending = DB::table('budget_requests')
            ->where('status', 'submitted')
            ->count();

        $suppliesPending = DB::table('supplies_requests')
            ->where('status', 'submitted')
            ->count();

        if ($procurementPending > 0) {
            $pendingCounts['Procurement'] = $procurementPending;
        }

        if ($budgetPending > 0) {
            $pendingCounts['Budgeting'] = $budgetPending;
        }

        if ($suppliesPending > 0) {
            $pendingCounts['Supplies'] = $suppliesPending;
        }

        return Inertia::render('HeadDashboard', [
            'head' => $head,
            'unreadNotifications' => $unreadCount,
            'categories' => $categories,
            'pendingCounts' => $pendingCounts,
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

        // Log the profile edit
        $fullName = "{$validated['first_name']} {$validated['last_name']}";
        AuditLogger::log('head', $fullName, 'Edit Profile', $validated['email']);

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
            'department' => $h->department,
        ];

        // Map department names to form types for filtering
        $departmentFormTypeMap = [
            'Human Resources' => 'Human Resources',
            'Accounting' => 'Accounting',
            'Budgeting' => 'Budgeting',
            'Procurement' => 'Procurement',
            'Reports' => 'Reports',
            'Supplies' => 'Supplies',
        ];

        $headDepartment = $h->department;

        // Fetch requests from the requests table filtered by department
        $generalRequestsQuery = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->leftJoin('heads', 'requests.assigned_to', '=', 'heads.id')
            ->select(
                'requests.id',
                DB::raw("CONCAT(employees.first_name, ' ', employees.last_name) as requestee"),
                'requests.submitted_at as dateFiled',
                'requests.status',
                DB::raw("CONCAT(heads.first_name, ' ', heads.last_name) as receivedBy"),
                'requests.form_type as receivedFrom',
                'requests.title',
                'requests.description',
                'requests.department'
            );

        // Filter by department if mapping exists
        if (isset($departmentFormTypeMap[$headDepartment])) {
            $generalRequestsQuery->where(function($query) use ($headDepartment, $departmentFormTypeMap) {
                $query->where('requests.department', $headDepartment)
                      ->orWhere('requests.form_type', $departmentFormTypeMap[$headDepartment]);
            });
        }

        $generalRequests = $generalRequestsQuery
            ->orderBy('requests.submitted_at', 'desc')
            ->get();

        // Fetch procurement requests (only for Procurement department heads)
        $procurementRequests = collect([]);
        if ($headDepartment === 'Procurement') {
            $procurementRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->leftJoin('heads', 'procurement_requests.assigned_to', '=', 'heads.id')
                ->select(
                    'procurement_requests.id',
                    DB::raw("CONCAT(employees.first_name, ' ', employees.last_name) as requestee"),
                    'procurement_requests.submitted_at as dateFiled',
                    'procurement_requests.status',
                    DB::raw("CONCAT(heads.first_name, ' ', heads.last_name) as receivedBy"),
                    'procurement_requests.department as receivedFrom',
                    'procurement_requests.title',
                    'procurement_requests.purpose as description'
                )
                ->orderBy('procurement_requests.submitted_at', 'desc')
                ->get();
        }

        // Merge both collections
        $allRequests = $generalRequests->concat($procurementRequests)
            ->sortByDesc('dateFiled')
            ->values()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'requestee' => $item->requestee ?? 'Unknown',
                    'dateFiled' => $item->dateFiled ? date('Y-m-d', strtotime($item->dateFiled)) : 'N/A',
                    'status' => ucfirst($item->status ?? 'pending'),
                    'receivedBy' => $item->receivedBy ?? 'Not Assigned',
                    'receivedFrom' => $item->receivedFrom ?? 'General',
                    'title' => $item->title ?? '',
                    'description' => $item->description ?? '',
                ];
            });

        return Inertia::render('ReviewLog', [
            'head' => $head,
            'reviewLogData' => $allRequests,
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
            'department' => $h->department,
        ];

        // Get unread notifications count
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', 'head')
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->count();

        // Get HR requests assigned to this head
        $hrPendingRequests = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.assigned_to', $id)
            ->where('requests.assigned_role', 'head')
            ->where('requests.status', 'pending')
            ->select('requests.*', 'employees.first_name', 'employees.last_name', 'employees.email')
            ->orderBy('requests.created_at', 'desc')
            ->get()
            ->map(function ($req) {
                return (array) $req;
            });

        $hrApprovedRequests = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.assigned_to', $id)
            ->where('requests.assigned_role', 'head')
            ->whereIn('requests.status', ['approved', 'completed'])
            ->select('requests.*', 'employees.first_name', 'employees.last_name', 'employees.email')
            ->orderBy('requests.updated_at', 'desc')
            ->get()
            ->map(function ($req) {
                return (array) $req;
            });

        $hrRejectedRequests = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.assigned_to', $id)
            ->where('requests.assigned_role', 'head')
            ->where('requests.status', 'rejected')
            ->select('requests.*', 'employees.first_name', 'employees.last_name', 'employees.email')
            ->orderBy('requests.updated_at', 'desc')
            ->get()
            ->map(function ($req) {
                return (array) $req;
            });

        // Get procurement requests if this is a procurement head
        $procurementPendingRequests = [];
        $procurementApprovedRequests = [];
        $procurementRejectedRequests = [];
        
        if ($h->department === 'Procurement') {
            $procurementPendingRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->where('procurement_requests.status', 'pending')
                ->select('procurement_requests.*', 'employees.first_name', 'employees.last_name', 'employees.email')
                ->orderBy('procurement_requests.created_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $procurementApprovedRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->where('procurement_requests.status', 'approved')
                ->select('procurement_requests.*', 'employees.first_name', 'employees.last_name', 'employees.email')
                ->orderBy('procurement_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $procurementRejectedRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->where('procurement_requests.status', 'rejected')
                ->select('procurement_requests.*', 'employees.first_name', 'employees.last_name', 'employees.email')
                ->orderBy('procurement_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });
        }

        // Get budget requests if this is a budget head
        $budgetPendingRequests = [];
        $budgetApprovedRequests = [];
        $budgetRejectedRequests = [];

        if ($h->department === 'Budget') {
            $budgetPendingRequests = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'submitted')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.status',
                    'budget_requests.created_at as submitted_at',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget' as department"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('budget_requests.created_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $budgetApprovedRequests = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'approved')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.status',
                    'budget_requests.created_at as submitted_at',
                    'budget_requests.updated_at',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget' as department"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('budget_requests.updated_at', 'desc')
                ->get()
                ->values()
                ->map(function ($req, $index) {
                    $row = (array) $req;
                    $pcvNo = $row['pcv_no'] ?? '';
                    if ($pcvNo === '' || str_starts_with($pcvNo, 'PENDING')) {
                        $year = date('Y', strtotime($row['updated_at'] ?? $row['submitted_at'] ?? 'now'));
                        $row['pcv_no'] = 'PCV-' . $year . '-' . str_pad($index + 1, 5, '0', STR_PAD_LEFT);
                    }
                    return $row;
                });

            $budgetRejectedRequests = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'rejected')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.status',
                    'budget_requests.created_at as submitted_at',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget' as department"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('budget_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });
        }

        // Get budget liquidations if this is a budget head
        $budgetLiquidations = [];

        if ($h->department === 'Budget') {
            $budgetLiquidations = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'liquidated')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.status',
                    'budget_requests.updated_at',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget' as department"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('budget_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });
        }

        // Get supplies requests if this is a supplies head
        $suppliesPendingRequests = [];
        $suppliesApprovedRequests = [];
        $suppliesRejectedRequests = [];

        if ($h->department === 'Supplies') {
            $suppliesPendingRequests = DB::table('supplies_requests')
                ->join('employees', 'supplies_requests.user_id', '=', 'employees.id')
                ->where('supplies_requests.status', 'submitted')
                ->select(
                    'supplies_requests.id',
                    'supplies_requests.ris_no',
                    'supplies_requests.status',
                    'supplies_requests.created_at as submitted_at',
                    DB::raw("'Supplies RIS' as form_type"),
                    DB::raw("'Supplies' as department"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('supplies_requests.created_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $suppliesApprovedRequests = DB::table('supplies_requests')
                ->join('employees', 'supplies_requests.user_id', '=', 'employees.id')
                ->where('supplies_requests.status', 'approved')
                ->select(
                    'supplies_requests.id',
                    'supplies_requests.ris_no',
                    'supplies_requests.entity_name',
                    'supplies_requests.division',
                    'supplies_requests.office',
                    'supplies_requests.fund_cluster',
                    'supplies_requests.responsibility_center_code',
                    'supplies_requests.purpose',
                    'supplies_requests.items',
                    'supplies_requests.requested_by',
                    'supplies_requests.approved_by',
                    'supplies_requests.issued_by',
                    'supplies_requests.received_by',
                    'supplies_requests.status',
                    'supplies_requests.created_at as submitted_at',
                    'supplies_requests.updated_at',
                    DB::raw("'Supplies RIS' as form_type"),
                    DB::raw("'Supplies' as department"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('supplies_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    $row = (array) $req;
                    $row['items'] = $row['items'] ? json_decode($row['items'], true) : [];
                    $row['requested_by'] = $row['requested_by'] ? json_decode($row['requested_by'], true) : null;
                    $row['approved_by'] = $row['approved_by'] ? json_decode($row['approved_by'], true) : null;
                    $row['issued_by'] = $row['issued_by'] ? json_decode($row['issued_by'], true) : null;
                    $row['received_by'] = $row['received_by'] ? json_decode($row['received_by'], true) : null;
                    return $row;
                });

            $suppliesRejectedRequests = DB::table('supplies_requests')
                ->join('employees', 'supplies_requests.user_id', '=', 'employees.id')
                ->where('supplies_requests.status', 'rejected')
                ->select(
                    'supplies_requests.id',
                    'supplies_requests.ris_no',
                    'supplies_requests.status',
                    'supplies_requests.created_at as submitted_at',
                    DB::raw("'Supplies RIS' as form_type"),
                    DB::raw("'Supplies' as department"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('supplies_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });
        }

        // Merge HR, procurement, budget, and supplies requests
        $pendingRequests = array_merge(
            $hrPendingRequests->toArray(),
            $procurementPendingRequests instanceof \Illuminate\Support\Collection ? $procurementPendingRequests->toArray() : $procurementPendingRequests,
            $budgetPendingRequests instanceof \Illuminate\Support\Collection ? $budgetPendingRequests->toArray() : $budgetPendingRequests,
            $suppliesPendingRequests instanceof \Illuminate\Support\Collection ? $suppliesPendingRequests->toArray() : $suppliesPendingRequests
        );
        $approvedRequests = array_merge(
            $hrApprovedRequests->toArray(),
            $procurementApprovedRequests instanceof \Illuminate\Support\Collection ? $procurementApprovedRequests->toArray() : $procurementApprovedRequests,
            $budgetApprovedRequests instanceof \Illuminate\Support\Collection ? $budgetApprovedRequests->toArray() : $budgetApprovedRequests,
            $suppliesApprovedRequests instanceof \Illuminate\Support\Collection ? $suppliesApprovedRequests->toArray() : $suppliesApprovedRequests
        );
        $rejectedRequests = array_merge(
            $hrRejectedRequests->toArray(),
            $procurementRejectedRequests instanceof \Illuminate\Support\Collection ? $procurementRejectedRequests->toArray() : $procurementRejectedRequests,
            $budgetRejectedRequests instanceof \Illuminate\Support\Collection ? $budgetRejectedRequests->toArray() : $budgetRejectedRequests,
            $suppliesRejectedRequests instanceof \Illuminate\Support\Collection ? $suppliesRejectedRequests->toArray() : $suppliesRejectedRequests
        );

        return Inertia::render('RequestsPage', [
            'head' => $head,
            'unreadNotifications' => $unreadCount,
            'pendingRequests' => $pendingRequests,
            'approvedRequests' => $approvedRequests,
            'rejectedRequests' => $rejectedRequests,
            'liquidations' => $budgetLiquidations instanceof \Illuminate\Support\Collection ? $budgetLiquidations->toArray() : $budgetLiquidations,
        ]);
    }

    // Render manage accounts page (Admin only)
    public function manageAccounts(Request $request)
    {
        if ($request->session()->get('role') !== 'admin') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $a = DB::table('admins')->where('id', $id)->first();

        if (! $a) {
            return redirect('/login');
        }

        $admin = [
            'id' => $a->id,
            'firstname' => $a->firstname,
            'lastname' => $a->lastname,
            'email' => $a->email,
        ];

        // Get statistics for heads, employees, and admins
        $totalHeads = DB::table('heads')->count();
        $totalEmployees = DB::table('employees')->count();
        $totalAdmins = DB::table('admins')->count();

        // Get sample accounts data
        $heads = DB::table('heads')->limit(6)->get(['id', 'first_name', 'last_name', 'profile_image'])->toArray();
        $employees = DB::table('employees')->limit(6)->get(['id', 'first_name', 'last_name', 'profile_image'])->toArray();

        return Inertia::render('Admin/ManageAccounts', [
            'admin' => $admin,
            'statistics' => [
                'totalHeads' => $totalHeads,
                'totalEmployees' => $totalEmployees,
                'totalAdmins' => $totalAdmins,
            ],
            'heads' => $heads,
            'employees' => $employees,
        ]);
    }

    // Render manage designations page
    public function manageDesignations(Request $request)
    {
        if ($request->session()->get('role') !== 'admin') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $a = DB::table('admins')->where('id', $id)->first();

        if (! $a) {
            return redirect('/login');
        }

        $admin = [
            'id' => $a->id,
            'firstname' => $a->firstname,
            'lastname' => $a->lastname,
            'email' => $a->email,
        ];

        return Inertia::render('Admin/ManageDesignations', [
            'admin' => $admin,
        ]);
    }

    // Render audit logs page
    public function auditLogs(Request $request)
    {
        if ($request->session()->get('role') !== 'admin') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $a = DB::table('admins')->where('id', $id)->first();

        if (! $a) {
            return redirect('/login');
        }

        $admin = [
            'id' => $a->id,
            'firstname' => $a->firstname,
            'lastname' => $a->lastname,
            'first_name' => $a->firstname,
            'last_name' => $a->lastname,
            'email' => $a->email,
        ];

        // Get statistics
        // Get real statistics from requests table and user online status
        $statistics = [
            'total_requests' => DB::table('requests')->count(),
            'pending_requests' => DB::table('requests')->where('status', 'pending')->count(),
            'completed_requests' => DB::table('requests')->whereIn('status', ['approved', 'completed'])->count(),
            'onlineHeads' => DB::table('heads')->where('is_online', true)->count(),
            'totalHeads' => DB::table('heads')->count(),
            'offlineHeads' => DB::table('heads')->where('is_online', false)->count(),
            'onlineEmployees' => DB::table('employees')->where('is_online', true)->count(),
            'totalEmployees' => DB::table('employees')->count(),
            'offlineEmployees' => DB::table('employees')->where('is_online', false)->count(),
        ];

        // Get audit logs ordered by most recent first
        $logs = DB::table('audit_logs')
            ->orderBy('logged_at', 'desc')
            ->limit(100)
            ->get()
            ->toArray();

        return Inertia::render('Admin/AuditLogs', [
            'admin' => $admin,
            'statistics' => $statistics,
            'logs' => $logs,
        ]);
    }

    // Get notifications for head
    public function getNotifications(Request $request)
    {
        $role = $request->session()->get('role');
        $userId = $request->session()->get('user_id');

        if (!$role || !$userId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $notifications = DB::table('notifications')
            ->where('recipient_role', $role)
            ->where('recipient_id', $userId)
            ->orderBy('created_at', 'desc')
            ->limit(20)
            ->get();

        return response()->json(['notifications' => $notifications]);
    }

    // Mark notification as read
    public function markNotificationRead(Request $request)
    {
        $role = $request->session()->get('role');
        $userId = $request->session()->get('user_id');
        
        $validated = $request->validate([
            'notification_id' => 'required|integer|exists:notifications,id',
        ]);

        DB::table('notifications')
            ->where('id', $validated['notification_id'])
            ->where('recipient_role', $role)
            ->where('recipient_id', $userId)
            ->update(['is_read' => true, 'updated_at' => now()]);

        return response()->json(['success' => true]);
    }

    // Mark all notifications as read
    public function markAllNotificationsRead(Request $request)
    {
        $role = $request->session()->get('role');
        $userId = $request->session()->get('user_id');

        DB::table('notifications')
            ->where('recipient_role', $role)
            ->where('recipient_id', $userId)
            ->where('is_read', false)
            ->update(['is_read' => true, 'updated_at' => now()]);

        return response()->json(['success' => true]);
    }

    // View approved document (Employee only)
    public function viewApprovedDocument(Request $request, $requestId)
    {
        if ($request->session()->get('role') !== 'employee') {
            return redirect('/login');
        }

        $employeeId = $request->session()->get('user_id');
        $employee = DB::table('employees')->where('id', $employeeId)->first();

        if (!$employee) {
            return redirect('/login');
        }

        $employeeData = [
            'id' => $employee->id,
            'first_name' => $employee->first_name,
            'last_name' => $employee->last_name,
            'email' => $employee->email,
            'profile_image' => $employee->profile_image,
        ];

        // Get unread notifications count
        $unreadCount = DB::table('notifications')
            ->where('recipient_role', 'employee')
            ->where('recipient_id', $employeeId)
            ->where('is_read', false)
            ->count();

        // Try to find in procurement_requests first
        $procurementRequest = DB::table('procurement_requests')
            ->where('id', $requestId)
            ->where('employee_id', $employeeId)
            ->first();

        if ($procurementRequest) {
            $requestData = [
                'id' => $procurementRequest->id,
                'title' => $procurementRequest->title ?? 'Purchase Request',
                'form_type' => 'PR',
                'type' => 'procurement',
                'department' => $procurementRequest->department,
                'status' => $procurementRequest->status,
                'pr_number' => $procurementRequest->pr_number,
                'request_date' => $procurementRequest->request_date,
                'purpose' => $procurementRequest->purpose,
                'form_data' => $procurementRequest->form_data,
                'submitted_at' => $procurementRequest->submitted_at,
                'approved_at' => $procurementRequest->approved_at,
                'completed_at' => $procurementRequest->completed_at,
                'rejection_reason' => $procurementRequest->rejection_reason ?? null,
            ];

            return Inertia::render('Employee/ViewApprovedDocument', [
                'employee' => $employeeData,
                'unreadNotifications' => $unreadCount,
                'request' => $requestData,
            ]);
        }

        // If not found, try general requests table
        $generalRequest = DB::table('requests')
            ->where('id', $requestId)
            ->where('employee_id', $employeeId)
            ->first();

        if ($generalRequest) {
            $requestData = [
                'id' => $generalRequest->id,
                'title' => $generalRequest->title,
                'form_type' => $generalRequest->form_type,
                'type' => 'general',
                'department' => $generalRequest->department ?? 'N/A',
                'status' => $generalRequest->status,
                'request_code' => $generalRequest->request_code ?? null,
                'description' => $generalRequest->description,
                'form_data' => $generalRequest->form_data ?? '{}',
                'submitted_at' => $generalRequest->submitted_at,
                'approved_at' => $generalRequest->approved_at ?? null,
                'completed_at' => $generalRequest->completed_at,
                'admin_notes' => $generalRequest->admin_notes,
                'rejection_reason' => $generalRequest->rejection_reason ?? null,
            ];

            return Inertia::render('Employee/ViewApprovedDocument', [
                'employee' => $employeeData,
                'unreadNotifications' => $unreadCount,
                'request' => $requestData,
            ]);
        }

        // Request not found or doesn't belong to this employee
        return redirect('/employee_dashboard')->with('error', 'Document not found.');
    }

    // Generic request form handler for both employees and heads
    public function requestForm(Request $request)
    {
        $role = $request->session()->get('role');
        $userId = $request->session()->get('user_id');
        $department = $request->query('department', '');

        if (!$role || !$userId) {
            return redirect('/login');
        }

        // Normalize department name
        $deptMap = [
            'Human Resources' => 'human-resources',
            'HR' => 'human-resources',
            'Procurement' => 'procurement',
            'Supplies' => 'supplies',
            'Budget' => 'budget',
            'Budgeting' => 'budget',
            'Accounting' => 'accounting',
        ];

        $normalizedDept = $deptMap[$department] ?? strtolower(str_replace(' ', '-', $department));

        // Route to appropriate form based on department
        $routes = [
            'human-resources' => '/employee/human-resources/request',
            'procurement' => '/employee/procurement/request',
            'supplies' => '/employee/supplies/request',
            'budget' => '/employee/budget/request',
            'accounting' => '/employee/accounting/request',
        ];

        $route = $routes[$normalizedDept] ?? '/employee_dashboard';
        return redirect($route);
    }

    /**
     * Render employee review log where they can track their own requests
     */
    public function employeeReviewLog(Request $request)
    {
        if ($request->session()->get('role') !== 'employee') {
            return redirect('/login');
        }

        $employeeId = $request->session()->get('user_id');

        $e = DB::table('employees')->where('id', $employeeId)->first();

        if (!$e) {
            return redirect('/login');
        }

        $employee = [
            'id' => $e->id,
            'first_name' => $e->first_name,
            'last_name' => $e->last_name,
            'email' => $e->email,
            'profile_image' => $e->profile_image ?? null,
            'position' => $e->position ?? '',
        ];

        // Fetch all requests for this employee from the requests table
        $generalRequests = DB::table('requests')
            ->where('employee_id', $employeeId)
            ->select(
                'id',
                'title',
                'form_type',
                'description',
                'form_data',
                'status',
                'submitted_at',
                'completed_at',
                'admin_notes'
            )
            ->orderBy('submitted_at', 'desc')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'title' => $item->title ?? 'Untitled Request',
                    'form_type' => $item->form_type ?? 'General',
                    'description' => $item->description ?? '',
                    'form_data' => $item->form_data ?? '{}',
                    'status' => $item->status ?? 'pending',
                    'submitted_at' => $item->submitted_at ? date('Y-m-d', strtotime($item->submitted_at)) : 'N/A',
                    'submitted_at_time' => $item->submitted_at ? date('Y-m-d H:i:s', strtotime($item->submitted_at)) : '',
                    'completed_at' => $item->completed_at ? date('Y-m-d', strtotime($item->completed_at)) : null,
                    'admin_notes' => $item->admin_notes ?? '',
                ];
            });

        // Group requests by status
        $requestsByStatus = [
            'pending' => $generalRequests->where('status', 'pending')->values()->all(),
            'approved' => $generalRequests->where('status', 'approved')->values()->all(),
            'rejected' => $generalRequests->where('status', 'rejected')->values()->all(),
            'completed' => $generalRequests->where('status', 'completed')->values()->all(),
        ];

        // Calculate statistics
        $statistics = [
            'total' => count($generalRequests),
            'pending' => count($requestsByStatus['pending']),
            'approved' => count($requestsByStatus['approved']),
            'rejected' => count($requestsByStatus['rejected']),
            'completed' => count($requestsByStatus['completed']),
        ];

        return Inertia::render('EmployeeReviewLog', [
            'employee' => $employee,
            'requestsByStatus' => $requestsByStatus,
            'statistics' => $statistics,
        ]);
    }
}