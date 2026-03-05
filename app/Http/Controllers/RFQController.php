<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class RFQController extends Controller
{
    public function checkSubmissionStatus(Request $request, $procurementRequestId)
    {
        if ($request->session()->get('role') !== 'employee') {
            return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
        }

        $id = $request->session()->get('user_id');
        $employeeRecord = DB::table('employees')->where('id', $id)->first();

        if (!$employeeRecord) {
            return response()->json(['success' => false, 'error' => 'Employee not found'], 404);
        }

        $procurementRequest = DB::table('procurement_requests')
            ->where('id', $procurementRequestId)
            ->where('employee_id', $employeeRecord->id)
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
        if ($request->session()->get('role') !== 'employee') {
            return redirect('/login');
        }

        $id = $request->session()->get('user_id');
        $employeeRecord = DB::table('employees')->where('id', $id)->first();

        if (!$employeeRecord) {
            return redirect('/employee_dashboard')->with('error', 'Employee record not found');
        }

        $procurementRequest = DB::table('procurement_requests')
            ->where('id', $procurementRequestId)
            ->where('employee_id', $employeeRecord->id)
            ->where('status', 'approved')
            ->first();

        if (!$procurementRequest) {
            return redirect('/employee_dashboard')->with('error', 'Approved procurement request not found');
        }

        $existingActiveRfq = DB::table('rfq')
            ->where('procurement_request_id', $procurementRequestId)
            ->where('employee_id', $employeeRecord->id)
            ->whereIn('status', ['pending', 'approved'])
            ->exists();

        if ($existingActiveRfq) {
            return redirect('/employee_dashboard')->with('error', 'An RFQ is already submitted for this approved request. You can only resubmit if it was rejected.');
        }

        $unreadNotifications = DB::table('notifications')
            ->where('recipient_id', $id)
            ->where('recipient_role', 'employee')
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
            'unreadNotifications' => $unreadNotifications,
        ]);
    }

    public function submitRequest(Request $request)
    {
        try {
            if ($request->session()->get('role') !== 'employee') {
                return response()->json(['success' => false, 'error' => 'Unauthorized'], 403);
            }

            $id = $request->session()->get('user_id');
            $employeeRecord = DB::table('employees')->where('id', $id)->first();

            if (!$employeeRecord) {
                return response()->json(['success' => false, 'error' => 'Employee not found'], 404);
            }

            $procurementRequestId = $request->input('procurementRequestId');

            // Verify the procurement request exists and is approved
            $procurementRequest = DB::table('procurement_requests')
                ->where('id', $procurementRequestId)
                ->where('employee_id', $employeeRecord->id)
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
            }

            return response()->json([
                'success' => true,
                'message' => 'RFQ submitted successfully',
                'rfq_number' => $rfqNumber,
            ]);

        } catch (\Exception $e) {
            \Log::error('RFQ submission error: ' . $e->getMessage());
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

            DB::table('rfq')
                ->where('id', $rfqId)
                ->update([
                    'status' => 'approved',
                    'updated_at' => now(),
                ]);

            // Get employee for notification
            $employee = DB::table('employees')->where('id', $rfq->employee_id)->first();

            // Notify employee
            DB::table('notifications')->insert([
                'recipient_id' => $employee->id,
                'recipient_role' => 'employee',
                'related_request_id' => $rfqId,
                'type' => 'rfq_approved',
                'title' => 'RFQ Approved',
                'message' => "Your Request for Quotation ({$rfq->rfq_number}) has been approved by {$headRecord->first_name} {$headRecord->last_name}",
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json(['success' => true, 'message' => 'RFQ approved successfully']);

        } catch (\Exception $e) {
            \Log::error('RFQ approval error: ' . $e->getMessage());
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

            DB::table('rfq')
                ->where('id', $rfqId)
                ->update([
                    'status' => 'rejected',
                    'rejection_reason' => $reason,
                    'updated_at' => now(),
                ]);

            // Get employee for notification
            $employee = DB::table('employees')->where('id', $rfq->employee_id)->first();

            // Notify employee
            DB::table('notifications')->insert([
                'recipient_id' => $employee->id,
                'recipient_role' => 'employee',
                'related_request_id' => $rfqId,
                'type' => 'rfq_rejected',
                'title' => 'RFQ Rejected',
                'message' => "Your Request for Quotation ({$rfq->rfq_number}) has been rejected by {$headRecord->first_name} {$headRecord->last_name}. Reason: {$reason}",
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json(['success' => true, 'message' => 'RFQ rejected successfully']);

        } catch (\Exception $e) {
            \Log::error('RFQ rejection error: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'An error occurred'], 500);
        }
    }
}
