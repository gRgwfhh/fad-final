<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class BudgetController extends Controller
{
    // Submit a new PCV (Petty Cash Voucher) request
    public function submitRequest(Request $request)
    {
        try {
            // Validate incoming data
            $validated = $request->validate([
                'pcvDate' => 'required|date',
                'entityName' => 'required|string',
                'fundCluster' => 'nullable|string',
                'payeeOffice' => 'required|string',
                'address' => 'required|string',
                'responsibilityCenterCode' => 'required|string',
                'department' => 'nullable|string',
                'particulars' => 'required|array',
                'amounts' => 'required|array',
                'requestedByName' => 'required|string',
                'requestedByPosition' => 'nullable|string',
                'approvedByName' => 'nullable|string',
                'approvedByPosition' => 'nullable|string',
                'payeeName' => 'nullable|string',
                'payeeDate' => 'nullable|date',
                'cashReceivedBy' => 'nullable|string',
            ]);

            $userId = $request->session()->get('user_id');

            // Temporary PCV No. placeholder (real PCV No. assigned on approval)
            $pcvNo = 'PENDING-' . date('Y') . '-' . str_pad(DB::table('budget_requests')->count() + 1, 5, '0', STR_PAD_LEFT);

            // Create budget request record
            $insertData = [
                'user_id' => $userId,
                'pcv_no' => $pcvNo,
                'pcv_date' => $validated['pcvDate'],
                'entity_name' => $validated['entityName'],
                'fund_cluster' => $validated['fundCluster'] ?? '',
                'payee_office' => $validated['payeeOffice'],
                'address' => $validated['address'],
                'responsibility_center_code' => $validated['responsibilityCenterCode'],
                'particulars' => json_encode($validated['particulars']),
                'amounts' => json_encode($validated['amounts']),
                'requested_by_name' => $validated['requestedByName'],
                'requested_by_position' => $validated['requestedByPosition'] ?? '',
                'approved_by_name' => $validated['approvedByName'] ?? '',
                'approved_by_position' => $validated['approvedByPosition'] ?? '',
                'paid_by_name' => '',
                'paid_by_position' => 'Petty Cash Custodian',
                'cash_received_by' => $validated['cashReceivedBy'] ?? '',
                'payee_name' => $validated['payeeName'] ?? '',
                'payee_date' => $validated['payeeDate'] ?? now()->toDateString(),
                'total_amount_granted' => '',
                'or_invoice_no' => '',
                'amount_refunded' => '',
                'status' => 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ];

            if (Schema::hasColumn('budget_requests', 'department')) {
                $insertData['department'] = $validated['department'] ?? 'Budget';
            }

            $request_id = DB::table('budget_requests')->insertGetId($insertData);

            // Create notification for Budget Heads
            $budgetHeads = DB::table('heads')
                ->whereRaw('LOWER(department) IN (?, ?)', ['budget', 'budgeting'])
                ->get();

            foreach ($budgetHeads as $head) {
                DB::table('notifications')->insert([
                    'recipient_role' => 'head',
                    'recipient_id' => $head->id,
                    'type' => 'budget_request',
                    'title' => 'New PCV Request',
                    'message' => 'New PCV (Petty Cash Voucher) request submitted for approval',
                    'related_request_id' => $request_id,
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return redirect()->back()->with('success', 'PCV submitted successfully! A request code will be assigned once approved by the Budget Head.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to submit PCV: '.$e->getMessage())
                ->withInput();
        }
    }

    // Approve a budget request with Atomic Counter logic to prevent duplicate PCV numbers
    public function approveRequest(Request $request)
    {
        try {
            $validated = $request->validate([
                'request_id' => 'required|integer|exists:budget_requests,id',
                'approved_by_name' => 'required|string',
                'approved_by_position' => 'nullable|string',
                'fund_cluster' => 'required|string',
                'notes' => 'nullable|string',
            ]);

            $userId = $request->session()->get('user_id');
            
            // Retry logic for handling concurrent approvals
            $maxRetries = 5;
            $retryCount = 0;
            $lastException = null;
            
            while ($retryCount < $maxRetries) {
                try {
                    // Use atomic transaction to prevent race conditions and duplicate PCV numbers
                    $result = DB::transaction(function () use ($validated, $userId) {
                        // 1. Lock the specific record being updated to prevent concurrent modifications
                        $budgetRequest = DB::table('budget_requests')
                            ->where('id', $validated['request_id'])
                            ->lockForUpdate()
                            ->first();

                        if (!$budgetRequest) {
                            throw new \Exception('Budget request not found');
                        }

                        // Check if already approved
                        if ($budgetRequest->status === 'approved') {
                            throw new \Exception('This request has already been approved');
                        }

                        // 2. Generate unique PCV number with format: PCV-CCCC-YYYY-MM-SSSS
                        // PCV = Prefix
                        // CCCC = Petty Cash Custodian Code (Last 4 digits of Responsibility Center Code)
                        // YYYY = Year
                        // MM = Month
                        // SSSS = Serial number (atomic counter incremented per month-year-custodian)
                        
                        $custodianCode = substr($budgetRequest->responsibility_center_code, -4);
                        $year = date('Y');
                        $month = date('m');
                        
                        // 3. Lock all budget requests to ensure sequential numbering
                        // This aggressive locking prevents concurrent PCV generation for the same custodian
                        $lastPcvSequence = DB::table('budget_requests')
                            ->select(DB::raw('MAX(CAST(SUBSTRING(pcv_no, -4) AS UNSIGNED)) as max_sequence'))
                            ->where('responsibility_center_code', $budgetRequest->responsibility_center_code)
                            ->whereYear('created_at', $year)
                            ->whereMonth('created_at', $month)
                            ->whereNotNull('pcv_no')
                            ->where('pcv_no', '!=', 'PENDING%')
                            ->lockForUpdate()
                            ->first();

                        $sequence = 1;
                        if ($lastPcvSequence && $lastPcvSequence->max_sequence) {
                            $sequence = intval($lastPcvSequence->max_sequence) + 1;
                        }

                        // Ensure sequence doesn't exceed 4 digits
                        if ($sequence > 9999) {
                            throw new \Exception('PCV sequence number limit exceeded for this month');
                        }

                        $serialNumber = str_pad($sequence, 4, '0', STR_PAD_LEFT);
                        $pcvNo = 'PCV-' . $custodianCode . '-' . $year . '-' . $month . '-' . $serialNumber;

                        // 4. Update the budget request with the generated PCV number
                        // This update happens within the transaction and lock context, ensuring atomicity
                        DB::table('budget_requests')
                            ->where('id', $validated['request_id'])
                            ->update([
                                'pcv_no' => $pcvNo,
                                'fund_cluster' => $validated['fund_cluster'],
                                'status' => 'approved',
                                'approved_by_id' => $userId,
                                'approval_notes' => $validated['notes'],
                                'updated_at' => now(),
                            ]);

                        // 5. Create notification for the requester
                        DB::table('notifications')->insert([
                            'recipient_role' => 'employee',
                            'recipient_id' => $budgetRequest->user_id,
                            'type' => 'budget_request_approved',
                            'title' => 'PCV Approved',
                            'message' => 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: ' . $pcvNo,
                            'related_request_id' => $validated['request_id'],
                            'is_read' => false,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);

                        return [
                            'success' => true,
                            'pcv_no' => $pcvNo,
                            'request_id' => $validated['request_id'],
                        ];
                    });
                    
                    if ($request->expectsJson()) {
                        return response()->json($result);
                    }

                    return redirect()->back()->with('success', 'PCV approved successfully! PCV No: ' . $result['pcv_no']);
                } catch (\Illuminate\Database\QueryException $e) {
                    $lastException = $e;
                    // Check if it's a duplicate entry error
                    if (str_contains($e->getMessage(), 'DUPLICATE') || str_contains($e->getMessage(), '1062')) {
                        $retryCount++;
                        if ($retryCount < $maxRetries) {
                            // Wait before retrying to reduce lock contention
                            usleep(100000 * $retryCount); // 100ms * retry count
                            continue;
                        }
                    }
                    throw $e;
                }
            }
            
            throw $lastException ?? new \Exception('Failed to approve PCV after retries');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to approve PCV: ' . $e->getMessage());
        }
    }

    // Reject a budget request
    public function rejectRequest(Request $request)
    {
        try {
            $validated = $request->validate([
                'request_id' => 'required|integer|exists:budget_requests,id',
                'reason' => 'required|string',
            ]);

            $userId = $request->session()->get('user_id');

            // Update budget request status
            DB::table('budget_requests')
                ->where('id', $validated['request_id'])
                ->update([
                    'status' => 'rejected',
                    'rejected_by_id' => $userId,
                    'rejection_reason' => $validated['reason'],
                    'updated_at' => now(),
                ]);

            // Get the original requester
            $budgetRequest = DB::table('budget_requests')
                ->where('id', $validated['request_id'])
                ->first();

            // Notify the requester (employee)
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $budgetRequest->user_id,
                'type' => 'budget_request_rejected',
                'title' => 'PCV Rejected',
                'message' => 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: ' . $validated['reason'],
                'related_request_id' => $validated['request_id'],
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($request->expectsJson()) {
                return response()->json(['success' => true]);
            }

            return redirect()->back()->with('success', 'PCV rejected and employee notified!');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'error' => 'Failed to reject PCV: '.$e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to reject PCV: '.$e->getMessage());
        }
    }

    // Update liquidation details (Section II) after approval
    public function updateLiquidation(Request $request)
    {
        try {
            $validated = $request->validate([
                'request_id' => 'required|integer|exists:budget_requests,id',
                'totalAmountGranted' => 'required|string',
                'totalAmountPaidPerOR' => 'required|string',
                'amountRefunded' => 'required|string',
                'payeeDate' => 'nullable|date',
            ]);

            $userId = $request->session()->get('user_id');

            $budgetRequest = DB::table('budget_requests')
                ->where('id', $validated['request_id'])
                ->first();

            if (! $budgetRequest || (int) $budgetRequest->user_id !== (int) $userId) {
                return redirect()->back()->with('error', 'Unauthorized to update this request.');
            }

            if ($budgetRequest->status !== 'approved') {
                return redirect()->back()->with('error', 'Request is not approved yet.');
            }

            DB::table('budget_requests')
                ->where('id', $validated['request_id'])
                ->update([
                    'total_amount_granted' => $validated['totalAmountGranted'],
                    'or_invoice_no' => $validated['totalAmountPaidPerOR'],
                    'amount_refunded' => $validated['amountRefunded'],
                    'payee_date' => $validated['payeeDate'] ?? $budgetRequest->payee_date,
                    'status' => 'liquidated',
                    'updated_at' => now(),
                ]);

            // Notify budget heads that liquidation has been submitted
            $budgetHeads = DB::table('heads')
                ->whereRaw('LOWER(department) IN (?, ?)', ['budget', 'budgeting'])
                ->get();

            foreach ($budgetHeads as $head) {
                DB::table('notifications')->insert([
                    'recipient_role' => 'head',
                    'recipient_id' => $head->id,
                    'type' => 'budget_liquidation_submitted',
                    'title' => 'PCV Liquidation Submitted',
                    'message' => 'Employee has submitted liquidation for PCV: ' . $budgetRequest->pcv_no,
                    'related_request_id' => $validated['request_id'],
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return redirect()->back()->with('success', 'Liquidation details submitted successfully.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to submit liquidation details: '.$e->getMessage());
        }
    }

    // Get budget requests for head approval
    public function getBudgetRequests(Request $request)
    {
        try {
            $userId = $request->session()->get('user_id');

            // Get all budget requests with employee details
            $budgetRequests = DB::table('budget_requests')
                ->leftJoin('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.entity_name',
                    'budget_requests.status',
                    'budget_requests.created_at',
                    'employees.first_name',
                    'employees.middle_name',
                    'employees.last_name'
                )
                ->orderBy('budget_requests.created_at', 'desc')
                ->get();

            $unreadCount = DB::table('notifications')
                ->where('recipient_role', 'head')
                ->where('recipient_id', $userId)
                ->where('is_read', false)
                ->count();

            return Inertia::render('Head/BudgetRequests', [
                'budgetRequests' => $budgetRequests,
                'unreadNotifications' => $unreadCount,
            ]);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to load budget requests: '.$e->getMessage());
        }
    }

    // Get single budget request details
    public function getRequestDetails($id)
    {
        try {
            $budgetRequest = DB::table('budget_requests')
                ->where('id', $id)
                ->first();

            if (! $budgetRequest) {
                return redirect()->back()->with('error', 'Budget request not found');
            }

            return response()->json([
                'id' => $budgetRequest->id,
                'pcv_no' => $budgetRequest->pcv_no,
                'pcv_date' => $budgetRequest->pcv_date,
                'entity_name' => $budgetRequest->entity_name,
                'fund_cluster' => $budgetRequest->fund_cluster,
                'department' => $budgetRequest->department ?? 'Budget',
                'payee_office' => $budgetRequest->payee_office,
                'address' => $budgetRequest->address,
                'responsibility_center_code' => $budgetRequest->responsibility_center_code,
                'particulars' => json_decode($budgetRequest->particulars, true),
                'amounts' => json_decode($budgetRequest->amounts, true),
                'requested_by_name' => $budgetRequest->requested_by_name,
                'requested_by_position' => $budgetRequest->requested_by_position,
                'approved_by_name' => $budgetRequest->approved_by_name,
                'approved_by_position' => $budgetRequest->approved_by_position,
                'paid_by_name' => $budgetRequest->paid_by_name,
                'paid_by_position' => $budgetRequest->paid_by_position,
                'cash_received_by' => $budgetRequest->cash_received_by,
                'payee_name' => $budgetRequest->payee_name,
                'payee_date' => $budgetRequest->payee_date,
                'total_amount_granted' => $budgetRequest->total_amount_granted,
                'or_invoice_no' => $budgetRequest->or_invoice_no,
                'amount_refunded' => $budgetRequest->amount_refunded,
                'status' => $budgetRequest->status,
                'approval_notes' => $budgetRequest->approval_notes,
                'rejection_reason' => $budgetRequest->rejection_reason,
                'created_at' => $budgetRequest->created_at,
                'updated_at' => $budgetRequest->updated_at,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load request details: '.$e->getMessage()], 500);
        }
    }

    // Get liquidations for head review
    public function getLiquidations(Request $request)
    {
        try {
            $userId = $request->session()->get('user_id');

            // Get all liquidated budget requests with employee details
            $liquidations = DB::table('budget_requests')
                ->leftJoin('employees', 'budget_requests.user_id', '=', 'employees.id')
                ->where('budget_requests.status', 'liquidated')
                ->select(
                    'budget_requests.id',
                    'budget_requests.pcv_no',
                    'budget_requests.user_id',
                    'budget_requests.status',
                    'budget_requests.created_at',
                    'budget_requests.updated_at',
                    'budget_requests.department',
                    'employees.first_name',
                    'employees.middle_name',
                    'employees.last_name'
                )
                ->orderBy('budget_requests.updated_at', 'desc')
                ->get();

            $unreadCount = DB::table('notifications')
                ->where('recipient_role', 'head')
                ->where('recipient_id', $userId)
                ->where('is_read', false)
                ->count();

            return Inertia::render('Head/BudgetLiquidations', [
                'liquidations' => $liquidations,
                'unreadNotifications' => $unreadCount,
            ]);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to load liquidations: '.$e->getMessage());
        }
    }
}
