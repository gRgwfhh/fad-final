<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProcurementController extends Controller
{
    /**
     * Submit a procurement request
     */
    public function submitRequest(Request $request)
    {
        $employeeId = $request->session()->get('user_id');
        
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
            
            \Log::info('Approve request attempt', ['role' => $role, 'userId' => $userId, 'body' => $request->all()]);
            
            if (!in_array($role, ['admin', 'head'])) {
                return response()->json(['error' => 'Unauthorized - only admins and heads can approve'], 403);
            }

            $validated = $request->validate([
                'request_id' => 'required|integer',
            ]);

            \Log::info('Request validation passed', ['request_id' => $validated['request_id']]);

            $procurementRequest = DB::table('procurement_requests')->where('id', $validated['request_id'])->first();

            if (!$procurementRequest) {
                \Log::warning('Procurement request not found', ['request_id' => $validated['request_id']]);
                return response()->json(['error' => 'Request not found'], 404);
            }

            \Log::info('Found procurement request', ['request' => $procurementRequest]);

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
                \Log::info('Generated new PR number', ['prNumber' => $prNumber]);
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

            \Log::info('Update result', ['updateResult' => $updateResult, 'request_id' => $validated['request_id']]);

            // Notify employee about approval
            if ($procurementRequest && $procurementRequest->employee_id) {
                DB::table('notifications')->insert([
                    'recipient_role' => 'employee',
                    'recipient_id' => $procurementRequest->employee_id,
                    'type' => 'procurement_request_approved',
                    'title' => 'Procurement Request Approved',
                    'message' => 'Your purchase request (PR ' . $prNumber . ') has been approved.',
                    'related_request_id' => $validated['request_id'],
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return response()->json(['success' => true, 'message' => 'Procurement request approved successfully', 'pr_number' => $prNumber]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('Validation error in approve', ['errors' => $e->errors()]);
            return response()->json(['error' => 'Invalid request ID', 'details' => $e->errors()], 422);
        } catch (\Exception $e) {
            \Log::error('Exception in approve', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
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

            // Notify the employee that their request was rejected
            if ($procurementRequest && $procurementRequest->employee_id) {
                DB::table('notifications')->insert([
                    'recipient_role' => 'employee',
                    'recipient_id' => $procurementRequest->employee_id,
                    'type' => 'procurement_request_rejected',
                    'title' => 'Procurement Request Rejected',
                    'message' => 'Your procurement request has been rejected. Reason: ' . $validated['reason'],
                    'related_request_id' => $procurementRequest->id,
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return response()->json(['success' => true, 'message' => 'Procurement request rejected successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Error rejecting request: ' . $e->getMessage()], 500);
        }
    }
}
