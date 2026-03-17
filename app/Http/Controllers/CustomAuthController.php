<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use App\Helpers\AuditLogger;
use App\Helpers\OnlineStatusHelper;

class CustomAuthController extends Controller
{
    private const NOTIFICATION_VISIBILITY_DAYS = 14;

    private function notificationCutoff()
    {
        return now()->subDays(self::NOTIFICATION_VISIBILITY_DAYS);
    }

    private function getUnreadNotificationCount(string $recipientRole, int $recipientId): int
    {
        return DB::table('notifications')
            ->where('recipient_role', $recipientRole)
            ->where('recipient_id', $recipientId)
            ->where('is_read', false)
            ->where('created_at', '>=', $this->notificationCutoff())
            ->count();
    }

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

        if (!$a) {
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
        $budgetRequests = DB::table('budget_requests')->count();
        $accountingDocuments = DB::table('accounting_documents')->count();
        $totalRequests = $hrRequests + $procurementRequests + $budgetRequests + $accountingDocuments;

        $pendingRequests_count = DB::table('requests')->where('status', 'pending')->count() +
            DB::table('procurement_requests')->where('status', 'submitted')->count() +
            DB::table('budget_requests')->where('status', 'pending')->count() +
            DB::table('accounting_documents')->where('status', 'submitted')->count();

        $completedRequests_count = DB::table('requests')->whereIn('status', ['approved', 'completed'])->count() +
            DB::table('procurement_requests')->where('status', 'approved')->count() +
            DB::table('budget_requests')->where('status', 'approved')->count() +
            DB::table('accounting_documents')->where('status', 'approved')->count();

        $rejectedRequests_count = DB::table('requests')->where('status', 'rejected')->count() +
            DB::table('procurement_requests')->where('status', 'rejected')->count() +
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

        // Budget Requests
        $budPending = DB::table('budget_requests')
            ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
            ->where('budget_requests.status', 'pending')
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
        usort($pendingRequests, function ($a, $b) {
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
        usort($completedRequests, function ($a, $b) {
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
        usort($archivedRequests, function ($a, $b) {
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
            'email' => ['required', 'email', Rule::unique('admins', 'email')->ignore($id)],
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
        $emp = DB::table('employees')
            ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
            ->where('employees.id', $id)
            ->select('employees.*', 'designations.name as designation_name')
            ->first();

        if (!$emp) {
            return redirect('/login');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'suffix' => $emp->suffix ?? null,
            'dob' => $emp->dob ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'email' => $emp->email,
            'designation_id' => $emp->designation_id ?? null,
            'designation' => $emp->designation_name ?? $emp->designation ?? null,
            'contact' => $emp->contact ?? $emp->contact_no ?? null,
            'profile_image' => $emp->profile_image,
        ];

        $unreadCount = $this->getUnreadNotificationCount('employee', (int) $id);

        // Fetch all request types
        $generalRequests = DB::table('requests')->where('employee_id', $id)
            ->select('id', 'title', 'form_type', 'status', 'created_at as date', 'rejection_reason')->get();

        $budgetRequests = DB::table('budget_requests')->where('user_id', $id)
            ->select('id', DB::raw("'Budget Request' as title"), DB::raw("'PCV' as form_type"), DB::raw("NULL as document_type"), 'status', 'created_at as date', 'rejection_reason')->get();

        $budgetLiquidatedRequests = DB::table('budget_requests')
            ->where('user_id', $id)
            ->where('status', 'liquidated')
            ->select(
                'id',
                'pcv_no',
                DB::raw("'Budget Request' as title"),
                DB::raw("'PCV' as form_type"),
                DB::raw("NULL as document_type"),
                'status',
                'updated_at',
                'updated_at as date',
                'rejection_reason'
            )
            ->get()
            ->map(function ($r) {
                return [
                    'id' => $r->id,
                    'pcv_no' => $r->pcv_no,
                    'title' => $r->title,
                    'form_type' => $r->form_type,
                    'document_type' => $r->document_type ?? null,
                    'status' => $r->status,
                    'updated_at' => $r->updated_at,
                    'date' => date('M d, Y', strtotime($r->date)),
                    'rejection_reason' => $r->rejection_reason ?? null,
                    'has_submitted_rfq' => false,
                    'rfq_status' => null,
                    'requestType' => $r->status,
                ];
            });

        $procurementRequests = DB::table('procurement_requests')->where('employee_id', $id)
            ->select('id', 'title', DB::raw("'PR' as form_type"), DB::raw("NULL as document_type"), 'status', 'created_at as date', 'rejection_reason')->get();

        $rfqRequests = DB::table('rfq')->where('employee_id', $id)
            ->select(
                'id',
                'rfq_number',
                DB::raw("'Request for Quotation' as title"),
                DB::raw("'RFQ' as form_type"),
                DB::raw("NULL as document_type"),
                'status',
                'created_at as date',
                'rejection_reason'
            )
            ->get();

        $accountingRequests = DB::table('accounting_documents')->where('user_id', $id)
            ->select(
                'id',
                DB::raw("CASE
                    WHEN document_type IN ('cnpca', 'conpca') THEN 'CONPCA Document'
                    WHEN document_type = 'coaf' THEN 'COAF Document'
                    ELSE CONCAT(UPPER(document_type), ' Document')
                END as title"),
                DB::raw("CASE
                    WHEN document_type IN ('cnpca', 'conpca') THEN 'CONPCA Document'
                    WHEN document_type = 'coaf' THEN 'COAF'
                    ELSE CONCAT(UPPER(document_type), ' Document')
                END as form_type"),
                'document_type',
                DB::raw("'accounting_documents' as request_source"),
                'status',
                'created_at as date',
                'rejection_reason'
            )
            ->get();

        $conpcaRequests = collect();
        if (Schema::hasTable('conpca_documents')) {
            $conpcaRequests = DB::table('conpca_documents')->where('user_id', $id)
                ->select(
                    'id',
                    DB::raw("'CONPCA Document' as title"),
                    DB::raw("'CONPCA' as form_type"),
                    DB::raw("'conpca' as document_type"),
                    DB::raw("'conpca_documents' as request_source"),
                    'status',
                    'created_at as date',
                    'rejection_reason'
                )
                ->get();
        }

        $latestRfqPerProcurement = DB::table('rfq')
            ->where('employee_id', $id)
            ->whereNotNull('procurement_request_id')
            ->whereIn('status', ['pending', 'approved'])
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get(['procurement_request_id', 'status'])
            ->unique('procurement_request_id')
            ->keyBy('procurement_request_id');

        // Combine and format for React
        $allRequests = collect()
            ->concat($generalRequests)
            ->concat($budgetRequests)
            ->concat($procurementRequests)
            ->concat($rfqRequests)
            ->concat($accountingRequests)
            ->concat($conpcaRequests)
            ->map(function ($r) use ($latestRfqPerProcurement) {
                // Fix the status: if it's 'submitted', call it 'pending'
                $finalStatus = ($r->status === 'submitted') ? 'pending' : $r->status;
                $isProcurementRequest = (($r->form_type ?? '') === 'PR');
                $rfqRecord = $isProcurementRequest ? ($latestRfqPerProcurement[$r->id] ?? null) : null;
                
                return [
                    'id' => $r->id,
                    'title' => $r->title,
                    'form_type' => $r->form_type,
                    'document_type' => $r->document_type ?? null,
                    'request_source' => $r->request_source ?? null,
                    'rfq_number' => $r->rfq_number ?? null,
                    'control_number' => $r->control_number ?? null,
                    'status' => $finalStatus,
                    'date' => date('M d, Y', strtotime($r->date)),
                    'rejection_reason' => $r->rejection_reason ?? null,
                    'has_submitted_rfq' => (bool) $rfqRecord,
                    'rfq_status' => $rfqRecord?->status,
                    'requestType' => $finalStatus, // React needs this for the modal
                ];
            });

        // SUCCESS: We send the data with the EXACT names your React component expects
        return Inertia::render('EmployeeDashboard', [
            'employee' => $employee,
            'unreadNotifications' => $unreadCount,
            'pendingRequests' => $allRequests->where('status', 'pending')->values(),
            'approvedRequests' => $allRequests->where('status', 'approved')->values(),
            'rejectedRequests' => $allRequests->where('status', 'rejected')->values(),
            'liquidatedRequests' => $budgetLiquidatedRequests->values(),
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
                ->where('employees.id', $id)
                ->select('employees.*', 'designations.name as designation_name')
                ->first();
        } else {
            $emp = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->where('heads.id', $id)
                ->select('heads.*', 'designations.name as designation_name')
                ->first();
        }

        if (!$emp) {
            return redirect('/login');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'suffix' => $emp->suffix ?? null,
            'email' => $emp->email,
            'designation_id' => $emp->designation_id ?? null,
            'designation' => $emp->designation_name ?? $emp->designation ?? null,
            'dob' => $emp->dob ?? null,
            'contact' => $emp->contact ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'profile_image' => $emp->profile_image ?? null,
        ];

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = $this->getUnreadNotificationCount($notifRole, (int) $id);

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
                ->where('employees.id', $id)
                ->select('employees.*', 'designations.name as designation_name')
                ->first();
        } else {
            $emp = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->where('heads.id', $id)
                ->select('heads.*', 'designations.name as designation_name')
                ->first();
        }

        if (!$emp) {
            return redirect('/login');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'suffix' => $emp->suffix ?? null,
            'email' => $emp->email,
            'designation_id' => $emp->designation_id ?? null,
            'designation' => $emp->designation_name ?? $emp->designation ?? null,
            'dob' => $emp->dob ?? null,
            'contact' => $emp->contact ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'profile_image' => $emp->profile_image ?? null,
        ];

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = $this->getUnreadNotificationCount($notifRole, (int) $id);

        return Inertia::render('Employee/ProcurementRequest', [
            'employee' => $employee,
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
            $emp = DB::table('employees')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->where('employees.id', $id)
                ->select('employees.*', 'designations.name as designation_name')
                ->first();
        } else {
            $emp = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->where('heads.id', $id)
                ->select('heads.*', 'designations.name as designation_name')
                ->first();
        }

        if (!$emp) {
            return redirect('/login');
        }

        // Build employee array with conditional field access for different table structures
        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => isset($emp->middle_name) ? $emp->middle_name : null,
            'last_name' => $emp->last_name,
            'suffix' => isset($emp->suffix) ? $emp->suffix : null,
            'email' => $emp->email ?? null,
            'designation_id' => $emp->designation_id ?? null,
            'designation' => $emp->designation_name ?? $emp->designation ?? null,
            'dob' => isset($emp->dob) ? $emp->dob : null,
            'contact' => isset($emp->contact) ? $emp->contact : null,
            'place_of_birth' => isset($emp->place_of_birth) ? $emp->place_of_birth : null,
            'profile_image' => $emp->profile_image ?? null,
        ];

        $budgetRequest = null;
        $isApproved = false;

        if ($requestId) {
            if ($role === 'employee') {
                $budgetRequest = DB::table('budget_requests')
                    ->where('id', $requestId)
                    ->where('user_id', $id)
                    ->first();
            } else {
                $linkedEmployeeIds = DB::table('employees')
                    ->where('email', $emp->email)
                    ->pluck('id');

                if ($linkedEmployeeIds->isNotEmpty()) {
                    $budgetRequest = DB::table('budget_requests')
                        ->where('id', $requestId)
                        ->whereIn('user_id', $linkedEmployeeIds->all())
                        ->first();
                }
            }

            if ($budgetRequest) {
                $isApproved = ($budgetRequest->status === 'approved');
            }
        }

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = $this->getUnreadNotificationCount($notifRole, (int) $id);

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
            $emp = DB::table('employees')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->where('employees.id', $id)
                ->select('employees.*', 'designations.name as designation_name')
                ->first();
        } else {
            $emp = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->where('heads.id', $id)
                ->select('heads.*', 'designations.name as designation_name')
                ->first();
        }

        if (!$emp) {
            return redirect('/login');
        }

        $employee = [
            'id' => $emp->id,
            'first_name' => $emp->first_name,
            'middle_name' => $emp->middle_name ?? null,
            'last_name' => $emp->last_name,
            'suffix' => $emp->suffix ?? null,
            'email' => $emp->email,
            'designation_id' => $emp->designation_id ?? null,
            'designation' => $emp->designation_name ?? $emp->designation ?? null,
            'dob' => $emp->dob ?? null,
            'contact' => $emp->contact ?? null,
            'place_of_birth' => $emp->place_of_birth ?? null,
            'profile_image' => $emp->profile_image ?? null,
        ];

        $notifRole = ($role === 'employee') ? 'employee' : 'head';
        $unreadCount = $this->getUnreadNotificationCount($notifRole, (int) $id);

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

        return redirect('/head/requests');

        $id = $request->session()->get('user_id');
        $headRecord = DB::table('heads')->where('id', $id)->first();

        if (!$headRecord) {
            return redirect('/login');
        }

        $normalizedDepartment = strtolower(trim((string) $headRecord->department));
        if (!in_array($normalizedDepartment, ['procurement', 'supplies', 'supply'], true)) {
            return redirect('/head_dashboard');
        }

        $head = [
            'id' => $headRecord->id,
            'first_name' => $headRecord->first_name,
            'last_name' => $headRecord->last_name,
            'department' => $headRecord->department,
            'contact' => $headRecord->contact ?? null,
            'email' => $headRecord->email,
            'profile_image' => $headRecord->profile_image,
        ];

        $unreadCount = $this->getUnreadNotificationCount('head', (int) $id);
        $headEmail = strtolower(trim((string) ($headRecord->email ?? '')));
        $markSubmittedByHead = function ($row) use ($headEmail) {
            $email = strtolower(trim((string) ($row->email ?? '')));
            $row->submitted_by_head = $headEmail !== '' && $email !== '' && $email === $headEmail;
            return $row;
        };

        $pendingPrRequests = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'pending')
            ->select(
                'procurement_requests.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                DB::raw("'PR' as request_type")
            )
            ->orderBy('procurement_requests.created_at', 'desc')
            ->get()
            ->map($markSubmittedByHead);

        $approvedPrRequests = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'approved')
            ->select(
                'procurement_requests.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                DB::raw("'PR' as request_type")
            )
            ->orderBy('procurement_requests.approved_at', 'desc')
            ->get()
            ->map($markSubmittedByHead);

        $rejectedPrRequests = DB::table('procurement_requests')
            ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
            ->where('procurement_requests.status', 'rejected')
            ->select(
                'procurement_requests.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                DB::raw("'PR' as request_type")
            )
            ->orderBy('procurement_requests.completed_at', 'desc')
            ->get()
            ->map($markSubmittedByHead);

        $pendingRfqRequests = DB::table('rfq')
            ->join('employees', 'rfq.employee_id', '=', 'employees.id')
            ->leftJoin('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
            ->where('rfq.status', 'pending')
            ->select(
                'rfq.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                'procurement_requests.pr_number',
                DB::raw("'RFQ' as request_type")
            )
            ->orderBy('rfq.created_at', 'desc')
            ->get()
            ->map($markSubmittedByHead);

        $approvedRfqRequests = DB::table('rfq')
            ->join('employees', 'rfq.employee_id', '=', 'employees.id')
            ->leftJoin('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
            ->where('rfq.status', 'approved')
            ->select(
                'rfq.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                'procurement_requests.pr_number',
                DB::raw("'RFQ' as request_type")
            )
            ->orderBy('rfq.updated_at', 'desc')
            ->get()
            ->map($markSubmittedByHead);

        $rejectedRfqRequests = DB::table('rfq')
            ->join('employees', 'rfq.employee_id', '=', 'employees.id')
            ->leftJoin('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
            ->where('rfq.status', 'rejected')
            ->select(
                'rfq.*',
                'employees.first_name',
                'employees.last_name',
                'employees.email',
                'procurement_requests.pr_number',
                DB::raw("'RFQ' as request_type")
            )
            ->orderBy('rfq.updated_at', 'desc')
            ->get()
            ->map($markSubmittedByHead);

        $pendingRequests = $pendingPrRequests
            ->concat($pendingRfqRequests)
            ->sortByDesc(function ($row) {
                return $row->created_at ?? null;
            })
            ->values();

        $approvedRequests = $approvedPrRequests
            ->concat($approvedRfqRequests)
            ->sortByDesc(function ($row) {
                return $row->approved_at ?? $row->updated_at ?? null;
            })
            ->values();

        $rejectedRequests = $rejectedPrRequests
            ->concat($rejectedRfqRequests)
            ->sortByDesc(function ($row) {
                return $row->completed_at ?? $row->updated_at ?? null;
            })
            ->values();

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

        return redirect('/head/requests');

        $id = $request->session()->get('user_id');
        $headRecord = DB::table('heads')->where('id', $id)->first();

        if (!$headRecord) {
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
            'contact' => $headRecord->contact ?? null,
            'email' => $headRecord->email,
            'profile_image' => $headRecord->profile_image,
        ];

        $unreadCount = $this->getUnreadNotificationCount('head', (int) $id);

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

    // Update employee profile
    public function updateEmployeeProfile(Request $request)
    {
        if ($request->session()->get('role') !== 'employee') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');

        $validated = $request->validate([
            'first_name' => 'required|string|max:50',
            'middle_name' => 'nullable|string|max:50',
            'last_name' => 'required|string|max:50',
            'suffix' => 'nullable|string|max:20',
            'dob' => 'nullable|date',
            'place_of_birth' => 'nullable|string|max:255',
            'contact' => 'nullable|string|max:20',
            'email' => ['required', 'email', Rule::unique('employees', 'email')->ignore($id)],
            'designation_id' => ['nullable', 'exists:designations,id'],
            'profile_image' => 'nullable|image|max:2048',
        ]);

        $currentEmployee = DB::table('employees')
            ->where('id', $id)
            ->select('contact', 'dob')
            ->first();

        $contactWasProvided = $request->exists('contact');
        $normalizedContact = isset($validated['contact'])
            ? trim((string) $validated['contact'])
            : null;
        $dobWasProvided = $request->exists('dob');
        $normalizedDob = $validated['dob'] ?? null;

        $update = [
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            // Save blank contact as empty string to satisfy NOT NULL db constraint.
            'contact' => $contactWasProvided
                ? ($normalizedContact ?? '')
                : ($currentEmployee->contact ?? ''),
            'email' => $validated['email'],
            'designation_id' => $validated['designation_id'] ?? null,
        ];

        if (Schema::hasColumn('employees', 'middle_name')) {
            $update['middle_name'] = $validated['middle_name'] ?? null;
        }

        if (Schema::hasColumn('employees', 'suffix')) {
            $update['suffix'] = $validated['suffix'] ?? null;
        }

        if (Schema::hasColumn('employees', 'dob')) {
            $update['dob'] = $dobWasProvided
                ? ($normalizedDob ?? ($currentEmployee->dob ?? null))
                : ($currentEmployee->dob ?? null);
        }

        if (Schema::hasColumn('employees', 'place_of_birth')) {
            $update['place_of_birth'] = $validated['place_of_birth'] ?? null;
        }

        if ($request->hasFile('profile_image')) {
            $file = $request->file('profile_image');
            $filename = 'emp_' . time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads'), $filename);
            $update['profile_image'] = 'uploads/' . $filename;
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

        if (!$h) {
            return redirect('/login');
        }

        $head = [
            'id' => $h->id,
            'first_name' => $h->first_name,
            'middle_name' => $h->middle_name ?? null,
            'last_name' => $h->last_name,
            'suffix' => $h->suffix ?? null,
            'dob' => $h->dob ?? null,
            'place_of_birth' => $h->place_of_birth ?? null,
            'department' => $h->department,
            'designation_id' => $h->designation_id ?? null,
            'contact' => $h->contact ?? null,
            'email' => $h->email,
            'profile_image' => $h->profile_image,
        ];

        // Get unread notifications count
        $unreadCount = $this->getUnreadNotificationCount('head', (int) $id);
        $headLinkedEmployeeIds = DB::table('employees')
            ->where('email', $h->email)
            ->pluck('id')
            ->map(fn ($value) => (int) $value)
            ->filter(fn ($value) => $value > 0)
            ->values();

        $categories = ['Human Resources', 'Budgeting', 'Accounting', 'Procurement'];

        $normalizeDepartment = function (?string $department) {
            $normalized = strtolower(trim((string) $department));

            if ($normalized === 'budget' || $normalized === 'budgeting') return 'Budgeting';
            if (str_contains($normalized, 'human resource') || $normalized === 'hr') return 'Human Resources';
            if (str_contains($normalized, 'account')) return 'Accounting';
            if (str_contains($normalized, 'procurement') || str_contains($normalized, 'supplies') || $normalized === 'supply') return 'Procurement';

            return trim((string) $department);
        };

        $pendingCountRows = DB::table('requests')
            ->select('department', DB::raw('COUNT(*) as total'))
            ->where('assigned_to', $id)
            ->where('assigned_role', 'head')
            ->where('status', 'pending')
            ->groupBy('department')
            ->get();

        $pendingCounts = [];
        foreach ($pendingCountRows as $row) {
            $departmentKey = $normalizeDepartment($row->department);
            if ($departmentKey === '') {
                continue;
            }

            $pendingCounts[$departmentKey] = ($pendingCounts[$departmentKey] ?? 0) + (int) $row->total;
        }

        $isProcurementHead = in_array(strtolower((string) $h->department), ['procurement', 'supplies']);
        $isBudgetHead = in_array(strtolower((string) $h->department), ['budget', 'budgeting']);
        $isAccountingHead = strtolower((string) $h->department) === 'accounting';
        $headLinkedEmployeeIds = DB::table('employees')
            ->where('email', $h->email)
            ->pluck('id')
            ->map(fn ($value) => (int) $value)
            ->filter(fn ($value) => $value > 0)
            ->values();
        $headEmailNormalized = strtolower(trim((string) ($h->email ?? '')));
        $markSubmittedByHeadRow = function ($row) use ($headEmailNormalized) {
            $mapped = (array) $row;
            $rowEmail = strtolower(trim((string) ($mapped['email'] ?? '')));
            $mapped['submitted_by_head'] = $headEmailNormalized !== '' && $rowEmail !== '' && $rowEmail === $headEmailNormalized;
            return $mapped;
        };

        if ($isProcurementHead) {
            $procurementPending = DB::table('procurement_requests')
                ->where('status', 'pending')
                ->count();

            if ($procurementPending > 0) {
                $pendingCounts['Procurement'] = $procurementPending;
            }
        }

        if ($isBudgetHead) {
            $budgetPending = DB::table('budget_requests')
                ->where('status', 'pending')
                ->count();

            if ($budgetPending > 0) {
                $pendingCounts['Budgeting'] = $budgetPending;
            }
        }

        if ($isAccountingHead) {
            $coafPending = DB::table('accounting_documents')
                ->where('document_type', 'coaf')
                ->whereIn('status', ['pending', 'submitted'])
                ->count();

            $conpcaPending = DB::table('conpca_documents')
                ->whereIn('status', ['pending', 'submitted'])
                ->count();

            $accountingPending = $coafPending + $conpcaPending;

            if ($accountingPending > 0) {
                $pendingCounts['Accounting'] = ($pendingCounts['Accounting'] ?? 0) + $accountingPending;
            }
        }

        $baseHeadQueue = DB::table('requests')
            ->where('assigned_to', $id)
            ->where('assigned_role', 'head')
            ->whereIn('status', ['pending', 'approved', 'rejected'])
            ->select('id', 'department', 'title', 'form_type', 'status', 'created_at', 'updated_at')
            ->orderByDesc('updated_at')
            ->get()
            ->map(function ($row) use ($normalizeDepartment) {
                return [
                    'id' => $row->id,
                    'request_source' => 'requests',
                    'department' => $normalizeDepartment($row->department),
                    'title' => $row->title,
                    'form_type' => $row->form_type,
                    'status' => strtolower((string) $row->status),
                    'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                ];
            });

        $procurementQueue = collect([]);
        if ($isProcurementHead) {
            $procurementQueue = DB::table('procurement_requests')
                ->whereIn('status', ['pending', 'approved', 'rejected'])
                ->select('id', 'title', DB::raw("'Procurement' as department"), DB::raw("'PR' as form_type"), 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    return [
                        'id' => $row->id,
                        'request_source' => 'procurement_requests',
                        'department' => $row->department,
                        'title' => $row->title,
                        'form_type' => $row->form_type,
                        'status' => strtolower((string) $row->status),
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                    ];
                });
        }

        $budgetQueue = collect([]);
        if ($isBudgetHead) {
            $budgetQueue = DB::table('budget_requests')
                ->whereIn('status', ['pending', 'approved', 'rejected'])
                ->select('id', DB::raw("'Budgeting' as department"), DB::raw("'Budget Request' as title"), DB::raw("'PCV' as form_type"), 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    return [
                        'id' => $row->id,
                        'request_source' => 'budget_requests',
                        'department' => $row->department,
                        'title' => $row->title,
                        'form_type' => $row->form_type,
                        'status' => strtolower((string) $row->status),
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                    ];
                });
        }

        $accountingQueue = collect([]);
        if ($isAccountingHead) {
            $coafQueue = DB::table('accounting_documents')
                ->where('document_type', 'coaf')
                ->whereIn('status', ['pending', 'submitted', 'approved', 'rejected'])
                ->select('id', 'document_type', 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    $normalizedStatus = strtolower((string) $row->status) === 'submitted' ? 'pending' : strtolower((string) $row->status);
                    $documentType = strtoupper((string) $row->document_type);

                    return [
                        'id' => $row->id,
                        'request_source' => 'accounting_documents',
                        'department' => 'Accounting',
                        'title' => $documentType !== '' ? "{$documentType} Document" : 'Accounting Document',
                        'form_type' => $documentType !== '' ? $documentType : 'Accounting',
                        'status' => $normalizedStatus,
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                    ];
                });

            $conpcaQueue = DB::table('conpca_documents')
                ->whereIn('status', ['pending', 'submitted', 'approved', 'rejected'])
                ->select('id', 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    $normalizedStatus = strtolower((string) $row->status) === 'submitted' ? 'pending' : strtolower((string) $row->status);

                    return [
                        'id' => $row->id,
                        'request_source' => 'conpca_documents',
                        'department' => 'Accounting',
                        'title' => 'CONPCA Document',
                        'form_type' => 'CONPCA',
                        'status' => $normalizedStatus,
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                    ];
                });

            $accountingQueue = $coafQueue
                ->concat($conpcaQueue)
                ->sortByDesc(function ($row) {
                    return strtotime($row['date'] ?? '');
                })
                ->values();
        }

        $submittedByHeadQueue = collect([]);

        if ($headLinkedEmployeeIds->isNotEmpty()) {
            $hrSubmittedByHead = DB::table('requests')
                ->whereIn('employee_id', $headLinkedEmployeeIds->all())
                ->whereIn('status', ['pending', 'approved', 'rejected', 'completed'])
                ->select('id', 'department', 'title', 'form_type', 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) use ($normalizeDepartment) {
                    $normalizedStatus = strtolower((string) $row->status);
                    if ($normalizedStatus === 'completed') {
                        $normalizedStatus = 'approved';
                    }

                    return [
                        'id' => $row->id,
                        'request_source' => 'requests',
                        'department' => $normalizeDepartment($row->department),
                        'title' => $row->title,
                        'form_type' => $row->form_type,
                        'status' => $normalizedStatus,
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                        'submitted_by_head' => true,
                    ];
                });

            $procurementSubmittedByHead = DB::table('procurement_requests')
                ->whereIn('employee_id', $headLinkedEmployeeIds->all())
                ->whereIn('status', ['pending', 'approved', 'rejected'])
                ->select('id', 'title', DB::raw("'Procurement' as department"), DB::raw("'PR' as form_type"), 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    return [
                        'id' => $row->id,
                        'request_source' => 'procurement_requests',
                        'department' => $row->department,
                        'title' => $row->title,
                        'form_type' => $row->form_type,
                        'status' => strtolower((string) $row->status),
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                        'submitted_by_head' => true,
                    ];
                });

            $budgetSubmittedByHead = DB::table('budget_requests')
                ->whereIn('user_id', $headLinkedEmployeeIds->all())
                ->whereIn('status', ['pending', 'approved', 'rejected', 'liquidated'])
                ->select('id', DB::raw("'Budgeting' as department"), DB::raw("'Budget Request' as title"), DB::raw("'PCV' as form_type"), 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    return [
                        'id' => $row->id,
                        'request_source' => 'budget_requests',
                        'department' => $row->department,
                        'title' => $row->title,
                        'form_type' => $row->form_type,
                        'status' => strtolower((string) $row->status),
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                        'submitted_by_head' => true,
                    ];
                });

            $coafSubmittedByHead = DB::table('accounting_documents')
                ->where('document_type', 'coaf')
                ->whereIn('user_id', $headLinkedEmployeeIds->all())
                ->whereIn('status', ['pending', 'submitted', 'approved', 'rejected'])
                ->select('id', 'document_type', 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    $normalizedStatus = strtolower((string) $row->status);
                    if ($normalizedStatus === 'submitted') {
                        $normalizedStatus = 'pending';
                    }

                    $documentType = strtoupper((string) $row->document_type);

                    return [
                        'id' => $row->id,
                        'request_source' => 'accounting_documents',
                        'department' => 'Accounting',
                        'title' => $documentType !== '' ? "{$documentType} Document" : 'Accounting Document',
                        'form_type' => $documentType !== '' ? $documentType : 'Accounting',
                        'status' => $normalizedStatus,
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                        'submitted_by_head' => true,
                    ];
                });

            $conpcaSubmittedByHead = DB::table('conpca_documents')
                ->whereIn('user_id', $headLinkedEmployeeIds->all())
                ->whereIn('status', ['pending', 'submitted', 'approved', 'rejected'])
                ->select('id', 'status', 'created_at', 'updated_at')
                ->orderByDesc('updated_at')
                ->get()
                ->map(function ($row) {
                    $normalizedStatus = strtolower((string) $row->status);
                    if ($normalizedStatus === 'submitted') {
                        $normalizedStatus = 'pending';
                    }

                    return [
                        'id' => $row->id,
                        'request_source' => 'conpca_documents',
                        'department' => 'Accounting',
                        'title' => 'CONPCA Document',
                        'form_type' => 'CONPCA',
                        'status' => $normalizedStatus,
                        'date' => date('M d, Y', strtotime($row->updated_at ?? $row->created_at)),
                        'submitted_by_head' => true,
                    ];
                });

            $submittedByHeadQueue = $hrSubmittedByHead
                ->concat($procurementSubmittedByHead)
                ->concat($budgetSubmittedByHead)
                ->concat($coafSubmittedByHead)
                ->concat($conpcaSubmittedByHead)
                ->values();
        }

        $headQueue = $baseHeadQueue
            ->concat($procurementQueue)
            ->concat($budgetQueue)
            ->concat($accountingQueue)
            ->concat($submittedByHeadQueue)
            ->unique(function ($row) {
                $source = (string) ($row['request_source'] ?? 'requests');
                $idValue = (string) ($row['id'] ?? '');
                return $source . ':' . $idValue;
            })
            ->values();

        $pendingQueue = $headQueue
            ->where('status', 'pending')
            ->groupBy('department')
            ->map(function ($requests) {
                return collect($requests)->values();
            })
            ->toArray();

        $approvedQueue = $headQueue
            ->where('status', 'approved')
            ->groupBy('department')
            ->map(function ($requests) {
                return collect($requests)->values();
            })
            ->toArray();

        $rejectedQueue = $headQueue
            ->where('status', 'rejected')
            ->groupBy('department')
            ->map(function ($requests) {
                return collect($requests)->values();
            })
            ->toArray();

        $liquidatedQueue = $headQueue
            ->where('status', 'liquidated')
            ->groupBy('department')
            ->map(function ($requests) {
                return collect($requests)->values();
            })
            ->toArray();

        return Inertia::render('HeadDashboard', [
            'head' => $head,
            'unreadNotifications' => $unreadCount,
            'categories' => $categories,
            'pendingCounts' => $pendingCounts,
            'pendingQueue' => $pendingQueue,
            'approvedQueue' => $approvedQueue,
            'rejectedQueue' => $rejectedQueue,
            'liquidatedQueue' => $liquidatedQueue,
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
            'middle_name' => 'nullable|string|max:50',
            'last_name' => 'required|string|max:50',
            'suffix' => 'nullable|string|max:20',
            'dob' => 'nullable|date',
            'place_of_birth' => 'nullable|string|max:255',
            'contact' => 'nullable|string|max:20',
            'email' => ['required', 'email', Rule::unique('heads', 'email')->ignore($id)],
            'designation_id' => ['nullable', 'exists:designations,id'],
            'profile_image' => 'nullable|image|max:2048',
        ]);

        $currentHead = DB::table('heads')
            ->where('id', $id)
            ->select('contact', 'dob')
            ->first();

        $contactWasProvided = $request->exists('contact');
        $normalizedContact = isset($validated['contact'])
            ? trim((string) $validated['contact'])
            : null;
        $dobWasProvided = $request->exists('dob');
        $normalizedDob = $validated['dob'] ?? null;

        $update = [
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            // Save blank contact as empty string to satisfy NOT NULL db constraint.
            'contact' => $contactWasProvided
                ? ($normalizedContact ?? '')
                : ($currentHead->contact ?? ''),
            'email' => $validated['email'],
            'designation_id' => $validated['designation_id'] ?? null,
        ];

        if (Schema::hasColumn('heads', 'middle_name')) {
            $update['middle_name'] = $validated['middle_name'] ?? null;
        }

        if (Schema::hasColumn('heads', 'suffix')) {
            $update['suffix'] = $validated['suffix'] ?? null;
        }

        if (Schema::hasColumn('heads', 'dob')) {
            $update['dob'] = $dobWasProvided ? $normalizedDob : ($currentHead->dob ?? null);
        }

        if (Schema::hasColumn('heads', 'place_of_birth')) {
            $update['place_of_birth'] = $validated['place_of_birth'] ?? null;
        }

        if ($request->hasFile('profile_image')) {
            $file = $request->file('profile_image');
            $filename = 'head_' . time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $file->move(public_path('uploads'), $filename);
            $update['profile_image'] = 'uploads/' . $filename;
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

        if (!$h) {
            return redirect('/login');
        }

        $head = [
            'id' => $h->id,
            'first_name' => $h->first_name,
            'middle_name' => $h->middle_name ?? null,
            'last_name' => $h->last_name,
            'suffix' => $h->suffix ?? null,
            'dob' => $h->dob ?? null,
            'place_of_birth' => $h->place_of_birth ?? null,
            'email' => $h->email,
            'contact' => $h->contact ?? null,
            'profile_image' => $h->profile_image,
            'department' => $h->department,
        ];

        // Map department names to form types for filtering
        $departmentFormTypeMap = [
            'Human Resources' => 'Human Resources',
            'Accounting' => 'Accounting',
            'Budgeting' => 'Budgeting',
            'Procurement' => 'Procurement',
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
            $generalRequestsQuery->where(function ($query) use ($headDepartment, $departmentFormTypeMap) {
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

        if (!$h) {
            return redirect('/login');
        }

        $head = [
            'id' => $h->id,
            'first_name' => $h->first_name,
            'middle_name' => $h->middle_name ?? null,
            'last_name' => $h->last_name,
            'suffix' => $h->suffix ?? null,
            'dob' => $h->dob ?? null,
            'place_of_birth' => $h->place_of_birth ?? null,
            'email' => $h->email,
            'contact' => $h->contact ?? null,
            'profile_image' => $h->profile_image,
            'department' => $h->department,
        ];

        // Get unread notifications count
        $unreadCount = $this->getUnreadNotificationCount('head', (int) $id);
        $headLinkedEmployeeIds = DB::table('employees')
            ->where('email', $h->email)
            ->pluck('id')
            ->map(fn ($value) => (int) $value)
            ->filter(fn ($value) => $value > 0)
            ->values();

        $headEmailNormalized = strtolower(trim((string) ($h->email ?? '')));
        $markSubmittedByHeadRow = function ($row) use ($headEmailNormalized) {
            $mapped = (array) $row;
            $rowEmail = strtolower(trim((string) ($mapped['email'] ?? '')));
            $mapped['submitted_by_head'] = $headEmailNormalized !== '' && $rowEmail !== '' && $rowEmail === $headEmailNormalized;
            return $mapped;
        };

        $isProcurementDepartment = in_array($h->department, ['Procurement', 'Supplies']);

        $excludeProcurementFormsFromRequests = function ($query) {
            $query->where(function ($nested) {
                $nested
                    ->whereRaw("LOWER(TRIM(COALESCE(requests.form_type, ''))) NOT IN ('pr', 'rfq', 'aoq', 'procurement request')")
                    ->whereRaw("LOWER(TRIM(COALESCE(requests.title, ''))) NOT IN ('purchase request', 'request for quotation')");
            });
        };

        // Get HR requests assigned to this head
        $hrPendingRequests = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.assigned_to', $id)
            ->where('requests.assigned_role', 'head')
            ->where('requests.status', 'pending')
            ->when($isProcurementDepartment, $excludeProcurementFormsFromRequests)
            ->select('requests.*', 'employees.first_name', 'employees.last_name', 'employees.email', DB::raw("'requests' as request_source"), DB::raw("CONCAT('hr-', requests.id) as row_uid"))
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
            ->when($isProcurementDepartment, $excludeProcurementFormsFromRequests)
            ->select('requests.*', 'employees.first_name', 'employees.last_name', 'employees.email', DB::raw("'requests' as request_source"), DB::raw("CONCAT('hr-', requests.id) as row_uid"))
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
            ->when($isProcurementDepartment, $excludeProcurementFormsFromRequests)
            ->select('requests.*', 'employees.first_name', 'employees.last_name', 'employees.email', DB::raw("'requests' as request_source"), DB::raw("CONCAT('hr-', requests.id) as row_uid"))
            ->orderBy('requests.updated_at', 'desc')
            ->get()
            ->map(function ($req) {
                return (array) $req;
            });

        // Get procurement requests if this is a procurement head
        $procurementPendingRequests = [];
        $procurementApprovedRequests = [];
        $procurementRejectedRequests = [];
        $rfqPendingRequests = collect([]);
        $rfqApprovedRequests = collect([]);
        $rfqRejectedRequests = collect([]);

        if ($isProcurementDepartment) {
            $procurementPendingRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->where('procurement_requests.status', 'pending')
                ->select(
                    'procurement_requests.*',
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    DB::raw("'procurement_requests' as request_source"),
                    DB::raw("CONCAT('pr-', procurement_requests.id) as row_uid")
                )
                ->orderBy('procurement_requests.created_at', 'desc')
                ->get()
                ->map($markSubmittedByHeadRow);

            $procurementApprovedRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->where('procurement_requests.status', 'approved')
                ->select(
                    'procurement_requests.*',
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    DB::raw("'procurement_requests' as request_source"),
                    DB::raw("CONCAT('pr-', procurement_requests.id) as row_uid")
                )
                ->orderBy('procurement_requests.updated_at', 'desc')
                ->get()
                ->map($markSubmittedByHeadRow);

            $procurementRejectedRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->where('procurement_requests.status', 'rejected')
                ->select(
                    'procurement_requests.*',
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    DB::raw("'procurement_requests' as request_source"),
                    DB::raw("CONCAT('pr-', procurement_requests.id) as row_uid")
                )
                ->orderBy('procurement_requests.updated_at', 'desc')
                ->get()
                ->map($markSubmittedByHeadRow);

            $rfqPendingRequests = DB::table('rfq')
                ->join('employees', 'rfq.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->leftJoin('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
                ->where('rfq.status', 'pending')
                ->select(
                    'rfq.id',
                    'rfq.status',
                    'rfq.form_data',
                    'rfq.created_at as submitted_at',
                    'rfq.updated_at',
                    'rfq.rfq_number',
                    'rfq.rejection_reason',
                    'rfq.procurement_request_id',
                    DB::raw("'RFQ' as form_type"),
                    DB::raw("'Procurement' as department"),
                    DB::raw("'Request for Quotation' as title"),
                    DB::raw("'rfq' as request_source"),
                    DB::raw("CONCAT('rfq-', rfq.id) as row_uid"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    'procurement_requests.pr_number'
                )
                ->orderBy('rfq.created_at', 'desc')
                ->get()
                ->map($markSubmittedByHeadRow);

            $rfqApprovedRequests = DB::table('rfq')
                ->join('employees', 'rfq.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->leftJoin('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
                ->where('rfq.status', 'approved')
                ->select(
                    'rfq.id',
                    'rfq.status',
                    'rfq.form_data',
                    'rfq.created_at as submitted_at',
                    'rfq.updated_at',
                    'rfq.rfq_number',
                    'rfq.rejection_reason',
                    'rfq.procurement_request_id',
                    DB::raw("'RFQ' as form_type"),
                    DB::raw("'Procurement' as department"),
                    DB::raw("'Request for Quotation' as title"),
                    DB::raw("'rfq' as request_source"),
                    DB::raw("CONCAT('rfq-', rfq.id) as row_uid"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    'procurement_requests.pr_number'
                )
                ->orderBy('rfq.updated_at', 'desc')
                ->get()
                ->map($markSubmittedByHeadRow);

            $rfqRejectedRequests = DB::table('rfq')
                ->join('employees', 'rfq.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->leftJoin('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
                ->where('rfq.status', 'rejected')
                ->select(
                    'rfq.id',
                    'rfq.status',
                    'rfq.form_data',
                    'rfq.created_at as submitted_at',
                    'rfq.updated_at',
                    'rfq.rfq_number',
                    'rfq.rejection_reason',
                    'rfq.procurement_request_id',
                    DB::raw("'RFQ' as form_type"),
                    DB::raw("'Procurement' as department"),
                    DB::raw("'Request for Quotation' as title"),
                    DB::raw("'rfq' as request_source"),
                    DB::raw("CONCAT('rfq-', rfq.id) as row_uid"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    'procurement_requests.pr_number'
                )
                ->orderBy('rfq.updated_at', 'desc')
                ->get()
                ->map($markSubmittedByHeadRow);

            $procurementPendingRequests = collect($procurementPendingRequests)
                ->concat($rfqPendingRequests)
                ->sortByDesc(function ($requestRow) {
                    return $requestRow['submitted_at'] ?? $requestRow['created_at'] ?? null;
                })
                ->values();

            $procurementApprovedRequests = collect($procurementApprovedRequests)
                ->concat($rfqApprovedRequests)
                ->sortByDesc(function ($requestRow) {
                    return $requestRow['updated_at'] ?? $requestRow['submitted_at'] ?? $requestRow['created_at'] ?? null;
                })
                ->values();

            $procurementRejectedRequests = collect($procurementRejectedRequests)
                ->concat($rfqRejectedRequests)
                ->sortByDesc(function ($requestRow) {
                    return $requestRow['updated_at'] ?? $requestRow['submitted_at'] ?? $requestRow['created_at'] ?? null;
                })
                ->values();
        }

        // Get budget requests if this is a budget head
        $budgetPendingRequests = [];
        $budgetApprovedRequests = [];
        $budgetRejectedRequests = [];

        if (in_array($h->department, ['Budget', 'Budgeting'])) {
            $budgetPendingRequests = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'pending')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.requested_by_name',
                    'budget_requests.status',
                    'budget_requests.created_at as submitted_at',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget' as department"),
                    DB::raw("'budget_requests' as request_source"),
                    DB::raw("CONCAT('pcv-', budget_requests.id) as row_uid"),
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
                    'budget_requests.requested_by_name',
                    'budget_requests.status',
                    'budget_requests.created_at as date',
                    'budget_requests.updated_at',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget PCV' as title"),
                    DB::raw("'Budget' as department"),
                    DB::raw("'budget_requests' as request_source"),
                    DB::raw("CONCAT('pcv-', budget_requests.id) as row_uid"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('budget_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $budgetRejectedRequests = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'rejected')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.requested_by_name',
                    'budget_requests.status',
                    'budget_requests.created_at as date',
                    'budget_requests.rejection_reason',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget PCV' as title"),
                    DB::raw("'Budget' as department"),
                    DB::raw("'budget_requests' as request_source"),
                    DB::raw("CONCAT('pcv-', budget_requests.id) as row_uid"),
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

        if (in_array($h->department, ['Budget', 'Budgeting'])) {
            $budgetLiquidations = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'liquidated')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.requested_by_name',
                    'budget_requests.status',
                    'budget_requests.updated_at',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget' as department"),
                    DB::raw("'budget_requests' as request_source"),
                    DB::raw("CONCAT('pcv-', budget_requests.id) as row_uid"),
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

        // Get accounting documents if this is an accounting head
        $accountingPendingRequests = [];
        $accountingApprovedRequests = [];
        $accountingRejectedRequests = [];

        if ($h->department === 'Accounting') {
            $accountingPendingRequests = DB::table('accounting_documents')
                ->leftJoin('employees', 'accounting_documents.user_id', '=', 'employees.id')
                ->leftJoin('heads', 'accounting_documents.user_id', '=', 'heads.id')
                ->where('accounting_documents.document_type', 'coaf')
                ->whereIn('accounting_documents.status', ['pending', 'submitted'])
                ->select(
                    'accounting_documents.id',
                    DB::raw("CASE WHEN accounting_documents.status = 'submitted' THEN 'pending' ELSE accounting_documents.status END as status"),
                    'accounting_documents.document_type',
                    'accounting_documents.created_at as submitted_at',
                    'accounting_documents.updated_at',
                    'accounting_documents.coaf_date',
                    'accounting_documents.coaf_procurement_description',
                    'accounting_documents.coaf_total_amount',
                    'accounting_documents.coaf_issued_date',
                    DB::raw("NULL as cnpca_employee_name"),
                    DB::raw("NULL as cnpca_employee_position"),
                    DB::raw("NULL as cnpca_issued_date"),
                    DB::raw("NULL as cnpca_signatory_name"),
                    DB::raw("NULL as cnpca_signatory_position"),
                    DB::raw("NULL as cnpca_issued_place"),
                    DB::raw("NULL as coaf_signatory_name"),
                    DB::raw("NULL as coaf_signatory_position"),
                    'accounting_documents.approval_notes',
                    'accounting_documents.rejection_reason',
                    DB::raw("'accounting_documents' as request_source"),
                    DB::raw("'COAF Document' as form_type"),
                    DB::raw("'Accounting' as department"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                    DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                )
                ->orderBy('accounting_documents.created_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $accountingApprovedRequests = DB::table('accounting_documents')
                ->leftJoin('employees', 'accounting_documents.user_id', '=', 'employees.id')
                ->leftJoin('heads', 'accounting_documents.user_id', '=', 'heads.id')
                ->where('accounting_documents.document_type', 'coaf')
                ->where('accounting_documents.status', 'approved')
                ->select(
                    'accounting_documents.id',
                    'accounting_documents.status',
                    'accounting_documents.document_type',
                    'accounting_documents.created_at as submitted_at',
                    'accounting_documents.updated_at',
                    'accounting_documents.coaf_date',
                    'accounting_documents.coaf_procurement_description',
                    'accounting_documents.coaf_total_amount',
                    'accounting_documents.coaf_issued_date',
                    DB::raw("NULL as cnpca_employee_name"),
                    DB::raw("NULL as cnpca_employee_position"),
                    DB::raw("NULL as cnpca_issued_date"),
                    DB::raw("NULL as cnpca_signatory_name"),
                    DB::raw("NULL as cnpca_signatory_position"),
                    DB::raw("NULL as cnpca_issued_place"),
                    DB::raw("NULL as coaf_signatory_name"),
                    DB::raw("NULL as coaf_signatory_position"),
                    'accounting_documents.approval_notes',
                    'accounting_documents.rejection_reason',
                    DB::raw("'accounting_documents' as request_source"),
                    DB::raw("'COAF Document' as form_type"),
                    DB::raw("'Accounting' as department"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                    DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                )
                ->orderBy('accounting_documents.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $accountingRejectedRequests = DB::table('accounting_documents')
                ->leftJoin('employees', 'accounting_documents.user_id', '=', 'employees.id')
                ->leftJoin('heads', 'accounting_documents.user_id', '=', 'heads.id')
                ->where('accounting_documents.document_type', 'coaf')
                ->where('accounting_documents.status', 'rejected')
                ->select(
                    'accounting_documents.id',
                    'accounting_documents.status',
                    'accounting_documents.document_type',
                    'accounting_documents.created_at as submitted_at',
                    'accounting_documents.updated_at',
                    'accounting_documents.coaf_date',
                    'accounting_documents.coaf_procurement_description',
                    'accounting_documents.coaf_total_amount',
                    'accounting_documents.coaf_issued_date',
                    DB::raw("NULL as cnpca_employee_name"),
                    DB::raw("NULL as cnpca_employee_position"),
                    DB::raw("NULL as cnpca_issued_date"),
                    DB::raw("NULL as cnpca_signatory_name"),
                    DB::raw("NULL as cnpca_signatory_position"),
                    DB::raw("NULL as cnpca_issued_place"),
                    DB::raw("NULL as coaf_signatory_name"),
                    DB::raw("NULL as coaf_signatory_position"),
                    'accounting_documents.approval_notes',
                    'accounting_documents.rejection_reason',
                    DB::raw("'accounting_documents' as request_source"),
                    DB::raw("'COAF Document' as form_type"),
                    DB::raw("'Accounting' as department"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                    DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                )
                ->orderBy('accounting_documents.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            if (Schema::hasTable('conpca_documents')) {
                $conpcaPendingRequests = DB::table('conpca_documents')
                    ->leftJoin('employees', 'conpca_documents.user_id', '=', 'employees.id')
                    ->leftJoin('heads', 'conpca_documents.user_id', '=', 'heads.id')
                    ->whereIn('conpca_documents.status', ['pending', 'submitted'])
                    ->select(
                        'conpca_documents.id',
                        DB::raw("CASE WHEN conpca_documents.status = 'submitted' THEN 'pending' ELSE conpca_documents.status END as status"),
                        DB::raw("'conpca' as document_type"),
                        'conpca_documents.created_at as submitted_at',
                        'conpca_documents.updated_at',
                        DB::raw("NULL as coaf_date"),
                        DB::raw("NULL as coaf_procurement_description"),
                        DB::raw("NULL as coaf_total_amount"),
                        DB::raw("NULL as coaf_issued_date"),
                        DB::raw("conpca_documents.employee_name as cnpca_employee_name"),
                        DB::raw("conpca_documents.employee_position as cnpca_employee_position"),
                        DB::raw("conpca_documents.issued_date as cnpca_issued_date"),
                        DB::raw("conpca_documents.signatory_name as cnpca_signatory_name"),
                        DB::raw("conpca_documents.signatory_position as cnpca_signatory_position"),
                        DB::raw("conpca_documents.issued_place as cnpca_issued_place"),
                        DB::raw("NULL as coaf_signatory_name"),
                        DB::raw("NULL as coaf_signatory_position"),
                        'conpca_documents.approval_notes',
                        'conpca_documents.rejection_reason',
                        DB::raw("'conpca_documents' as request_source"),
                        DB::raw("'CONPCA Document' as form_type"),
                        DB::raw("'Accounting' as department"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                        DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                    )
                    ->orderBy('conpca_documents.created_at', 'desc')
                    ->get()
                    ->map(function ($req) {
                        return (array) $req;
                    });

                $conpcaApprovedRequests = DB::table('conpca_documents')
                    ->leftJoin('employees', 'conpca_documents.user_id', '=', 'employees.id')
                    ->leftJoin('heads', 'conpca_documents.user_id', '=', 'heads.id')
                    ->where('conpca_documents.status', 'approved')
                    ->select(
                        'conpca_documents.id',
                        'conpca_documents.status',
                        DB::raw("'conpca' as document_type"),
                        'conpca_documents.created_at as submitted_at',
                        'conpca_documents.updated_at',
                        DB::raw("NULL as coaf_date"),
                        DB::raw("NULL as coaf_procurement_description"),
                        DB::raw("NULL as coaf_total_amount"),
                        DB::raw("NULL as coaf_issued_date"),
                        DB::raw("conpca_documents.employee_name as cnpca_employee_name"),
                        DB::raw("conpca_documents.employee_position as cnpca_employee_position"),
                        DB::raw("conpca_documents.issued_date as cnpca_issued_date"),
                        DB::raw("conpca_documents.signatory_name as cnpca_signatory_name"),
                        DB::raw("conpca_documents.signatory_position as cnpca_signatory_position"),
                        DB::raw("conpca_documents.issued_place as cnpca_issued_place"),
                        DB::raw("NULL as coaf_signatory_name"),
                        DB::raw("NULL as coaf_signatory_position"),
                        'conpca_documents.approval_notes',
                        'conpca_documents.rejection_reason',
                        DB::raw("'conpca_documents' as request_source"),
                        DB::raw("'CONPCA Document' as form_type"),
                        DB::raw("'Accounting' as department"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                        DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                    )
                    ->orderBy('conpca_documents.updated_at', 'desc')
                    ->get()
                    ->map(function ($req) {
                        return (array) $req;
                    });

                $conpcaRejectedRequests = DB::table('conpca_documents')
                    ->leftJoin('employees', 'conpca_documents.user_id', '=', 'employees.id')
                    ->leftJoin('heads', 'conpca_documents.user_id', '=', 'heads.id')
                    ->where('conpca_documents.status', 'rejected')
                    ->select(
                        'conpca_documents.id',
                        'conpca_documents.status',
                        DB::raw("'conpca' as document_type"),
                        'conpca_documents.created_at as submitted_at',
                        'conpca_documents.updated_at',
                        DB::raw("NULL as coaf_date"),
                        DB::raw("NULL as coaf_procurement_description"),
                        DB::raw("NULL as coaf_total_amount"),
                        DB::raw("NULL as coaf_issued_date"),
                        DB::raw("conpca_documents.employee_name as cnpca_employee_name"),
                        DB::raw("conpca_documents.employee_position as cnpca_employee_position"),
                        DB::raw("conpca_documents.issued_date as cnpca_issued_date"),
                        DB::raw("conpca_documents.signatory_name as cnpca_signatory_name"),
                        DB::raw("conpca_documents.signatory_position as cnpca_signatory_position"),
                        DB::raw("conpca_documents.issued_place as cnpca_issued_place"),
                        DB::raw("NULL as coaf_signatory_name"),
                        DB::raw("NULL as coaf_signatory_position"),
                        'conpca_documents.approval_notes',
                        'conpca_documents.rejection_reason',
                        DB::raw("'conpca_documents' as request_source"),
                        DB::raw("'CONPCA Document' as form_type"),
                        DB::raw("'Accounting' as department"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                        DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                    )
                    ->orderBy('conpca_documents.updated_at', 'desc')
                    ->get()
                    ->map(function ($req) {
                        return (array) $req;
                    });

                $accountingPendingRequests = collect($accountingPendingRequests)->concat($conpcaPendingRequests)->values();
                $accountingApprovedRequests = collect($accountingApprovedRequests)->concat($conpcaApprovedRequests)->values();
                $accountingRejectedRequests = collect($accountingRejectedRequests)->concat($conpcaRejectedRequests)->values();
            }
        }

        $submittedByHeadPendingRequests = collect([]);
        $submittedByHeadApprovedRequests = collect([]);
        $submittedByHeadRejectedRequests = collect([]);
        $submittedByHeadLiquidations = collect([]);

        if ($headLinkedEmployeeIds->isNotEmpty()) {
            $headHrRequests = DB::table('requests')
                ->join('employees', 'requests.employee_id', '=', 'employees.id')
                ->whereIn('requests.employee_id', $headLinkedEmployeeIds->all())
                ->whereIn('requests.status', ['pending', 'approved', 'completed', 'rejected'])
                ->select('requests.*', 'employees.first_name', 'employees.last_name', 'employees.email', DB::raw("'requests' as request_source"), DB::raw("CONCAT('hr-', requests.id) as row_uid"))
                ->orderBy('requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    $row = (array) $req;
                    if (($row['status'] ?? null) === 'completed') {
                        $row['status'] = 'approved';
                    }
                    return $row;
                });

            $headProcurementRequests = DB::table('procurement_requests')
                ->join('employees', 'procurement_requests.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->whereIn('procurement_requests.employee_id', $headLinkedEmployeeIds->all())
                ->whereIn('procurement_requests.status', ['pending', 'approved', 'rejected'])
                ->select(
                    'procurement_requests.*',
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    DB::raw("'procurement_requests' as request_source"),
                    DB::raw("CONCAT('pr-', procurement_requests.id) as row_uid")
                )
                ->orderBy('procurement_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $headRfqRequests = DB::table('rfq')
                ->join('employees', 'rfq.employee_id', '=', 'employees.id')
                ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
                ->leftJoin('procurement_requests', 'rfq.procurement_request_id', '=', 'procurement_requests.id')
                ->whereIn('rfq.employee_id', $headLinkedEmployeeIds->all())
                ->whereIn('rfq.status', ['pending', 'approved', 'rejected'])
                ->select(
                    'rfq.id',
                    'rfq.status',
                    'rfq.form_data',
                    'rfq.created_at as submitted_at',
                    'rfq.updated_at',
                    'rfq.rfq_number',
                    'rfq.rejection_reason',
                    'rfq.procurement_request_id',
                    DB::raw("'RFQ' as form_type"),
                    DB::raw("'Procurement' as department"),
                    DB::raw("'Request for Quotation' as title"),
                    DB::raw("'rfq' as request_source"),
                    DB::raw("CONCAT('rfq-', rfq.id) as row_uid"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email',
                    DB::raw("COALESCE(designations.name, '') as designation_name"),
                    'procurement_requests.pr_number'
                )
                ->orderBy('rfq.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $headBudgetRequests = DB::table('budget_requests')
                ->join('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->whereIn('budget_requests.user_id', $headLinkedEmployeeIds->all())
                ->whereIn('budget_requests.status', ['pending', 'approved', 'rejected', 'liquidated'])
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.requested_by_name',
                    'budget_requests.status',
                    'budget_requests.created_at as date',
                    'budget_requests.updated_at',
                    'budget_requests.rejection_reason',
                    DB::raw("'Budget PCV' as form_type"),
                    DB::raw("'Budget PCV' as title"),
                    DB::raw("'Budget' as department"),
                    DB::raw("'budget_requests' as request_source"),
                    DB::raw("CONCAT('pcv-', budget_requests.id) as row_uid"),
                    'employees.first_name',
                    'employees.last_name',
                    'employees.email'
                )
                ->orderBy('budget_requests.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $headAccountingRequests = DB::table('accounting_documents')
                ->leftJoin('employees', 'accounting_documents.user_id', '=', 'employees.id')
                ->leftJoin('heads', 'accounting_documents.user_id', '=', 'heads.id')
                ->where('accounting_documents.document_type', 'coaf')
                ->whereIn('accounting_documents.user_id', $headLinkedEmployeeIds->all())
                ->whereIn('accounting_documents.status', ['pending', 'submitted', 'approved', 'rejected'])
                ->select(
                    'accounting_documents.id',
                    DB::raw("CASE WHEN accounting_documents.status = 'submitted' THEN 'pending' ELSE accounting_documents.status END as status"),
                    'accounting_documents.document_type',
                    'accounting_documents.created_at as submitted_at',
                    'accounting_documents.updated_at',
                    'accounting_documents.coaf_date',
                    'accounting_documents.coaf_procurement_description',
                    'accounting_documents.coaf_total_amount',
                    'accounting_documents.coaf_issued_date',
                    DB::raw("NULL as cnpca_employee_name"),
                    DB::raw("NULL as cnpca_employee_position"),
                    DB::raw("NULL as cnpca_issued_date"),
                    DB::raw("NULL as cnpca_signatory_name"),
                    DB::raw("NULL as cnpca_signatory_position"),
                    DB::raw("NULL as cnpca_issued_place"),
                    DB::raw("NULL as coaf_signatory_name"),
                    DB::raw("NULL as coaf_signatory_position"),
                    'accounting_documents.approval_notes',
                    'accounting_documents.rejection_reason',
                    DB::raw("'accounting_documents' as request_source"),
                    DB::raw("'COAF Document' as form_type"),
                    DB::raw("'Accounting' as department"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                    DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                    DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                )
                ->orderBy('accounting_documents.updated_at', 'desc')
                ->get()
                ->map(function ($req) {
                    return (array) $req;
                });

            $headConpcaRequests = collect([]);
            if (Schema::hasTable('conpca_documents')) {
                $headConpcaRequests = DB::table('conpca_documents')
                    ->leftJoin('employees', 'conpca_documents.user_id', '=', 'employees.id')
                    ->leftJoin('heads', 'conpca_documents.user_id', '=', 'heads.id')
                    ->whereIn('conpca_documents.user_id', $headLinkedEmployeeIds->all())
                    ->whereIn('conpca_documents.status', ['pending', 'submitted', 'approved', 'rejected'])
                    ->select(
                        'conpca_documents.id',
                        DB::raw("CASE WHEN conpca_documents.status = 'submitted' THEN 'pending' ELSE conpca_documents.status END as status"),
                        DB::raw("'conpca' as document_type"),
                        'conpca_documents.created_at as submitted_at',
                        'conpca_documents.updated_at',
                        DB::raw("NULL as coaf_date"),
                        DB::raw("NULL as coaf_procurement_description"),
                        DB::raw("NULL as coaf_total_amount"),
                        DB::raw("NULL as coaf_issued_date"),
                        DB::raw("conpca_documents.employee_name as cnpca_employee_name"),
                        DB::raw("conpca_documents.employee_position as cnpca_employee_position"),
                        DB::raw("conpca_documents.issued_date as cnpca_issued_date"),
                        DB::raw("conpca_documents.signatory_name as cnpca_signatory_name"),
                        DB::raw("conpca_documents.signatory_position as cnpca_signatory_position"),
                        DB::raw("conpca_documents.issued_place as cnpca_issued_place"),
                        DB::raw("NULL as coaf_signatory_name"),
                        DB::raw("NULL as coaf_signatory_position"),
                        'conpca_documents.approval_notes',
                        'conpca_documents.rejection_reason',
                        DB::raw("'conpca_documents' as request_source"),
                        DB::raw("'CONPCA Document' as form_type"),
                        DB::raw("'Accounting' as department"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.first_name ELSE COALESCE(employees.first_name, heads.first_name) END as first_name"),
                        DB::raw("CASE WHEN employees.id IS NOT NULL AND LOWER(TRIM(COALESCE(employees.first_name, ''))) = 'employee' AND LOWER(TRIM(COALESCE(employees.last_name, ''))) = 'employee' AND heads.id IS NOT NULL THEN heads.last_name ELSE COALESCE(employees.last_name, heads.last_name) END as last_name"),
                        DB::raw("COALESCE(NULLIF(employees.email, ''), heads.email) as email")
                    )
                    ->orderBy('conpca_documents.updated_at', 'desc')
                    ->get()
                    ->map(function ($req) {
                        return (array) $req;
                    });
            }

            $headSubmittedRequests = collect([])
                ->concat($headHrRequests)
                ->concat($headProcurementRequests)
                ->concat($headRfqRequests)
                ->concat($headBudgetRequests)
                ->concat($headAccountingRequests)
                ->concat($headConpcaRequests)
                ->map(function ($row) {
                    $row = (array) $row;
                    $row['submitted_by_head'] = true;
                    return $row;
                });

            $submittedByHeadPendingRequests = $headSubmittedRequests->where('status', 'pending')->values();
            $submittedByHeadApprovedRequests = $headSubmittedRequests->where('status', 'approved')->values();
            $submittedByHeadRejectedRequests = $headSubmittedRequests->where('status', 'rejected')->values();
            $submittedByHeadLiquidations = $headSubmittedRequests->where('status', 'liquidated')->values();
        }

        // Merge HR, procurement and budget requests
        $pendingRequests = array_merge(
            $hrPendingRequests->toArray(),
            $procurementPendingRequests instanceof \Illuminate\Support\Collection ? $procurementPendingRequests->toArray() : $procurementPendingRequests,
            $budgetPendingRequests instanceof \Illuminate\Support\Collection ? $budgetPendingRequests->toArray() : $budgetPendingRequests,
            $accountingPendingRequests instanceof \Illuminate\Support\Collection ? $accountingPendingRequests->toArray() : $accountingPendingRequests,
            $submittedByHeadPendingRequests->toArray()
        );
        $approvedRequests = array_merge(
            $hrApprovedRequests->toArray(),
            $procurementApprovedRequests instanceof \Illuminate\Support\Collection ? $procurementApprovedRequests->toArray() : $procurementApprovedRequests,
            $budgetApprovedRequests instanceof \Illuminate\Support\Collection ? $budgetApprovedRequests->toArray() : $budgetApprovedRequests,
            $accountingApprovedRequests instanceof \Illuminate\Support\Collection ? $accountingApprovedRequests->toArray() : $accountingApprovedRequests,
            $submittedByHeadApprovedRequests->toArray()
        );
        $rejectedRequests = array_merge(
            $hrRejectedRequests->toArray(),
            $procurementRejectedRequests instanceof \Illuminate\Support\Collection ? $procurementRejectedRequests->toArray() : $procurementRejectedRequests,
            $budgetRejectedRequests instanceof \Illuminate\Support\Collection ? $budgetRejectedRequests->toArray() : $budgetRejectedRequests,
            $accountingRejectedRequests instanceof \Illuminate\Support\Collection ? $accountingRejectedRequests->toArray() : $accountingRejectedRequests,
            $submittedByHeadRejectedRequests->toArray()
        );

        $resolveRequestUniqueKey = function (array $row): string {
            $source = strtolower((string) ($row['request_source'] ?? ''));
            $formType = strtoupper(trim((string) ($row['form_type'] ?? '')));

            if ($source === '') {
                if ($formType === 'RFQ') {
                    $source = 'rfq';
                } elseif (in_array($formType, ['PR', 'AOQ', 'PROCUREMENT REQUEST'])) {
                    $source = 'procurement_requests';
                } elseif (str_contains($formType, 'PCV')) {
                    $source = 'budget_requests';
                } elseif (str_contains($formType, 'COAF') || str_contains($formType, 'CONPCA') || str_contains($formType, 'CNPCA')) {
                    $source = 'accounting_documents';
                } else {
                    $source = 'requests';
                }
            }

            $idPart = (string) ($row['id'] ?? $row['request_id'] ?? '');

            return $source . ':' . $idPart;
        };

        $pendingRequests = collect($pendingRequests)
            ->unique($resolveRequestUniqueKey)
            ->sortByDesc(function ($row) {
                return $row['submitted_at'] ?? $row['created_at'] ?? $row['updated_at'] ?? null;
            })
            ->values()
            ->toArray();

        $approvedRequests = collect($approvedRequests)
            ->unique($resolveRequestUniqueKey)
            ->sortByDesc(function ($row) {
                return $row['updated_at'] ?? $row['submitted_at'] ?? $row['created_at'] ?? null;
            })
            ->values()
            ->toArray();

        $rejectedRequests = collect($rejectedRequests)
            ->unique($resolveRequestUniqueKey)
            ->sortByDesc(function ($row) {
                return $row['updated_at'] ?? $row['submitted_at'] ?? $row['created_at'] ?? null;
            })
            ->values()
            ->toArray();

        return Inertia::render('RequestsPage', [
            'head' => $head,
            'unreadNotifications' => $unreadCount,
            'pendingRequests' => $pendingRequests,
            'approvedRequests' => $approvedRequests,
            'rejectedRequests' => $rejectedRequests,
            'liquidations' => collect($budgetLiquidations instanceof \Illuminate\Support\Collection ? $budgetLiquidations->toArray() : $budgetLiquidations)
                ->concat($submittedByHeadLiquidations)
                ->unique($resolveRequestUniqueKey)
                ->sortByDesc(function ($row) {
                    return $row['updated_at'] ?? $row['submitted_at'] ?? $row['created_at'] ?? null;
                })
                ->values()
                ->toArray(),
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

        if (!$a) {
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

        // Get complete accounts data for admin management
        $headColumns = [
            'heads.id',
            'heads.first_name',
            'heads.last_name',
            'heads.email',
            'heads.designation_id',
            'heads.profile_image',
            'designations.name as designation_name',
        ];

        if (Schema::hasColumn('heads', 'middle_name')) {
            $headColumns[] = 'heads.middle_name';
        }

        if (Schema::hasColumn('heads', 'suffix')) {
            $headColumns[] = 'heads.suffix';
        }

        if (Schema::hasColumn('heads', 'contact')) {
            $headColumns[] = 'heads.contact';
        }

        $heads = DB::table('heads')
            ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
            ->select($headColumns)
            ->orderBy('heads.first_name')
            ->orderBy('heads.last_name')
            ->get();

        $employeeColumns = [
            'employees.id',
            'employees.first_name',
            'employees.last_name',
            'employees.email',
            'employees.designation_id',
            'employees.profile_image',
            'designations.name as designation_name',
        ];

        if (Schema::hasColumn('employees', 'middle_name')) {
            $employeeColumns[] = 'employees.middle_name';
        }

        if (Schema::hasColumn('employees', 'suffix')) {
            $employeeColumns[] = 'employees.suffix';
        }

        if (Schema::hasColumn('employees', 'contact')) {
            $employeeColumns[] = 'employees.contact';
        }

        $employees = DB::table('employees')
            ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
            ->select($employeeColumns)
            ->orderBy('employees.first_name')
            ->orderBy('employees.last_name')
            ->get();

        $designations = DB::table('designations')
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/ManageAccounts', [
            'admin' => $admin,
            'statistics' => [
                'totalHeads' => $totalHeads,
                'totalEmployees' => $totalEmployees,
                'totalAdmins' => $totalAdmins,
            ],
            'heads' => $heads,
            'employees' => $employees,
            'designations' => $designations,
        ]);
    }

    // Update head/employee account details as admin
    public function updateManagedAccount(Request $request, string $accountType, int $accountId)
    {
        if ($request->session()->get('role') !== 'admin') {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $normalizedType = strtolower($accountType);
        if (!in_array($normalizedType, ['head', 'employee'], true)) {
            return response()->json(['error' => 'Invalid account type'], 422);
        }

        $table = $normalizedType === 'head' ? 'heads' : 'employees';
        $account = DB::table($table)->where('id', $accountId)->first();

        if (!$account) {
            return response()->json(['error' => 'Account not found'], 404);
        }

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:50'],
            'middle_name' => ['nullable', 'string', 'max:50'],
            'last_name' => ['required', 'string', 'max:50'],
            'suffix' => ['nullable', 'string', 'max:20'],
            'contact' => ['nullable', 'string', 'max:20'],
            'email' => ['required', 'email', Rule::unique($table, 'email')->ignore($accountId)],
            'designation_id' => ['nullable', 'exists:designations,id'],
            'new_password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ]);

        $update = [
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
            'updated_at' => now(),
        ];

        if (Schema::hasColumn($table, 'middle_name')) {
            $update['middle_name'] = $validated['middle_name'] ?? null;
        }

        if (Schema::hasColumn($table, 'suffix')) {
            $update['suffix'] = $validated['suffix'] ?? null;
        }

        if (Schema::hasColumn($table, 'contact')) {
            $update['contact'] = $validated['contact'] ?? null;
        }

        if (Schema::hasColumn($table, 'designation_id')) {
            $update['designation_id'] = $validated['designation_id'] ?? null;
        }

        if (!empty($validated['new_password'])) {
            $update['password'] = Hash::make($validated['new_password']);
        }

        DB::table($table)->where('id', $accountId)->update($update);

        $adminId = $request->session()->get('user_id');
        $admin = DB::table('admins')->where('id', $adminId)->first();
        $adminName = $admin ? "{$admin->firstname} {$admin->lastname}" : 'Admin';

        AuditLogger::log('admin', $adminName, 'Manage Account', $validated['email']);

        $accountColumns = [
            "{$table}.id",
            "{$table}.first_name",
            "{$table}.last_name",
            "{$table}.email",
            "{$table}.designation_id",
            "{$table}.profile_image",
            'designations.name as designation_name',
        ];

        if (Schema::hasColumn($table, 'middle_name')) {
            $accountColumns[] = "{$table}.middle_name";
        }

        if (Schema::hasColumn($table, 'suffix')) {
            $accountColumns[] = "{$table}.suffix";
        }

        if (Schema::hasColumn($table, 'contact')) {
            $accountColumns[] = "{$table}.contact";
        }

        $updatedAccount = DB::table($table)
            ->leftJoin('designations', "{$table}.designation_id", '=', 'designations.id')
            ->where("{$table}.id", $accountId)
            ->select($accountColumns)
            ->first();

        return response()->json([
            'success' => true,
            'message' => ucfirst($normalizedType) . ' account updated successfully.',
            'account' => $updatedAccount,
            'account_type' => $normalizedType,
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

        if (!$a) {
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

        if (!$a) {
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
            ->where('created_at', '>=', $this->notificationCutoff())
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

        // Redirect to RFQ creation page for approved PR
        $procurementRequest = DB::table('procurement_requests')
            ->where('id', $requestId)
            ->where('employee_id', $employeeId)
            ->where('status', 'approved')
            ->first();

        if ($procurementRequest) {
            return redirect()->route('rfq.create', ['procurementRequestId' => $requestId]);
        }

        // If not found, try general requests table
        $generalRequest = DB::table('requests')
            ->where('id', $requestId)
            ->where('employee_id', $employeeId)
            ->first();

        if ($generalRequest) {
            return redirect('/employee_dashboard')->with('error', 'Document not found.');
        }

        return redirect('/employee_dashboard')->with('error', 'Document not found.');
    }

    // Fetch approved HR request details for employee modal/PDF rendering
    public function getEmployeeApprovedRequest(Request $request, $requestId)
    {
        if ($request->session()->get('role') !== 'employee') {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $employeeId = $request->session()->get('user_id');

        $approvedRequest = DB::table('requests')
            ->join('employees', 'requests.employee_id', '=', 'employees.id')
            ->where('requests.id', $requestId)
            ->where('requests.employee_id', $employeeId)
            ->whereIn('requests.status', ['approved', 'completed', 'rejected'])
            ->select(
                'requests.id',
                'requests.title',
                'requests.form_type',
                'requests.status',
                'requests.rejection_reason',
                'requests.request_code',
                'requests.form_data',
                'requests.description',
                'requests.created_at',
                'requests.updated_at',
                'employees.first_name',
                'employees.last_name',
                'employees.email'
            )
            ->first();

        if (!$approvedRequest) {
            return response()->json(['error' => 'Approved request not found'], 404);
        }

        $formData = null;
        if (!empty($approvedRequest->form_data)) {
            $decoded = json_decode($approvedRequest->form_data, true);
            $formData = json_last_error() === JSON_ERROR_NONE ? $decoded : $approvedRequest->form_data;
        }

        return response()->json([
            'success' => true,
            'request' => [
                'id' => $approvedRequest->id,
                'title' => $approvedRequest->title,
                'form_type' => $approvedRequest->form_type,
                'status' => $approvedRequest->status,
                'request_code' => $approvedRequest->request_code,
                'form_data' => $formData,
                'description' => $approvedRequest->description,
                'rejection_reason' => $approvedRequest->rejection_reason,
                'date' => !empty($approvedRequest->created_at) ? date('M d, Y', strtotime($approvedRequest->created_at)) : null,
                'first_name' => $approvedRequest->first_name,
                'last_name' => $approvedRequest->last_name,
                'email' => $approvedRequest->email,
                'e_signature' => null,
            ],
        ]);
    }

    // Get approved PR (Purchase Request) details for employee modal/PDF rendering
    public function getEmployeeApprovedPr(Request $request, $requestId)
    {
        if ($request->session()->get('role') !== 'employee') {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $employeeId = $request->session()->get('user_id');

        $approvedPr = DB::table('procurement_requests')
            ->where('id', $requestId)
            ->where('employee_id', $employeeId)
            ->whereIn('status', ['approved', 'rejected'])
            ->first();

        if (!$approvedPr) {
            return response()->json(['error' => 'Approved PR not found'], 404);
        }

        $formData = null;
        if (!empty($approvedPr->form_data)) {
            $decoded = json_decode($approvedPr->form_data, true);
            $formData = json_last_error() === JSON_ERROR_NONE ? $decoded : null;
        }

        $items = [];
        if (!empty($approvedPr->items)) {
            $decodedItems = json_decode($approvedPr->items, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decodedItems)) {
                $items = $decodedItems;
            }
        }
        if (empty($items) && is_array($formData['items'] ?? null)) {
            $items = $formData['items'];
        }

        $requestedBy = null;
        if (!empty($approvedPr->requested_by)) {
            $decodedRequestedBy = json_decode($approvedPr->requested_by, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $requestedBy = $decodedRequestedBy;
            }
        }
        if (!$requestedBy && !empty($formData['requested_by'])) {
            $requestedBy = $formData['requested_by'];
        }

        $approvedBy = null;
        if (!empty($approvedPr->approved_by)) {
            $decodedApprovedBy = json_decode($approvedPr->approved_by, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $approvedBy = $decodedApprovedBy;
            }
        }
        if (!$approvedBy && !empty($formData['approved_by'])) {
            $approvedBy = $formData['approved_by'];
        }

        return response()->json([
            'success' => true,
            'request' => [
                'id' => $approvedPr->id,
                'title' => 'Purchase Request',
                'form_type' => 'PR',
                'status' => $approvedPr->status,
                'request_code' => $approvedPr->pr_number,
                'pr_number' => $approvedPr->pr_number,
                'department' => $approvedPr->department ?? ($formData['department'] ?? ''),
                'section' => $approvedPr->section ?? ($formData['section'] ?? ''),
                'request_date' => $approvedPr->request_date ?? ($formData['request_date'] ?? null),
                'purpose' => $approvedPr->purpose ?? ($formData['purpose'] ?? ''),
                'items' => $items,
                'requested_by' => $requestedBy,
                'approved_by' => $approvedBy,
                'rejection_reason' => $approvedPr->rejection_reason ?? null,
                'date' => !empty($approvedPr->created_at) ? date('M d, Y', strtotime($approvedPr->created_at)) : null,
                'form_data' => $formData,
            ],
        ]);
    }

    // Get approved PCV (Petty Cash Voucher) request for employee
    public function getEmployeeApprovedPcv(Request $request, $pcvId)
    {
        if ($request->session()->get('role') !== 'employee') {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $userId = $request->session()->get('user_id');
        $approvedPcv = DB::table('budget_requests')
            ->where('id', $pcvId)
            ->where('user_id', $userId)
            ->whereIn('status', ['approved', 'completed', 'liquidated', 'rejected'])
            ->first();

        if (!$approvedPcv) {
            return response()->json(['error' => 'Approved PCV not found'], 404);
        }

        $particulars = [];
        $amounts = [];
        
        if (!empty($approvedPcv->particulars)) {
            $decoded = json_decode($approvedPcv->particulars, true);
            $particulars = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
        }

        if (!empty($approvedPcv->amounts)) {
            $decoded = json_decode($approvedPcv->amounts, true);
            $amounts = json_last_error() === JSON_ERROR_NONE ? $decoded : [];
        }

        $budgetHeadName = '';
        if (!empty($approvedPcv->approved_by_id)) {
            $budgetHead = DB::table('heads')
                ->where('id', $approvedPcv->approved_by_id)
                ->select('first_name', 'last_name')
                ->first();

            if ($budgetHead) {
                $budgetHeadName = trim((($budgetHead->first_name ?? '') . ' ' . ($budgetHead->last_name ?? '')));
            }
        }

        $pettyCashCustodianName = $budgetHeadName !== ''
            ? $budgetHeadName
            : ($approvedPcv->paid_by_name ?: $approvedPcv->approved_by_name);

        return response()->json([
            'success' => true,
            'request' => [
                'id' => $approvedPcv->id,
                'title' => 'Budget PCV',
                'form_type' => 'PCV',
                'request_code' => $approvedPcv->pcv_no,
                'pcv_no' => $approvedPcv->pcv_no,
                'pcv_date' => $approvedPcv->pcv_date,
                'entity_name' => $approvedPcv->entity_name,
                'fund_cluster' => $approvedPcv->fund_cluster,
                'payee_office' => $approvedPcv->payee_office,
                'address' => $approvedPcv->address,
                'responsibility_center_code' => $approvedPcv->responsibility_center_code,
                'particulars' => $particulars,
                'amounts' => $amounts,
                'requested_by_name' => $approvedPcv->requested_by_name,
                'requested_by_position' => $approvedPcv->requested_by_position,
                'approved_by_name' => $approvedPcv->approved_by_name,
                'approved_by_position' => $approvedPcv->approved_by_position,
                'paid_by_name' => $pettyCashCustodianName,
                'paid_by_position' => $approvedPcv->paid_by_position,
                'petty_cash_custodian_name' => $pettyCashCustodianName,
                'cash_received_by' => $approvedPcv->cash_received_by,
                'payee_name' => $approvedPcv->payee_name,
                'payee_date' => $approvedPcv->payee_date,
                'total_amount_granted' => $approvedPcv->total_amount_granted,
                'or_invoice_no' => $approvedPcv->or_invoice_no,
                'amount_refunded' => $approvedPcv->amount_refunded,
                'status' => $approvedPcv->status,
                'rejection_reason' => $approvedPcv->rejection_reason ?? null,
                'updated_at' => $approvedPcv->updated_at,
            ],
        ]);
    }

    // Get approved CONPCA request for employee
    public function getEmployeeApprovedConpca(Request $request, $requestId)
    {
        if ($request->session()->get('role') !== 'employee') {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $userId = $request->session()->get('user_id');
        $requestedSource = $request->query('source');

        $employee = DB::table('employees')
            ->leftJoin('designations', 'employees.designation_id', '=', 'designations.id')
            ->where('employees.id', $userId)
            ->select('employees.first_name', 'employees.last_name', 'employees.designation', 'designations.name as designation_name')
            ->first();

        $accountingHead = DB::table('heads')
            ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
            ->whereRaw('LOWER(heads.department) = ?', ['accounting'])
            ->select('heads.first_name', 'heads.last_name', 'heads.designation', 'designations.name as designation_name')
            ->orderBy('heads.id', 'asc')
            ->first();

        $sourceUsed = null;
        $document = null;

        $resolveFromAccountingDocuments = function () use ($requestId, $userId) {
            return DB::table('accounting_documents')
                ->where('id', $requestId)
                ->where('user_id', $userId)
                ->whereIn('status', ['approved', 'rejected'])
                ->whereIn('document_type', ['cnpca', 'conpca'])
                ->first();
        };

        $resolveFromConpcaDocuments = function () use ($requestId, $userId) {
            if (!Schema::hasTable('conpca_documents')) {
                return null;
            }

            return DB::table('conpca_documents')
                ->where('id', $requestId)
                ->where('user_id', $userId)
                ->whereIn('status', ['approved', 'rejected'])
                ->first();
        };

        if ($requestedSource === 'conpca_documents') {
            $document = $resolveFromConpcaDocuments();
            $sourceUsed = $document ? 'conpca_documents' : null;
        } elseif ($requestedSource === 'accounting_documents') {
            $document = $resolveFromAccountingDocuments();
            $sourceUsed = $document ? 'accounting_documents' : null;
        }

        if (!$document) {
            $document = $resolveFromAccountingDocuments();
            if ($document) {
                $sourceUsed = 'accounting_documents';
            }
        }

        if (!$document) {
            $document = $resolveFromConpcaDocuments();
            if ($document) {
                $sourceUsed = 'conpca_documents';
            }
        }

        if (!$document) {
            return response()->json(['error' => 'Approved CONPCA request not found'], 404);
        }

        $defaultEmployeeName = trim(($employee->first_name ?? '').' '.($employee->last_name ?? ''));
        $defaultEmployeeDesignation = $employee->designation_name ?? $employee->designation ?? '';

        $defaultSignatoryName = trim(($accountingHead->first_name ?? '').' '.($accountingHead->last_name ?? ''));
        $defaultSignatoryPosition = $accountingHead->designation_name ?? $accountingHead->designation ?? '';

        $approvedByHead = null;
        if (!empty($document->approved_by_id)) {
            $approvedByHead = DB::table('heads')
                ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                ->where('heads.id', $document->approved_by_id)
                ->select('heads.first_name', 'heads.last_name', 'heads.designation', 'designations.name as designation_name')
                ->first();

            if (!$approvedByHead) {
                $approvedUser = DB::table('users')
                    ->where('id', $document->approved_by_id)
                    ->select('email')
                    ->first();

                if (!empty($approvedUser->email)) {
                    $approvedByHead = DB::table('heads')
                        ->leftJoin('designations', 'heads.designation_id', '=', 'designations.id')
                        ->where('heads.email', $approvedUser->email)
                        ->select('heads.first_name', 'heads.last_name', 'heads.designation', 'designations.name as designation_name')
                        ->first();
                }
            }
        }

        $approverSignatoryName = trim(($approvedByHead->first_name ?? '').' '.($approvedByHead->last_name ?? ''));
        $approverSignatoryPosition = $approvedByHead->designation_name ?? $approvedByHead->designation ?? '';

        if ($sourceUsed === 'conpca_documents') {
            $employeeName = $document->employee_name ?? $defaultEmployeeName;
            $employeePosition = $document->employee_position ?? $defaultEmployeeDesignation;
            $issuedDate = $document->issued_date ?? null;
            $issuedPlace = $document->issued_place ?? 'Cagayan de Oro City';
            $signatoryName = $approverSignatoryName ?: ($document->signatory_name ?: ($defaultSignatoryName ?: 'Accounting Head'));
            $signatoryPosition = $approverSignatoryPosition ?: ($document->signatory_position ?: ($defaultSignatoryPosition ?: 'Accounting Head'));
        } else {
            $employeeName = $document->cnpca_employee_name ?? $defaultEmployeeName;
            $employeePosition = $document->cnpca_employee_position ?? $defaultEmployeeDesignation;
            $issuedDate = $document->cnpca_issued_date ?? null;
            $issuedPlace = $document->cnpca_issued_place ?? 'Cagayan de Oro City';
            $signatoryName = $approverSignatoryName ?: ($defaultSignatoryName ?: 'Accounting Head');
            $signatoryPosition = $approverSignatoryPosition ?: ($defaultSignatoryPosition ?: 'Accounting Head');
        }

        return response()->json([
            'success' => true,
            'request' => [
                'id' => $requestId,
                'title' => 'CONPCA Document',
                'form_type' => 'CONPCA Document',
                'document_type' => 'conpca',
                'request_source' => $sourceUsed,
                'status' => $document->status,
                'rejection_reason' => $document->rejection_reason ?? null,
                'request_code' => 'CONPCA-'.$requestId,
                'cnpca_employee_name' => $employeeName,
                'cnpca_employee_position' => $employeePosition,
                'cnpca_issued_date' => $issuedDate,
                'cnpca_issued_place' => $issuedPlace,
                'cnpca_signatory_name' => $signatoryName,
                'cnpca_signatory_position' => $signatoryPosition,
                'date' => !empty($document->created_at) ? date('M d, Y', strtotime($document->created_at)) : null,
            ],
        ]);
    }

    // Get approved RFQ details for employee modal/PDF rendering
    public function getEmployeeApprovedRfq(Request $request, $requestId)
    {
        if ($request->session()->get('role') !== 'employee') {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $employeeId = $request->session()->get('user_id');

        $approvedRfq = DB::table('rfq')
            ->where('id', $requestId)
            ->where('employee_id', $employeeId)
            ->whereIn('status', ['approved', 'rejected'])
            ->first();

        if (!$approvedRfq) {
            return response()->json(['error' => 'Approved RFQ not found'], 404);
        }

        $formData = null;
        if (!empty($approvedRfq->form_data)) {
            $decoded = json_decode($approvedRfq->form_data, true);
            $formData = json_last_error() === JSON_ERROR_NONE ? $decoded : null;
        }

        $procurementRequest = null;
        if (!empty($approvedRfq->procurement_request_id)) {
            $procurementRequest = DB::table('procurement_requests')
                ->where('id', $approvedRfq->procurement_request_id)
                ->select('id', 'department', 'section', 'request_date', 'purpose', 'pr_number')
                ->first();
        }

        return response()->json([
            'success' => true,
            'request' => [
                'id' => $approvedRfq->id,
                'title' => 'Request for Quotation',
                'form_type' => 'RFQ',
                'status' => $approvedRfq->status,
                'request_code' => $approvedRfq->rfq_number,
                'rfq_number' => $approvedRfq->rfq_number,
                'procurement_request_id' => $approvedRfq->procurement_request_id,
                'department' => $formData['department'] ?? ($procurementRequest->department ?? ''),
                'section' => $formData['section'] ?? ($procurementRequest->section ?? ''),
                'request_date' => $formData['request_date'] ?? ($procurementRequest->request_date ?? null),
                'purpose' => $formData['purpose'] ?? ($procurementRequest->purpose ?? ''),
                'items' => (is_array($formData['items'] ?? null) ? $formData['items'] : []),
                'business_name' => $formData['businessName'] ?? '',
                'address' => $formData['address'] ?? '',
                'canvassed_by' => $formData['canvassedBy'] ?? (object) [],
                'communicated_by' => $formData['communicatedBy'] ?? [],
                'requirements' => $formData['requirements'] ?? (object) [],
                'payment_terms' => $formData['paymentTerms'] ?? '',
                'rejection_reason' => $approvedRfq->rejection_reason ?? null,
                'date' => !empty($approvedRfq->created_at) ? date('M d, Y', strtotime($approvedRfq->created_at)) : null,
                'form_data' => $formData,
            ],
        ]);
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
            'Budget' => 'budget',
            'Budgeting' => 'budget',
            'Accounting' => 'accounting',
        ];


        $normalizedDept = $deptMap[$department] ?? strtolower(str_replace(' ', '-', $department));

        // Route to appropriate form based on department
        $routes = [
            'human-resources' => '/employee/human-resources/request',
            'procurement' => '/employee/procurement/request',
            'budget' => '/employee/budget/request',
            'accounting' => '/employee/accounting/request',
        ];

        $route = $routes[$normalizedDept] ?? '/employee_dashboard';
        return redirect($route);
    }
}

