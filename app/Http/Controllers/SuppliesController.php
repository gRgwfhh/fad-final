<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
                'requestedBy.designation' => 'required|string',
                'approvedBy' => 'nullable|array',
                'issuedBy' => 'nullable|array',
                'receivedBy' => 'nullable|array',
            ]);

            $userId = $request->session()->get('user_id');

            // Create supplies request record
            $request_id = DB::table('supplies_requests')->insertGetId([
                'user_id' => $userId,
                'ris_no' => 'PENDING',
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
            $validated = $request->validate([
                'request_id' => 'required|integer|exists:supplies_requests,id',
                'notes' => 'nullable|string',
            ]);

            $userId = $request->session()->get('user_id');

            // Update supplies request status
            $approvedCount = DB::table('supplies_requests')->where('status', 'approved')->count();
            $risNo = date('Y') . '-' . str_pad($approvedCount + 1, 5, '0', STR_PAD_LEFT);

            $head = DB::table('heads')->where('id', $userId)->first();
            $headName = $head ? trim($head->first_name.' '.$head->last_name) : 'Head';

            $approvedBy = ['printedName' => $headName, 'designation' => 'Supplies Head', 'date' => now()->toDateString()];
            $issuedBy = ['printedName' => $headName, 'designation' => 'Supplies Head', 'date' => now()->toDateString()];
            $receivedBy = ['printedName' => $headName, 'designation' => 'Supplies Head', 'date' => now()->toDateString()];

            DB::table('supplies_requests')
                ->where('id', $validated['request_id'])
                ->update([
                    'ris_no' => $risNo,
                    'status' => 'approved',
                    'approved_by_id' => $userId,
                    'approved_by' => json_encode($approvedBy),
                    'issued_by' => json_encode($issuedBy),
                    'received_by' => json_encode($receivedBy),
                    'approval_notes' => $validated['notes'],
                    'updated_at' => now(),
                ]);

            // Get the original requester
            $suppliesRequest = DB::table('supplies_requests')
                ->where('id', $validated['request_id'])
                ->first();

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $suppliesRequest->user_id,
                'type' => 'supplies_approved',
                'title' => 'RIS Approved',
                'message' => 'Your RIS (Requisition and Issue Slip) has been approved. RIS No: '.$risNo,
                'related_request_id' => $validated['request_id'],
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($request->expectsJson()) {
                return response()->json(['success' => true, 'ris_no' => $risNo]);
            }

            return redirect()->back()->with('success', 'RIS approved successfully! RIS No: '.$risNo);
        } catch (\Exception $e) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'error' => 'Failed to approve RIS: '.$e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to approve RIS: '.$e->getMessage());
        }
    }

    // Reject a supplies request
    public function rejectRequest(Request $request)
    {
        try {
            $validated = $request->validate([
                'request_id' => 'required|integer|exists:supplies_requests,id',
                'reason' => 'required|string',
            ]);

            $userId = $request->session()->get('user_id');

            // Update supplies request status
            DB::table('supplies_requests')
                ->where('id', $validated['request_id'])
                ->update([
                    'status' => 'rejected',
                    'rejected_by_id' => $userId,
                    'rejection_reason' => $validated['reason'],
                    'updated_at' => now(),
                ]);

            // Get the original requester
            $suppliesRequest = DB::table('supplies_requests')
                ->where('id', $validated['request_id'])
                ->first();

            // Notify the requester
            DB::table('notifications')->insert([
                'recipient_role' => 'employee',
                'recipient_id' => $suppliesRequest->user_id,
                'type' => 'supplies_rejected',
                'title' => 'RIS Rejected',
                'message' => 'Your RIS (Requisition and Issue Slip) has been rejected',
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
                return response()->json(['success' => false, 'error' => 'Failed to reject RIS: '.$e->getMessage()], 500);
            }

            return redirect()->back()->with('error', 'Failed to reject RIS: '.$e->getMessage());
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
