<?php

namespace App\Http\Controllers;

use App\Helpers\EmailNotificationHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ProcurementController extends Controller
{
    private function notifyProcurementSubmitter(int $employeeId, string $type, string $title, string $message, int $relatedRequestId): void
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

    private function isHeadReviewingOwnSubmission(int $headId, ?int $employeeId): bool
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
     * Submit a procurement request
     */
    public function submitRequest(Request $request)
    {
        $submitterRole = $request->session()->get('role');
        $submitterId = (int) $request->session()->get('user_id');
        $employeeId = $submitterId;

        if ($submitterRole === 'head') {
            $head = DB::table('heads')->where('id', $submitterId)->first();

            if (!$head) {
                return response()->json(['error' => 'Head record not found'], 404);
            }

            $mappedEmployee = DB::table('employees')->where('email', $head->email)->first();

            if (!$mappedEmployee) {
                $mappedEmployeeId = DB::table('employees')->insertGetId([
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

                $mappedEmployee = DB::table('employees')->where('id', $mappedEmployeeId)->first();
            }

            if (!$mappedEmployee) {
                return response()->json(['error' => 'Unable to resolve linked employee profile for head'], 500);
            }

            $employeeId = (int) $mappedEmployee->id;
        }
        
        if (!$employeeId) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $normalizedItems = collect($request->input('items', []))
            ->map(function ($item) {
                if (!is_array($item)) {
                    return $item;
                }

                $item['stockNo'] = trim((string) ($item['stockNo'] ?? $item['stock_no'] ?? ''));
                $item['unit'] = trim((string) ($item['unit'] ?? ''));
                $item['description'] = trim((string) ($item['description'] ?? ''));
                $item['quantity'] = trim((string) ($item['quantity'] ?? ''));
                $item['unitCost'] = trim((string) ($item['unitCost'] ?? $item['unit_cost'] ?? ''));
                $item['totalCost'] = trim((string) ($item['totalCost'] ?? $item['total_cost'] ?? ''));

                return $item;
            })
            ->values()
            ->all();

        $request->merge([
            'purpose' => trim((string) $request->input('purpose', '')),
            'items' => $normalizedItems,
        ]);

        $validated = $request->validate([
            'department' => 'required|string',
            'section' => 'required|string',
            'request_date' => 'required|date',
            'purpose' => ['required', 'string', 'regex:/\S/'],
            'items' => 'required|array|min:1',
            'items.*.stockNo' => 'nullable|string',
            'items.*.unit' => ['required', 'string', 'regex:/\S/'],
            'items.*.description' => ['required', 'string', 'regex:/\S/'],
            'items.*.quantity' => 'required|numeric|gt:0',
            'items.*.unitCost' => 'nullable|numeric|min:0',
            'items.*.totalCost' => 'nullable|numeric|min:0',
            'requested_by' => 'required|array',
            'approved_by' => 'nullable|array',
        ]);

        // Get all procurement and supplies heads
        $procurementHeads = DB::table('heads')
            ->where('department', 'Procurement')
            ->get();
        
        $suppliesHeads = DB::table('heads')
            ->where('department', 'Supplies')
            ->get();
        
        $allHeads = $procurementHeads->concat($suppliesHeads);

        // Assign to first procurement head if available
        $assignedTo = $procurementHeads->first()->id ?? null;

        // Prepare form_data
        $approvedBy = $validated['approved_by'] ?? null;
        $formData = [
            'department' => $validated['department'],
            'section' => $validated['section'],
            'request_date' => $validated['request_date'],
            'purpose' => $validated['purpose'],
            'items' => $validated['items'],
            'requested_by' => $validated['requested_by'],
            'approved_by' => $approvedBy,
        ];

        try {
            $requestId = DB::table('procurement_requests')->insertGetId([
                'employee_id' => $employeeId,
                'assigned_to' => $assignedTo,
                'assigned_role' => 'head',
                'title' => 'Purchase Request',
                'form_type' => 'PR',
                'department' => $validated['department'],
                'section' => $validated['section'],
                'request_date' => $validated['request_date'],
                'description' => $validated['purpose'],
                'form_data' => json_encode($formData),
                'purpose' => $validated['purpose'],
                'items' => json_encode($validated['items']),
                'requested_by' => json_encode($validated['requested_by']),
                'approved_by' => $approvedBy ? json_encode($approvedBy) : null,
                'status' => 'pending',
                'submitted_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $submitterEmployee = DB::table('employees')
                ->where('id', $employeeId)
                ->select('first_name', 'last_name', 'email')
                ->first();

            $submitterName = $submitterEmployee
                ? trim(((string) $submitterEmployee->first_name) . ' ' . ((string) $submitterEmployee->last_name))
                : 'Employee';
            $submitterEmail = $submitterEmployee->email ?? '';

            // Notify all procurement and supplies heads
            foreach ($allHeads as $head) {
                DB::table('notifications')->insert([
                    'recipient_role' => 'head',
                    'recipient_id' => $head->id,
                    'type' => 'procurement_request_submitted',
                    'title' => 'New Procurement Request',
                    'message' => 'A new purchase request has been submitted for review.',
                    'related_request_id' => $requestId,
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                EmailNotificationHelper::sendHeadRequestNotification(
                    (int) $head->id,
                    $submitterName,
                    'Purchase Request',
                    (string) ($validated['department'] ?? 'Procurement'),
                    (int) $requestId,
                    (string) $submitterEmail
                );
            }

            if (in_array($submitterRole, ['employee', 'head'], true) && $submitterId > 0) {
                DB::table('notifications')->insert([
                    'recipient_role' => $submitterRole,
                    'recipient_id' => $submitterId,
                    'type' => 'procurement_request_submitted',
                    'title' => 'Procurement Request Submitted',
                    'message' => 'Your purchase request has been submitted and is pending review.',
                    'related_request_id' => $requestId,
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                EmailNotificationHelper::sendToRecipient(
                    $submitterRole,
                    $submitterId,
                    'Procurement Request Submitted',
                    'Your purchase request has been submitted and is pending review.',
                    url($submitterRole === 'head' ? '/head_dashboard' : '/employee_dashboard')
                );
            }

            return response()->json(['success' => true, 'message' => 'Procurement request submitted successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Error submitting request: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Approve a procurement request and generate PR number
     */
    public function approveRequest(Request $request)
    {
        try {
            $role = $request->session()->get('role');
            $userId = $request->session()->get('user_id');
            
            Log::info('Approve request attempt', ['role' => $role, 'userId' => $userId, 'body' => $request->all()]);
            
            if (!in_array($role, ['admin', 'head'])) {
                return response()->json(['error' => 'Unauthorized - only admins and heads can approve'], 403);
            }

            $validated = $request->validate([
                'request_id' => 'required|integer',
            ]);

            Log::info('Request validation passed', ['request_id' => $validated['request_id']]);

            $procurementRequest = DB::table('procurement_requests')->where('id', $validated['request_id'])->first();

            if (!$procurementRequest) {
                Log::warning('Procurement request not found', ['request_id' => $validated['request_id']]);
                return response()->json(['error' => 'Request not found'], 404);
            }

            if ($role === 'head') {
                $isAssignedHead = (int) ($procurementRequest->assigned_to ?? 0) === (int) $userId
                    && ($procurementRequest->assigned_role ?? null) === 'head';

                if (!$isAssignedHead) {
                    return response()->json(['error' => 'Only the assigned head can approve this request.'], 403);
                }

                if ($this->isHeadReviewingOwnSubmission((int) $userId, (int) ($procurementRequest->employee_id ?? 0))) {
                    return response()->json(['error' => 'You cannot approve your own submitted request.'], 403);
                }
            }

            Log::info('Found procurement request', ['request' => $procurementRequest]);

            // Get the head who approved this
            $head = DB::table('heads')->where('id', $userId)->first();
            $approverName = $head ? ($head->first_name . ' ' . $head->last_name) : 'Unknown';

            // Generate PR number (format: R10-YYYY-MM-XXX)
            $approvedAt = now();
            $year = $approvedAt->format('Y');
            $month = $approvedAt->format('m');
            $prefix = "R10-{$year}-{$month}-";

            $prNumber = $procurementRequest->pr_number;
            if (!$prNumber) {
                $latestPR = DB::table('procurement_requests')
                    ->whereNotNull('pr_number')
                    ->where('pr_number', 'like', $prefix . '%')
                    ->orderBy('pr_number', 'desc')
                    ->value('pr_number');

                $nextSequence = 1;
                if ($latestPR) {
                    $lastDigits = substr($latestPR, -3);
                    if (ctype_digit($lastDigits)) {
                        $nextSequence = (int) $lastDigits + 1;
                    }
                }

                $prNumber = $prefix . str_pad((string) $nextSequence, 3, '0', STR_PAD_LEFT);
                Log::info('Generated new PR number', ['prNumber' => $prNumber]);
            }

            // Update the form_data to include approvedBy information
            $formData = json_decode($procurementRequest->form_data, true) ?? [];
            $formData['approved_by'] = [
                'printedName' => $approverName,
                'designation' => $head->designation ?? 'Procurement Head',
                'signature' => '',
            ];

            // Update request status and assign PR number
            $updateResult = DB::table('procurement_requests')
                ->where('id', $validated['request_id'])
                ->update([
                    'status' => 'approved',
                    'pr_number' => $prNumber,
                    'approved_at' => $approvedAt,
                    'completed_at' => $approvedAt,
                    'form_data' => json_encode($formData),
                    'updated_at' => now(),
                ]);

            Log::info('Update result', ['updateResult' => $updateResult, 'request_id' => $validated['request_id']]);

            // Notify submitter about approval (employee + linked head account if head-submitted)
            if ($procurementRequest && $procurementRequest->employee_id) {
                $this->notifyProcurementSubmitter(
                    (int) $procurementRequest->employee_id,
                    'procurement_request_approved',
                    'Procurement Request Approved',
                    'Your purchase request (PR ' . $prNumber . ') has been approved.',
                    (int) $validated['request_id']
                );
            }

            return response()->json(['success' => true, 'message' => 'Procurement request approved successfully', 'pr_number' => $prNumber]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation error in approve', ['errors' => $e->errors()]);
            return response()->json(['error' => 'Invalid request ID', 'details' => $e->errors()], 422);
        } catch (\Exception $e) {
            Log::error('Exception in approve', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return response()->json(['error' => 'Error updating request: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Reject a procurement request
     */
    public function rejectRequest(Request $request)
    {
        $role = $request->session()->get('role');
        if (!in_array($role, ['admin', 'head'])) {
            return response()->json(['error' => 'Unauthorized - only admins and heads can reject'], 403);
        }

        try {
            $validated = $request->validate([
                'request_id' => 'required|integer|exists:procurement_requests,id',
                'reason' => 'required|string|min:5',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['error' => 'Invalid request or reason too short', 'details' => $e->errors()], 422);
        }

        $procurementRequest = DB::table('procurement_requests')->where('id', $validated['request_id'])->first();

        if (!$procurementRequest) {
            return response()->json(['error' => 'Request not found'], 404);
        }

        $userId = (int) $request->session()->get('user_id');
        if ($role === 'head') {
            $isAssignedHead = (int) ($procurementRequest->assigned_to ?? 0) === $userId
                && ($procurementRequest->assigned_role ?? null) === 'head';

            if (!$isAssignedHead) {
                return response()->json(['error' => 'Only the assigned head can decline this request.'], 403);
            }

            if ($this->isHeadReviewingOwnSubmission($userId, (int) ($procurementRequest->employee_id ?? 0))) {
                return response()->json(['error' => 'You cannot decline your own submitted request.'], 403);
            }
        }

        // Update request status to rejected
        try {
            // Get the procurement request
            $procurementRequest = DB::table('procurement_requests')
                ->where('id', $validated['request_id'])
                ->first();

            DB::table('procurement_requests')
                ->where('id', $validated['request_id'])
                ->update([
                    'status' => 'rejected',
                    'rejection_reason' => $validated['reason'],
                    'completed_at' => now(),
                    'updated_at' => now(),
                ]);

            // Notify submitter about rejection (employee + linked head account if head-submitted)
            if ($procurementRequest && $procurementRequest->employee_id) {
                $this->notifyProcurementSubmitter(
                    (int) $procurementRequest->employee_id,
                    'procurement_request_rejected',
                    'Procurement Request Rejected',
                    'Your procurement request has been rejected. Reason: ' . $validated['reason'],
                    (int) $procurementRequest->id
                );
            }

            return response()->json(['success' => true, 'message' => 'Procurement request rejected successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Error rejecting request: ' . $e->getMessage()], 500);
        }
    }
}
