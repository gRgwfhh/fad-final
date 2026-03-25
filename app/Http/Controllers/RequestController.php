<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Mail;
use App\Helpers\AuditLogger;
use App\Helpers\EmailNotificationHelper;
use App\Events\NotificationSent;
use App\Events\RequestUpdated;
use App\Mail\NewRequestNotification;

class RequestController extends Controller
{
    private function notifyRequestSubmitter(int $employeeId, string $type, string $title, string $message, int $relatedRequestId): void
    {
        if ($employeeId <= 0) {
            return;
        }

        DB::table('notifications')->insert([
            'recipient_role' => 'employee',
            'recipient_id' => $employeeId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'related_request_id' => $relatedRequestId,
            'is_read' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        EmailNotificationHelper::sendToRecipient(
            'employee',
            $employeeId,
            $title,
            $message,
            url('/employee_dashboard')
        );

        $submitterEmail = DB::table('employees')
            ->where('id', $employeeId)
            ->value('email');

        if (empty($submitterEmail)) {
            return;
        }

        $linkedHeads = DB::table('heads')
            ->where('email', $submitterEmail)
            ->get(['id']);

        foreach ($linkedHeads as $head) {
            DB::table('notifications')->insert([
                'recipient_role' => 'head',
                'recipient_id' => $head->id,
                'type' => $type,
                'title' => $title,
                'message' => $message,
                'related_request_id' => $relatedRequestId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            EmailNotificationHelper::sendToRecipient(
                'head',
                (int) $head->id,
                $title,
                $message,
                url('/head/requests')
            );
        }
    }

    private function isHeadReviewingOwnRequest(int $headId, ?int $employeeId): bool
    {
        if ($headId <= 0 || !$employeeId) {
            return false;
        }

        $head = DB::table('heads')->where('id', $headId)->select('email')->first();
        if (!$head || empty($head->email)) {
            return false;
        }

        return DB::table('employees')
            ->where('id', $employeeId)
            ->where('email', $head->email)
            ->exists();
    }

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

        if ($role === 'head') {
            $headId = (int) $request->session()->get('user_id');
            $isAssignedHead = (int) ($req->assigned_to ?? 0) === $headId && ($req->assigned_role ?? null) === 'head';

            if (!$isAssignedHead) {
                return response()->json(['error' => 'Only the assigned head can approve this request.'], 403);
            }

            if ($this->isHeadReviewingOwnRequest($headId, (int) ($req->employee_id ?? 0))) {
                return response()->json(['error' => 'You cannot approve your own submitted request.'], 403);
            }
        }

        // Generate request code (sequence per year-month) when approving
        $approvedAt = now();
        $year = $approvedAt->format('y');
        $month = $approvedAt->format('m');
        $prefix = "DMW-HRMO-PERSONNEL-A-RQST-{$year}-{$month}-";

        $requestCode = null;
        if (Schema::hasColumn('requests', 'request_code')) {
            $requestCode = $req->request_code;
            if (!$requestCode) {
                $latestCode = DB::table('requests')
                    ->whereNotNull('request_code')
                    ->where('request_code', 'like', $prefix . '%')
                    ->orderBy('request_code', 'desc')
                    ->value('request_code');

                $nextSequence = 1;
                if ($latestCode) {
                    $lastDigits = substr($latestCode, -4);
                    if (ctype_digit($lastDigits)) {
                        $nextSequence = (int) $lastDigits + 1;
                    }
                }

                $requestCode = $prefix . str_pad((string) $nextSequence, 4, '0', STR_PAD_LEFT);
            }
        }

        // Update request status and assign request code
        $update = [
            'status' => 'approved',
            'completed_at' => $approvedAt,
            'updated_at' => now(),
        ];
        if ($requestCode) {
            $update['request_code'] = $requestCode;
        }

        DB::table('requests')
            ->where('id', $validated['request_id'])
            ->update($update);

        // Notify submitter about approval (employee + linked head account if this was head-submitted)
        if ($req && $req->employee_id) {
            $this->notifyRequestSubmitter(
                (int) $req->employee_id,
                'request_approved',
                'Human Resources Request Approved',
                'Your human resources request (' . ($requestCode ?? 'Request #' . $req->id) . ') has been approved.',
                (int) $req->id
            );

            // Broadcast request update event to heads
            $updatedRequest = DB::table('requests')->where('id', $validated['request_id'])->first();
            event(new RequestUpdated($updatedRequest, 'approved', 'head'));
        }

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

        return response()->json([
            'success' => true,
            'message' => 'Request approved successfully',
            'redirect_url' => route('head.requests', [
                'request_id' => $validated['request_id'],
                'tab' => 'approved',
            ])
        ]);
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
            'reason' => 'required|string|min:10|max:1000',
        ]);

        $req = DB::table('requests')->where('id', $validated['request_id'])->first();

        if (!$req) {
            return response()->json(['error' => 'Request not found'], 404);
        }

        if ($role === 'head') {
            $headId = (int) $request->session()->get('user_id');
            $isAssignedHead = (int) ($req->assigned_to ?? 0) === $headId && ($req->assigned_role ?? null) === 'head';

            if (!$isAssignedHead) {
                return response()->json(['error' => 'Only the assigned head can decline this request.'], 403);
            }

            if ($this->isHeadReviewingOwnRequest($headId, (int) ($req->employee_id ?? 0))) {
                return response()->json(['error' => 'You cannot decline your own submitted request.'], 403);
            }
        }

        // Update request status with rejection reason
        DB::table('requests')
            ->where('id', $validated['request_id'])
            ->update([
                'status' => 'rejected',
                'rejection_reason' => $validated['reason'],
                'updated_at' => now()
            ]);

        // Notify submitter about rejection (employee + linked head account if this was head-submitted)
        if ($req && $req->employee_id) {
            $this->notifyRequestSubmitter(
                (int) $req->employee_id,
                'request_rejected',
                'Human Resources Request Declined',
                'Your human resources request has been declined. Reason: ' . trim((string) $validated['reason']),
                (int) $req->id
            );

            // Broadcast request update event to heads
            $updatedRequest = DB::table('requests')->where('id', $validated['request_id'])->first();
            event(new RequestUpdated($updatedRequest, 'rejected', 'head'));
        }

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
        AuditLogger::log($role, $userName, 'Reject Request', $userEmail, "Rejected request #{$req->id} from {$employeeName}. Reason: {$validated['reason']}");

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
        try {
            $role = $request->session()->get('role');
            if (!in_array($role, ['employee', 'head'], true)) {
                return response()->json(['error' => 'Unauthorized'], 403);
            }

            $validated = $request->validate([
                'title' => 'nullable|string|max:255',
                'description' => 'nullable|string',
                'form_type' => 'nullable|string|max:100',
                'department' => 'nullable|string|max:100',
                'form_data' => 'nullable|array',
            ]);

            $sessionUserId = (int) $request->session()->get('user_id');
            $employee = null;
            $submitterName = 'Unknown';
            $submitterEmail = null;
            $submitterRole = $role;
            $submitterId = $sessionUserId;

            if ($role === 'employee') {
                $employee = DB::table('employees')->where('id', $sessionUserId)->first();

                if (!$employee) {
                    return response()->json(['success' => false, 'error' => 'Employee record not found.'], 404);
                }

                $submitterName = trim("{$employee->first_name} {$employee->last_name}");
                $submitterEmail = $employee->email ?? null;
            } else {
                $head = DB::table('heads')->where('id', $sessionUserId)->first();

                if (!$head) {
                    return response()->json(['success' => false, 'error' => 'Head record not found.'], 404);
                }

                // requests.employee_id is constrained to employees, so resolve the linked employee by email.
                $employee = DB::table('employees')->where('email', $head->email)->first();

                if (!$employee) {
                    // Create a minimal employee mirror record for head accounts so FK-constrained
                    // request tables can still store submissions from heads.
                    $employeeId = DB::table('employees')->insertGetId([
                        'first_name' => $head->first_name,
                        'middle_name' => $head->middle_name ?? null,
                        'last_name' => $head->last_name,
                        'dob' => !empty($head->dob) ? $head->dob : now()->toDateString(),
                        'contact' => trim((string) ($head->contact ?? 'N/A')),
                        'email' => $head->email,
                        'password' => !empty($head->password) ? $head->password : bcrypt(\Illuminate\Support\Str::random(32)),
                        'place_of_birth' => $head->place_of_birth ?? null,
                        'profile_image' => $head->profile_image ?? null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);

                    $employee = DB::table('employees')->where('id', $employeeId)->first();

                    if (!$employee) {
                        return response()->json([
                            'success' => false,
                            'error' => 'Unable to create a submission profile for this head account.',
                        ], 500);
                    }
                }

                $submitterName = trim("{$head->first_name} {$head->last_name}");
                $submitterEmail = $head->email ?? null;
            }

            $employeeId = (int) $employee->id;

            // ...existing code...
            $assignedToId = null;
            $assignedRole = null;
            $department = isset($validated['department']) ? trim((string) $validated['department']) : '';

            if ($department === '' && ($validated['form_type'] ?? '') === 'HR Request') {
                $department = 'Human Resources';
            }

            if ($department === '') {
                $department = 'Human Resources';
            }

            if ($department) {
                $normalizedDepartment = strtolower(trim($department));
                $head = DB::table('heads')
                    ->whereRaw('LOWER(department) = ?', [$normalizedDepartment])
                    ->first();

                if (!$head && $normalizedDepartment === 'human resources') {
                    $head = DB::table('heads')
                        ->whereRaw('LOWER(department) LIKE ?', ['%human%'])
                        ->first();
                }

                if ($head) {
                    $assignedToId = $head->id;
                    $assignedRole = 'head';
                }
            }

            // Prepare employee name for logging/notifications
            $employeeName = $submitterName;
            $requestLabel = trim((string) ($validated['form_type'] ?? $validated['title'] ?? 'Request'));
            if ($requestLabel === '') {
                $requestLabel = 'Request';
            }

            // Create the request
            $requestId = DB::table('requests')->insertGetId([
                'employee_id' => $employeeId,
                'title' => $validated['title'] ?? 'HR Document Request',
                'description' => $validated['description'] ?? null,
                'form_type' => $validated['form_type'] ?? 'HR Request',
                'department' => $department,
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
                $notificationId = DB::table('notifications')->insertGetId([
                    'recipient_role' => 'head',
                    'recipient_id' => $assignedToId,
                    'type' => 'request_submitted',
                    'title' => 'New Request Submitted',
                    'message' => "{$employeeName} submitted a new " . ($validated['form_type'] ?? 'Request') . " request to " . ($validated['department'] ?? 'your department'),
                    'related_request_id' => $requestId,
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Fetch the assigned head's details
                $assignedHead = DB::table('heads')->where('id', $assignedToId)->first();
                if ($assignedHead && !empty($assignedHead->email)) {
                    // Send email notification to the head
                    try {
                        Mail::to($assignedHead->email)->queue(new NewRequestNotification(
                            headName: $assignedHead->first_name,
                            employeeName: $employeeName,
                            requestType: $validated['form_type'] ?? 'Request',
                            department: $department,
                            requestId: $requestId,
                            employeeEmail: $submitterEmail ?? 'N/A',
                        ));
                    } catch (\Exception $e) {
                        // Log email sending error but don't fail the request submission
                        AuditLogger::log('system', 'System', 'Email Send Failed', 'system@local', "Failed to send email notification for request #{$requestId} to {$assignedHead->email}: {$e->getMessage()}");
                    }
                }

                // Broadcast notification event
                $notification = DB::table('notifications')->where('id', $notificationId)->first();
                // event(new NotificationSent($notification, 'head', $assignedToId));
            }

            // Create notification for the submitting employee
            $employeeNotificationId = DB::table('notifications')->insertGetId([
                'recipient_role' => $submitterRole,
                'recipient_id' => $submitterId,
                'type' => 'request_submitted',
                'title' => $requestLabel . ' Submitted',
                'message' => 'Your ' . strtolower($requestLabel) . ' has been submitted and is pending approval.',
                'related_request_id' => $requestId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            EmailNotificationHelper::sendToRecipient(
                $submitterRole,
                $submitterId,
                $requestLabel . ' Submitted',
                'Your ' . strtolower($requestLabel) . ' has been submitted and is pending approval.',
                url($submitterRole === 'head' ? '/head_dashboard' : '/employee_dashboard')
            );

            // Broadcast notification event to employee
            $employeeNotification = DB::table('notifications')->where('id', $employeeNotificationId)->first();
            event(new NotificationSent($employeeNotification, $submitterRole, $submitterId));

            // Log the action
            AuditLogger::log($submitterRole, $employeeName, 'Submit Request', $submitterEmail, "Submitted request #{$requestId} - HR Document Request");

            if (!$assignedToId) {
                AuditLogger::log('system', 'System', 'Request Assignment Failed', 'system@local', "Request #{$requestId} has no assigned head for department: " . ($department ?? 'N/A'));
            }

            return response()->json(['success' => true, 'message' => 'Request submitted successfully', 'request_id' => $requestId]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'error' => 'Validation failed',
                'details' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage(),
            ], 500);
        }
        $assignedToId = null;
        $assignedRole = null;
        $department = isset($validated['department']) ? trim((string) $validated['department']) : '';

        if ($department === '' && ($validated['form_type'] ?? '') === 'HR Request') {
            $department = 'Human Resources';
        }

        if ($department === '') {
            $department = 'Human Resources';
        }

        if ($department) {
            $normalizedDepartment = strtolower(trim($department));
            $head = DB::table('heads')
                ->whereRaw('LOWER(department) = ?', [$normalizedDepartment])
                ->first();

            if (!$head && $normalizedDepartment === 'human resources') {
                $head = DB::table('heads')
                    ->whereRaw('LOWER(department) LIKE ?', ['%human%'])
                    ->first();
            }

            if ($head) {
                $assignedToId = $head->id;
                $assignedRole = 'head';
            }
        }

        // Prepare employee name for logging/notifications
        $employeeName = $employee ? "{$employee->first_name} {$employee->last_name}" : 'Unknown';

        // Create the request
        $requestId = DB::table('requests')->insertGetId([
            'employee_id' => $employeeId,
            'title' => $validated['title'] ?? 'HR Document Request',
            'description' => $validated['description'] ?? null,
            'form_type' => $validated['form_type'] ?? 'HR Request',
            'department' => $department,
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
            $notificationId = DB::table('notifications')->insertGetId([
                'recipient_role' => 'head',
                'recipient_id' => $assignedToId,
                'type' => 'request_submitted',
                'title' => 'New Request Submitted',
                'message' => "{$employeeName} submitted a new " . ($validated['form_type'] ?? 'Request') . " request to " . ($validated['department'] ?? 'your department'),
                'related_request_id' => $requestId,
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Broadcast notification event
            $notification = DB::table('notifications')->where('id', $notificationId)->first();
            event(new NotificationSent($notification, 'head', $assignedToId));
        }

        // Create notification for the submitting employee
        $employeeNotificationId = DB::table('notifications')->insertGetId([
            'recipient_role' => 'employee',
            'recipient_id' => $employeeId,
            'type' => 'request_submitted',
            'title' => 'Human Resources Request Submitted',
            'message' => 'Your human resources request has been submitted and is pending approval.',
            'related_request_id' => $requestId,
            'is_read' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        // Broadcast notification event to employee
        $employeeNotification = DB::table('notifications')->where('id', $employeeNotificationId)->first();
        // event(new NotificationSent($employeeNotification, 'employee', $employeeId));

        // Log the action
        AuditLogger::log('employee', $employeeName, 'Submit Request', $employee->email, "Submitted request #{$requestId} - HR Document Request");

        if (!$assignedToId) {
            AuditLogger::log('system', 'System', 'Request Assignment Failed', 'system@local', "Request #{$requestId} has no assigned head for department: " . ($department ?? 'N/A'));
        }

        return response()->json(['success' => true, 'message' => 'Request submitted successfully', 'request_id' => $requestId]);
    }
}
