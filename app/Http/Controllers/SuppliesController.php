<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SuppliesController extends Controller
{
    // Submit a new RIS (Requisition and Issue Slip) request
    public function submitRequest(Request $request)
    {
        try {
            // Validate incoming data
            $validated = $request->validate([
                'entityName' => 'required|string',
                'division' => 'required|string',
                'office' => 'required|string',
                'fundCluster' => 'required|string',
                'responsibilityCenterCode' => 'required|string',
                'purpose' => 'required|string',
                'items' => 'required|array',
                'requestedBy' => 'required|array',
                'requestedBy.designation' => 'nullable|string',
                'approvedBy' => 'nullable|array',
                'issuedBy' => 'nullable|array',
                'receivedBy' => 'nullable|array',
            ]);

            $userId = $request->session()->get('user_id');

            // Create supplies request record
            $request_id = DB::table('supplies_requests')->insertGetId([
                'user_id' => $userId,
                'ris_no' => uniqid('PENDING-'),
                'entity_name' => $validated['entityName'],
                'division' => $validated['division'],
                'office' => $validated['office'],
                'fund_cluster' => $validated['fundCluster'],
                'responsibility_center_code' => $validated['responsibilityCenterCode'],
                'purpose' => $validated['purpose'],
                'items' => json_encode($validated['items']),
                'requested_by' => json_encode($validated['requestedBy']),
                'approved_by' => json_encode($validated['approvedBy'] ?? []),
                'issued_by' => json_encode($validated['issuedBy'] ?? []),
                'received_by' => json_encode($validated['receivedBy'] ?? []),
                'status' => 'submitted',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            // Create notification for supervisors
            $heads = DB::table('heads')
                ->whereRaw('LOWER(department) = ?', ['supplies'])
                ->get();

            foreach ($heads as $head) {
                DB::table('notifications')->insert([
                    'recipient_role' => 'head',
                    'recipient_id' => $head->id,
                    'type' => 'supplies_request',
                    'title' => 'New RIS Request',
                    'message' => 'New RIS (Requisition and Issue Slip) request submitted',
                    'related_request_id' => $request_id,
                    'is_read' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return redirect()->back()->with('success', 'RIS submitted successfully!');
        } catch (\Exception $e) {
            return redirect()->back()
                ->with('error', 'Failed to submit RIS: '.$e->getMessage())
                ->withInput();
        }
    }

    // Approve a supplies request
    public function approveRequest(Request $request)
    {
        try {
            // Check user authentication FIRST
            $userId = $request->session()->get('user_id');
            if (!$userId) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Your session has expired. Please log in again and try again.'], 401);
                }
                return redirect('/login');
            }

            // Validate with custom error responses
            try {
                $validated = $request->validate([
                    'request_id' => 'required|integer|exists:supplies_requests,id',
                    'notes' => 'nullable|string',
                    'items' => 'nullable|array',
                    'items.*.stockAvailable' => 'required_with:items|string',
                    'items.*.issueQty' => 'required_with:items|string',
                    'items.*.remarks' => 'required_with:items|string',
                ]);
            } catch (\Illuminate\Validation\ValidationException $e) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Validation failed: ' . implode(', ', $e->errors()['request_id'] ?? ['Invalid request ID'])], 422);
                }
                throw $e;
            }

            // Get supplies request
            $suppliesRequest = DB::table('supplies_requests')->where('id', $validated['request_id'])->first();

            // Get head info
            $head = DB::table('heads')->where('id', $userId)->first();
            if ($head) {
                $headName = trim(($head->first_name ?? '') . ' ' . ($head->last_name ?? ''));
                $headName = $headName ?: 'Supplies Head';
                $headDesignation = $head->designation ?? 'Supplies Head';
            } else {
                $headName = 'Supplies Head';
                $headDesignation = 'Supplies Head';
            }

            // Generate RIS No
            $approvedCount = DB::table('supplies_requests')->where('status', 'approved')->count();
            $risNo = date('Y') . '-' . str_pad($approvedCount + 1, 5, '0', STR_PAD_LEFT);

            $approvedBy = ['printedName' => $headName, 'designation' => $headDesignation, 'date' => now()->toDateString()];
            $issuedBy = ['printedName' => $headName, 'designation' => $headDesignation, 'date' => now()->toDateString()];
            $receivedBy = ['printedName' => $headName, 'designation' => $headDesignation, 'date' => now()->toDateString()];

            // Get the items data from the request or use existing items
            $items = $validated['items'] ?? [];
            
            // If items are provided, merge them with existing items to preserve all fields
            if (!empty($items) && !empty($suppliesRequest->items)) {
                $existingItems = json_decode($suppliesRequest->items, true) ?? [];
                // Merge provided items with existing items to preserve original fields
                foreach ($items as $key => $item) {
                    if (isset($existingItems[$key])) {
                        // Preserve original fields and update with new stock data
                        $items[$key] = array_merge($existingItems[$key], $item);
                    }
                }
            } elseif (empty($items)) {
                // If no items provided, use existing items
                $items = json_decode($suppliesRequest->items, true) ?? [];
            }

            // Check if user exists in users table before setting approved_by_id
            $userExists = DB::table('users')->where('id', $userId)->exists();

            // Update supplies request
            $updateData = [
                'ris_no' => $risNo,
                'status' => 'approved',
                'approved_by' => json_encode($approvedBy),
                'issued_by' => json_encode($issuedBy),
                'received_by' => json_encode($receivedBy),
                'items' => json_encode($items),
                'approval_notes' => $validated['notes'] ?? null,
                'updated_at' => now(),
            ];
            
            // Only set approved_by_id if user exists in users table
            if ($userExists) {
                $updateData['approved_by_id'] = $userId;
            }

            DB::table('supplies_requests')
                ->where('id', $validated['request_id'])
                ->update($updateData);

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $suppliesRequest->user_id,
                'type' => 'supplies_approved',
                'title' => 'RIS Approved',
                'message' => 'Your RIS (Requisition and Issue Slip) has been approved. RIS No: ' . $risNo,
                'related_request_id' => $validated['request_id'],
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($request->expectsJson()) {
                return response()->json(['success' => true, 'ris_no' => $risNo]);
            }

            return redirect()->back()->with('success', 'RIS approved successfully! RIS No: ' . $risNo);
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'error' => 'Error: ' . $e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to approve RIS: ' . $e->getMessage());
        }
    }

    // Reject a supplies request
    public function rejectRequest(Request $request)
    {
        try {
            // Check user authentication FIRST
            $userId = $request->session()->get('user_id');
            if (!$userId) {
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'error' => 'Your session has expired. Please log in again and try again.'], 401);
                }
                return redirect('/login');
            }

            // Validate with custom error responses
            try {
                $validated = $request->validate([
                    'request_id' => 'required|integer|exists:supplies_requests,id',
                    'reason' => 'required|string',
                ]);
            } catch (\Illuminate\Validation\ValidationException $e) {
                if ($request->expectsJson()) {
                    $errors = $e->errors();
                    $errorMsg = 'Validation failed';
                    if (isset($errors['request_id'])) {
                        $errorMsg = implode(', ', $errors['request_id']);
                    }
                    if (isset($errors['reason'])) {
                        $errorMsg = implode(', ', $errors['reason']);
                    }
                    return response()->json(['success' => false, 'error' => $errorMsg], 422);
                }
                throw $e;
            }

            // Get supplies request
            $suppliesRequest = DB::table('supplies_requests')->where('id', $validated['request_id'])->first();

            // Update supplies request status
            DB::table('supplies_requests')
                ->where('id', $validated['request_id'])
                ->update([
                    'status' => 'rejected',
                    'rejected_by_id' => $userId,
                    'rejection_reason' => $validated['reason'],
                    'updated_at' => now(),
                ]);

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $suppliesRequest->user_id,
                'type' => 'supplies_rejected',
                'title' => 'RIS Rejected',
                'message' => 'Your RIS (Requisition and Issue Slip) has been rejected. Reason: ' . $validated['reason'],
                'related_request_id' => $validated['request_id'],
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($request->expectsJson()) {
                return response()->json(['success' => true]);
            }

            return redirect()->back()->with('success', 'RIS rejected successfully!');
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'error' => 'Error: ' . $e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to reject RIS: ' . $e->getMessage());
        }
    }

    // Get supplies requests for head approval
    public function getSuppliesRequests(Request $request)
    {
        try {
            $userId = $request->session()->get('user_id');

            // Get head details
            $head = DB::table('heads')->where('id', $userId)->first();

            // Get all supplies requests with employee details
            $suppliesRequests = DB::table('supplies_requests')
                ->leftJoin('employees', 'supplies_requests.user_id', '=', 'employees.id')
                ->select(
                    'supplies_requests.id',
                    'supplies_requests.ris_no',
                    'supplies_requests.entity_name',
                    'supplies_requests.status',
                    'supplies_requests.created_at',
                    'employees.first_name',
                    'employees.middle_name',
                    'employees.last_name'
                )
                ->orderBy('supplies_requests.created_at', 'desc')
                ->get();

            $unreadCount = DB::table('notifications')
                ->where('recipient_role', 'head')
                ->where('recipient_id', $userId)
                ->where('is_read', false)
                ->count();

            return Inertia::render('Head/SuppliesRequests', [
                'head' => $head,
                'suppliesRequests' => $suppliesRequests,
                'unreadNotifications' => $unreadCount,
            ]);
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Failed to load supplies requests: '.$e->getMessage());
        }
    }

    // Get single supplies request details
    public function getRequestDetails($id)
    {
        try {
            $suppliesRequest = DB::table('supplies_requests')
                ->where('id', $id)
                ->first();

            if (! $suppliesRequest) {
                return redirect()->back()->with('error', 'Supplies request not found');
            }

            return response()->json([
                'id' => $suppliesRequest->id,
                'ris_no' => $suppliesRequest->ris_no,
                'entity_name' => $suppliesRequest->entity_name,
                'division' => $suppliesRequest->division,
                'office' => $suppliesRequest->office,
                'fund_cluster' => $suppliesRequest->fund_cluster,
                'responsibility_center_code' => $suppliesRequest->responsibility_center_code,
                'purpose' => $suppliesRequest->purpose,
                'items' => json_decode($suppliesRequest->items, true),
                'requested_by' => json_decode($suppliesRequest->requested_by, true),
                'approved_by' => json_decode($suppliesRequest->approved_by, true),
                'issued_by' => json_decode($suppliesRequest->issued_by, true),
                'received_by' => json_decode($suppliesRequest->received_by, true),
                'status' => $suppliesRequest->status,
                'approval_notes' => $suppliesRequest->approval_notes,
                'rejection_reason' => $suppliesRequest->rejection_reason,
                'created_at' => $suppliesRequest->created_at,
                'updated_at' => $suppliesRequest->updated_at,
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to load request details: '.$e->getMessage()], 500);
        }
    }
}
