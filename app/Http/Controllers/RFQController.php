<?php

namespace App\Http\Controllers;

use App\Helpers\EmailNotificationHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class RFQController extends Controller
{
    private function notifyRfqSubmitter(int $employeeId, string $type, string $title, string $message, int $relatedRequestId): void
    {
        if ($employeeId <= 0) {
            return;
        }

        DB::table('notifications')->insert([
            'recipient_id' => $employeeId,
            'recipient_role' => 'employee',
            'related_request_id' => $relatedRequestId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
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
                'recipient_id' => $head->id,
                'recipient_role' => 'head',
                'related_request_id' => $relatedRequestId,
                'type' => $type,
                'title' => $title,
                'message' => $message,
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

    private function resolveSubmitterProfile(Request $request): array
    {
        $role = $request->session()->get('role');
        $sessionUserId = (int) $request->session()->get('user_id');

        if (!in_array($role, ['employee', 'head'], true) || $sessionUserId <= 0) {
            return [
                'ok' => false,
                'error' => 'Unauthorized',
                'status' => 403,
            ];
        }

        if ($role === 'employee') {
            $employee = DB::table('employees')->where('id', $sessionUserId)->first();

            if (!$employee) {
                return [
                    'ok' => false,
                    'error' => 'Employee not found',
                    'status' => 404,
                ];
            }

            return [
                'ok' => true,
                'role' => 'employee',
                'session_user_id' => $sessionUserId,
                'employee' => $employee,
            ];
        }

        $head = DB::table('heads')->where('id', $sessionUserId)->first();
        if (!$head) {
            return [
                'ok' => false,
                'error' => 'Head not found',
                'status' => 404,
            ];
        }

        $employee = DB::table('employees')->where('email', $head->email)->first();
        if (!$employee) {
            return [
                'ok' => false,
                'error' => 'Linked employee profile not found for this head account',
                'status' => 404,
            ];
        }

        return [
            'ok' => true,
            'role' => 'head',
            'session_user_id' => $sessionUserId,
            'employee' => $employee,
            'head' => $head,
        ];
    }

    private function isHeadReviewingOwnRfq(int $headId, ?int $employeeId): bool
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

    public function checkSubmissionStatus(Request $request, $procurementRequestId)
    {
        $profile = $this->resolveSubmitterProfile($request);
        if (!($profile['ok'] ?? false)) {
            return response()->json(['success' => false, 'error' => $profile['error']], $profile['status'] ?? 403);
        }

        $role = $profile['role'];
        $sessionUserId = (int) $profile['session_user_id'];
        $employeeRecord = $profile['employee'];

        $procurementRequest = DB::table('procurement_requests')
            ->where('id', $procurementRequestId)
            ->where(function ($query) use ($employeeRecord, $role, $sessionUserId) {
                $query->where('employee_id', $employeeRecord->id);
                if ($role === 'head') {
                    // Backward compatibility for legacy rows created with head session id.
                    $query->orWhere('employee_id', $sessionUserId);
                }
            })
            ->where('status', 'approved')
            ->first();

        if (!$procurementRequest) {
            return response()->json(['success' => false, 'error' => 'Approved procurement request not found'], 404);
        }

        $existingActiveRfq = DB::table('rfq')
            ->where('procurement_request_id', $procurementRequestId)
            ->where('employee_id', $employeeRecord->id)
            ->whereIn('status', ['pending', 'approved'])
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->first(['status', 'rfq_number']);

        return response()->json([
            'success' => true,
            'has_submitted_rfq' => (bool) $existingActiveRfq,
            'rfq_status' => $existingActiveRfq->status ?? null,
            'rfq_number' => $existingActiveRfq->rfq_number ?? null,
        ]);
    }

    public function showForm(Request $request, $procurementRequestId)
    {
        $profile = $this->resolveSubmitterProfile($request);
        if (!($profile['ok'] ?? false)) {
            return redirect('/login');
        }

        $role = $profile['role'];
        $sessionUserId = $profile['session_user_id'];
        $employeeRecord = $profile['employee'];
        $dashboardPath = $role === 'head' ? '/head_dashboard' : '/employee_dashboard';

        $procurementRequest = DB::table('procurement_requests')
            ->where('id', $procurementRequestId)
            ->where(function ($query) use ($employeeRecord, $role, $sessionUserId) {
                $query->where('employee_id', $employeeRecord->id);
                if ($role === 'head') {
                    // Backward compatibility for legacy rows created with head session id.
                    $query->orWhere('employee_id', $sessionUserId);
                }
            })
            ->where('status', 'approved')
            ->first();

        if (!$procurementRequest) {
            return redirect($dashboardPath)->with('error', 'Approved procurement request not found');
        }

        $existingActiveRfq = DB::table('rfq')
            ->where('procurement_request_id', $procurementRequestId)
            ->where('employee_id', $employeeRecord->id)
            ->whereIn('status', ['pending', 'approved'])
            ->exists();

        if ($existingActiveRfq) {
            return redirect($dashboardPath)->with('error', 'An RFQ is already submitted for this approved request. You can only resubmit if it was rejected.');
        }

        $unreadNotifications = DB::table('notifications')
            ->where('recipient_id', $sessionUserId)
            ->where('recipient_role', $role)
            ->where('is_read', false)
            ->where('created_at', '>=', now()->subDays(14))
            ->count();

        return Inertia::render('Employee/RequestForQuotation', [
            'employee' => [
                'id' => $employeeRecord->id,
                'first_name' => $employeeRecord->first_name,
                'last_name' => $employeeRecord->last_name,
                'email' => $employeeRecord->email,
            ],
            'procurementRequest' => [
                'id' => $procurementRequest->id,
                'pr_number' => $procurementRequest->pr_number,
                'form_data' => $procurementRequest->form_data,
                'status' => $procurementRequest->status,
            ],
            'role' => $role,
            'unreadNotifications' => $unreadNotifications,
        ]);
    }

    public function submitRequest(Request $request)
    {
        try {
            $profile = $this->resolveSubmitterProfile($request);
            if (!($profile['ok'] ?? false)) {
                return response()->json(['success' => false, 'error' => $profile['error']], $profile['status'] ?? 403);
            }

            $role = $profile['role'];
            $sessionUserId = $profile['session_user_id'];
            $employeeRecord = $profile['employee'];

            $procurementRequestId = $request->input('procurementRequestId');

            // Verify the procurement request exists and is approved
            $procurementRequest = DB::table('procurement_requests')
                ->where('id', $procurementRequestId)
                ->where(function ($query) use ($employeeRecord, $role, $sessionUserId) {
                    $query->where('employee_id', $employeeRecord->id);
                    if ($role === 'head') {
                        // Backward compatibility for legacy rows created with head session id.
                        $query->orWhere('employee_id', $sessionUserId);
                    }
                })
                ->where('status', 'approved')
                ->first();

            if (!$procurementRequest) {
                return response()->json(['success' => false, 'error' => 'Procurement request not found or not approved'], 404);
            }

            $existingActiveRfq = DB::table('rfq')
                ->where('procurement_request_id', $procurementRequestId)
                ->where('employee_id', $employeeRecord->id)
                ->whereIn('status', ['pending', 'approved'])
                ->exists();

            if ($existingActiveRfq) {
                return response()->json([
                    'success' => false,
                    'error' => 'You already have a pending or approved RFQ for this approved request. You can only submit again if the RFQ was rejected.',
                ], 422);
            }

            // Generate RFQ number (RFQ-YYYY-MM-XXX)
            $currentDate = now();
            $year = $currentDate->format('Y');
            $month = $currentDate->format('m');

            $lastRfq = DB::table('rfq')
                ->whereYear('created_at', $year)
                ->whereMonth('created_at', $month)
                ->orderBy('id', 'desc')
                ->first();

            $sequence = $lastRfq ? (intval(substr($lastRfq->rfq_number, -3)) + 1) : 1;
            $rfqNumber = sprintf('RFQ-%s-%s-%03d', $year, $month, $sequence);

            // Store RFQ
            $rfqId = DB::table('rfq')->insertGetId([
                'procurement_request_id' => $procurementRequestId,
                'employee_id' => $employeeRecord->id,
                'rfq_number' => $rfqNumber,
                'form_data' => json_encode($request->except('procurementRequestId')),
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Get both Procurement and Supplies heads
            $heads = DB::table('heads')
                ->whereIn('department', ['Procurement', 'Supplies'])
                ->select('id as head_id', 'first_name', 'last_name', 'department')
                ->get();

            // Notify all heads
            foreach ($heads as $head) {
                DB::table('notifications')->insert([
                    'recipient_id' => $head->head_id,
                    'recipient_role' => 'head',
                    'related_request_id' => $rfqId,
                    'type' => 'rfq_submitted',
                    'title' => 'New RFQ Submitted',
                    'message' => "{$employeeRecord->first_name} {$employeeRecord->last_name} has submitted a Request for Quotation ({$rfqNumber})",
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                EmailNotificationHelper::sendHeadRequestNotification(
                    (int) $head->head_id,
                    trim(((string) $employeeRecord->first_name) . ' ' . ((string) $employeeRecord->last_name)),
                    'Request for Quotation',
                    (string) ($procurementRequest->department ?? 'Procurement'),
                    (int) $rfqId,
                    (string) ($employeeRecord->email ?? '')
                );
            }

            DB::table('notifications')->insert([
                'recipient_id' => $sessionUserId,
                'recipient_role' => $role,
                'related_request_id' => $rfqId,
                'type' => 'rfq_submitted',
                'title' => 'RFQ Submitted',
                'message' => "Your Request for Quotation ({$rfqNumber}) has been submitted and is pending review.",
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            EmailNotificationHelper::sendToRecipient(
                $role,
                (int) $sessionUserId,
                'RFQ Submitted',
                "Your Request for Quotation ({$rfqNumber}) has been submitted and is pending review.",
                url($role === 'head' ? '/head_dashboard' : '/employee_dashboard')
            );

            return response()->json([
                'success' => true,
                'message' => 'RFQ submitted successfully',
                'rfq_number' => $rfqNumber,
            ]);

        } catch (\Exception $e) {
            Log::error('RFQ submission error: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'An error occurred while submitting RFQ'], 500);
        }
    }

    public function approveRequest(Request $request)
    {
        try {
            if ($request->session()->get('role') !== 'head') {
                return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
            }

            $id = $request->session()->get('user_id');
            $headRecord = DB::table('heads')->where('id', $id)->first();

            if (!$headRecord || !in_array($headRecord->department, ['Procurement', 'Supplies'])) {
                return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
            }

            $rfqId = $request->input('request_id');

            $rfq = DB::table('rfq')
                ->where('id', $rfqId)
                ->where('status', 'pending')
                ->first();

            if (!$rfq) {
                return response()->json(['success' => false, 'error' => 'RFQ not found or already processed'], 404);
            }

            if ($this->isHeadReviewingOwnRfq((int) $id, (int) ($rfq->employee_id ?? 0))) {
                return response()->json(['success' => false, 'error' => 'You cannot approve your own submitted request.'], 403);
            }

            if (!empty($rfq->procurement_request_id)) {
                $linkedProcurementRequest = DB::table('procurement_requests')
                    ->where('id', $rfq->procurement_request_id)
                    ->first();

                if ($linkedProcurementRequest) {
                    $isAssignedHead = (int) ($linkedProcurementRequest->assigned_to ?? 0) === (int) $id
                        && ($linkedProcurementRequest->assigned_role ?? null) === 'head';

                    if (!$isAssignedHead) {
                        return response()->json(['success' => false, 'error' => 'Only the assigned head can approve this RFQ.'], 403);
                    }
                }
            }

            DB::table('rfq')
                ->where('id', $rfqId)
                ->update([
                    'status' => 'approved',
                    'updated_at' => now(),
                ]);

            $this->notifyRfqSubmitter(
                (int) ($rfq->employee_id ?? 0),
                'rfq_approved',
                'RFQ Approved',
                "Your Request for Quotation ({$rfq->rfq_number}) has been approved by {$headRecord->first_name} {$headRecord->last_name}",
                (int) $rfqId
            );

            return response()->json(['success' => true, 'message' => 'RFQ approved successfully']);

        } catch (\Exception $e) {
            Log::error('RFQ approval error: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'An error occurred'], 500);
        }
    }

    public function rejectRequest(Request $request)
    {
        try {
            if ($request->session()->get('role') !== 'head') {
                return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
            }

            $id = $request->session()->get('user_id');
            $headRecord = DB::table('heads')->where('id', $id)->first();

            if (!$headRecord || !in_array($headRecord->department, ['Procurement', 'Supplies'])) {
                return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
            }

            $rfqId = $request->input('request_id');
            $reason = $request->input('reason');

            if (!$reason || strlen(trim($reason)) < 5) {
                return response()->json(['success' => false, 'error' => 'Rejection reason must be at least 5 characters'], 400);
            }

            $rfq = DB::table('rfq')
                ->where('id', $rfqId)
                ->where('status', 'pending')
                ->first();

            if (!$rfq) {
                return response()->json(['success' => false, 'error' => 'RFQ not found or already processed'], 404);
            }

            if ($this->isHeadReviewingOwnRfq((int) $id, (int) ($rfq->employee_id ?? 0))) {
                return response()->json(['success' => false, 'error' => 'You cannot decline your own submitted request.'], 403);
            }

            if (!empty($rfq->procurement_request_id)) {
                $linkedProcurementRequest = DB::table('procurement_requests')
                    ->where('id', $rfq->procurement_request_id)
                    ->first();

                if ($linkedProcurementRequest) {
                    $isAssignedHead = (int) ($linkedProcurementRequest->assigned_to ?? 0) === (int) $id
                        && ($linkedProcurementRequest->assigned_role ?? null) === 'head';

                    if (!$isAssignedHead) {
                        return response()->json(['success' => false, 'error' => 'Only the assigned head can decline this RFQ.'], 403);
                    }
                }
            }

            DB::table('rfq')
                ->where('id', $rfqId)
                ->update([
                    'status' => 'rejected',
                    'rejection_reason' => $reason,
                    'updated_at' => now(),
                ]);

            $this->notifyRfqSubmitter(
                (int) ($rfq->employee_id ?? 0),
                'rfq_rejected',
                'RFQ Rejected',
                "Your Request for Quotation ({$rfq->rfq_number}) has been rejected by {$headRecord->first_name} {$headRecord->last_name}. Reason: {$reason}",
                (int) $rfqId
            );

            return response()->json(['success' => true, 'message' => 'RFQ rejected successfully']);

        } catch (\Exception $e) {
            Log::error('RFQ rejection error: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'An error occurred'], 500);
        }
    }
}
